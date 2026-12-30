import {
  getSupabase,
  uploadToStorage,
  toFamilyDTO,
  toLandlordDTO,
  findPhoneAcrossCollections,
} from '../utils/supabase.js';

export const getTenants = async (req, res) => {
  try {
    const { phone } = req.params;
    const supabase = getSupabase();

    // Fetch current tenants via indexed column + families that may have historical record
    const [currentRes, historyRes] = await Promise.all([
      supabase.from('families').select('*').eq('landlord_phone', phone),
      supabase
        .from('families')
        .select('*')
        .contains('rental_history', [{ rentalDetails: { landlordPhone: phone } }]),
    ]);

    if (currentRes.error) throw currentRes.error;
    if (historyRes.error) throw historyRes.error;

    const currentIds = new Set();
    const tenants = [];

    for (const row of currentRes.data || []) {
      currentIds.add(row.id);
      const dto = await toFamilyDTO(row);
      tenants.push({ ...dto, isPastTenant: false });
    }

    for (const row of historyRes.data || []) {
      if (currentIds.has(row.id)) continue;
      const dto = await toFamilyDTO(row);
      const pastRecord = dto.rentalHistory.find(
        (h) => h.rentalDetails?.landlordPhone === phone
      );
      if (pastRecord) {
        tenants.push({
          ...dto,
          rentalDetails: pastRecord.rentalDetails,
          documents: pastRecord.documents,
          landlordVerificationStatus: pastRecord.landlordVerificationStatus,
          isPastTenant: true,
          transferredAt: pastRecord.transferredAt,
        });
      }
    }

    res.json({ status: 'success', data: tenants });
  } catch (error) {
    console.error('[getTenants]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const verifyTenant = async (req, res) => {
  try {
    const { familyId, status } = req.body;

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status' });
    }

    const supabase = getSupabase();
    const { data: updated, error } = await supabase
      .from('families')
      .update({ landlord_verification_status: status })
      .eq('id', familyId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }

    res.json({
      status: 'success',
      message: `Tenant has been ${status.toLowerCase()}`,
      data: await toFamilyDTO(updated),
    });
  } catch (error) {
    console.error('[verifyTenant]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const registerLandlord = async (req, res) => {
  try {
    const { name, phone, dob, email } = req.body;

    if (!name || !phone || !dob || !email) {
      return res
        .status(400)
        .json({ status: 'error', message: 'Missing required fields' });
    }

    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 18) {
      return res.status(400).json({
        status: 'error',
        message: 'You must be at least 18 years old to register as a landlord.',
      });
    }

    const exists = await findPhoneAcrossCollections(phone);
    if (exists.inFamilies) {
      return res.status(409).json({
        status: 'error',
        message: 'You are already registered as a Migrant User. A user cannot be a landlord.',
        role: 'migrant',
      });
    }
    if (exists.inLandlords || exists.inOfficials) {
      return res.status(409).json({
        status: 'error',
        message: 'Mobile number already exists as a Landlord or Official! Please login directly.',
        role: 'landlord',
      });
    }

    const newLandlordRow = {
      id: `LND${Math.floor(Math.random() * 1000000)}`,
      phone,
      head_of_family: { name, phone, dob, email },
      properties_list: [],
    };

    const supabase = getSupabase();
    const { data: created, error } = await supabase
      .from('landlords')
      .insert(newLandlordRow)
      .select('*')
      .single();

    if (error) throw error;

    res.status(201).json({
      status: 'success',
      data: await toLandlordDTO(created),
      message: 'Registration successful. You can now login.',
    });
  } catch (error) {
    console.error('[registerLandlord]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const addProperty = async (req, res) => {
  try {
    const { landlordPhone, propName, propType, propAddress } = req.body;

    if (!landlordPhone || !propName || !propAddress || !req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields or document',
      });
    }

    const supabase = getSupabase();
    const { data: landlord, error: fetchError } = await supabase
      .from('landlords')
      .select('*')
      .eq('phone', landlordPhone)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!landlord) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Landlord not found' });
    }

    const storagePath = await uploadToStorage(req.file, 'properties');

    const newProperty = {
      id: `PROP${Date.now()}`,
      name: propName,
      type: propType || 'Apartment',
      address: propAddress,
      documentUrl: storagePath,
      verificationStatus: 'Wait',
      createdAt: new Date().toISOString(),
    };

    const propertiesList = Array.isArray(landlord.properties_list)
      ? [...landlord.properties_list, newProperty]
      : [newProperty];

    const { error: updateError } = await supabase
      .from('landlords')
      .update({ properties_list: propertiesList })
      .eq('id', landlord.id);

    if (updateError) throw updateError;

    const dto = await toLandlordDTO({ ...landlord, properties_list: [newProperty] });
    res.status(201).json({ status: 'success', data: dto.propertiesList[0] });
  } catch (error) {
    console.error('[addProperty]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getLandlords = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('landlords')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const landlords = await Promise.all(
      (data || []).map((row) => toLandlordDTO(row))
    );
    res.json({ status: 'success', data: landlords });
  } catch (error) {
    console.error('[getLandlords]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const verifyLandlordProperty = async (req, res) => {
  try {
    const { landlordId, propertyId, status } = req.body;

    if (!['Accept', 'Reject', 'Wait'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status' });
    }

    const supabase = getSupabase();
    const { data: landlord, error: fetchError } = await supabase
      .from('landlords')
      .select('*')
      .eq('id', landlordId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!landlord) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Landlord not found' });
    }

    const propertiesList = Array.isArray(landlord.properties_list)
      ? [...landlord.properties_list]
      : [];
    const propertyIndex = propertiesList.findIndex((p) => p.id === propertyId);

    if (propertyIndex === -1) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Property not found' });
    }

    propertiesList[propertyIndex] = {
      ...propertiesList[propertyIndex],
      verificationStatus: status,
    };

    const { error: updateError } = await supabase
      .from('landlords')
      .update({ properties_list: propertiesList })
      .eq('id', landlordId);

    if (updateError) throw updateError;

    res.json({ status: 'success', message: `Property marked as ${status}` });
  } catch (error) {
    console.error('[verifyLandlordProperty]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};
