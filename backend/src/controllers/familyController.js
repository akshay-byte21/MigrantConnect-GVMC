import {
  getSupabase,
  uploadToStorage,
  toFamilyDTO,
  findPhoneAcrossCollections,
} from '../utils/supabase.js';

export const registerFamily = async (req, res) => {
  try {
    const familyData = { ...req.body };

    // Parse JSON fields if sent via FormData
    if (typeof familyData.headOfFamily === 'string') {
      familyData.headOfFamily = JSON.parse(familyData.headOfFamily);
    }
    if (typeof familyData.rentalDetails === 'string') {
      familyData.rentalDetails = JSON.parse(familyData.rentalDetails);
    }
    if (typeof familyData.members === 'string') {
      familyData.members = JSON.parse(familyData.members);
    }

    const phone = familyData.headOfFamily?.phone || null;

    if (phone) {
      const exists = await findPhoneAcrossCollections(phone);
      if (exists.inFamilies) {
        return res.status(400).json({
          status: 'error',
          message: 'User with this mobile number already exists as a Migrant.',
        });
      }
      if (exists.inLandlords) {
        return res.status(400).json({
          status: 'error',
          message: 'This mobile number is already registered to a Landlord.',
        });
      }
      if (exists.inOfficials) {
        return res.status(400).json({
          status: 'error',
          message: 'This mobile number is already registered to an Official.',
        });
      }
    }

    const documents = {};
    if (req.files) {
      if (req.files.aadhaar?.[0]) {
        documents.aadhaar = await uploadToStorage(req.files.aadhaar[0], 'families');
      }
      if (req.files.rentalAgreement?.[0]) {
        documents.rentalAgreement = await uploadToStorage(
          req.files.rentalAgreement[0],
          'families'
        );
      }
      if (req.files.photo?.[0]) {
        documents.photo = await uploadToStorage(req.files.photo[0], 'families');
      }
    }

    const randomLetter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
    const registrationId = `MCGVMC${Date.now().toString().slice(-6)}${randomLetter}`;

    const supabase = getSupabase();
    const { error } = await supabase.from('families').insert({
      id: registrationId,
      phone,
      landlord_phone: familyData.rentalDetails?.landlordPhone || null,
      ward: familyData.rentalDetails?.ward
        ? String(familyData.rentalDetails.ward)
        : null,
      head_of_family: familyData.headOfFamily || {},
      rental_details: familyData.rentalDetails || {},
      members: Array.isArray(familyData.members) ? familyData.members : [],
      documents,
      applied_services: [],
      event_registrations: [],
      rental_history: [],
      verification_status: 'In Progress',
      landlord_verification_status: 'Pending',
      role: 'migrant',
    });

    if (error) throw error;

    res.status(201).json({
      status: 'success',
      message: 'Family registered successfully',
      data: { registrationId },
    });
  } catch (error) {
    console.error('[registerFamily]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getFamilies = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('families')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const families = await Promise.all((data || []).map((row) => toFamilyDTO(row)));
    res.json({ status: 'success', data: families });
  } catch (error) {
    console.error('[getFamilies]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const updateFamily = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body || {};

    const supabase = getSupabase();
    const { data: existing, error: fetchError } = await supabase
      .from('families')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }

    const patch = {};
    if (updateData.headOfFamily !== undefined) {
      patch.head_of_family = updateData.headOfFamily;
      if (updateData.headOfFamily?.phone) {
        patch.phone = updateData.headOfFamily.phone;
      }
    }
    if (updateData.rentalDetails !== undefined) {
      patch.rental_details = updateData.rentalDetails;
      patch.landlord_phone = updateData.rentalDetails?.landlordPhone || null;
      patch.ward = updateData.rentalDetails?.ward
        ? String(updateData.rentalDetails.ward)
        : null;
    }
    if (updateData.members !== undefined) patch.members = updateData.members;
    if (updateData.appliedServices !== undefined) {
      patch.applied_services = updateData.appliedServices;
    }
    if (updateData.eventRegistrations !== undefined) {
      patch.event_registrations = updateData.eventRegistrations;
    }
    if (updateData.verificationStatus !== undefined) {
      patch.verification_status = updateData.verificationStatus;
    }
    if (updateData.landlordVerificationStatus !== undefined) {
      patch.landlord_verification_status = updateData.landlordVerificationStatus;
    }
    if (updateData.role !== undefined) patch.role = updateData.role;

    const { data: updated, error: updateError } = await supabase
      .from('families')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) throw updateError;

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: await toFamilyDTO(updated),
    });
  } catch (error) {
    console.error('[updateFamily]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: families, error } = await supabase
      .from('families')
      .select('members, applied_services, rental_details, verification_status, created_at');

    if (error) throw error;

    const rows = families || [];
    const households = rows.length;
    let individuals = 0;
    let children = 0;
    let healthCamps = 0;
    let schools = 0;
    const wardsSet = new Set();

    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const trendsMap = {};
    const wardDistMap = {};

    rows.forEach((f) => {
      individuals += 1;

      if (Array.isArray(f.members)) {
        individuals += f.members.length;
        f.members.forEach((m) => {
          if (parseInt(m.age, 10) <= 18) {
            children += 1;
          }
        });
      }

      if (Array.isArray(f.applied_services)) {
        f.applied_services.forEach((s) => {
          if (s.name === 'Health Services') healthCamps++;
          if (s.name === 'School Admission') schools++;
        });
      }

      if (f.rental_details?.ward) {
        const ward = f.rental_details.ward.toString();
        wardsSet.add(ward);
        wardDistMap[`Ward ${ward}`] = (wardDistMap[`Ward ${ward}`] || 0) + 1;
      }

      if (f.created_at) {
        const d = new Date(f.created_at);
        const monthName = months[d.getMonth()];
        if (!trendsMap[monthName]) {
          trendsMap[monthName] = { name: monthName, registered: 0, verified: 0 };
        }
        trendsMap[monthName].registered++;
        if (f.verification_status === 'Verified') {
          trendsMap[monthName].verified++;
        }
      }
    });

    const wardDistribution = Object.keys(wardDistMap).map((k) => ({
      name: k,
      value: wardDistMap[k],
    }));
    const registrationTrends = Object.values(trendsMap);

    res.json({
      status: 'success',
      data: {
        households,
        individuals,
        children,
        wards: wardsSet.size,
        healthCamps,
        schools,
        wardDistribution,
        registrationTrends,
      },
    });
  } catch (error) {
    console.error('[getDashboardStats]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const applyForService = async (req, res) => {
  try {
    const { id } = req.params;
    const { serviceName, memberName } = req.body;

    const supabase = getSupabase();
    const { data: family, error: fetchError } = await supabase
      .from('families')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!family) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }

    const appliedServices = Array.isArray(family.applied_services)
      ? [...family.applied_services]
      : [];

    appliedServices.push({
      name: serviceName,
      forMember: memberName,
      appliedAt: new Date().toISOString(),
      status: 'Pending',
    });

    const { data: updated, error: updateError } = await supabase
      .from('families')
      .update({ applied_services: appliedServices })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) throw updateError;

    res.json({
      status: 'success',
      message: `Successfully applied for ${serviceName}`,
      data: await toFamilyDTO(updated),
    });
  } catch (error) {
    console.error('[applyForService]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const transferHouse = async (req, res) => {
  try {
    const { id } = req.params;
    let newRentalDetails = req.body.rentalDetails;

    if (typeof newRentalDetails === 'string') {
      newRentalDetails = JSON.parse(newRentalDetails);
    }

    const supabase = getSupabase();
    const { data: family, error: fetchError } = await supabase
      .from('families')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!family) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }

    const rentalHistory = Array.isArray(family.rental_history)
      ? [...family.rental_history]
      : [];

    rentalHistory.push({
      rentalDetails: { ...(family.rental_details || {}) },
      documents: { ...(family.documents || {}) },
      landlordVerificationStatus: family.landlord_verification_status || 'Pending',
      transferredAt: new Date().toISOString(),
    });

    const updatedDocuments = { ...(family.documents || {}) };
    if (req.files) {
      if (req.files.aadhaar?.[0]) {
        updatedDocuments.aadhaar = await uploadToStorage(req.files.aadhaar[0], 'families');
      }
      if (req.files.rentalAgreement?.[0]) {
        updatedDocuments.rentalAgreement = await uploadToStorage(
          req.files.rentalAgreement[0],
          'families'
        );
      }
      if (req.files.photo?.[0]) {
        updatedDocuments.photo = await uploadToStorage(req.files.photo[0], 'families');
      }
    }

    const { data: updated, error: updateError } = await supabase
      .from('families')
      .update({
        rental_history: rentalHistory,
        rental_details: newRentalDetails || {},
        landlord_phone: newRentalDetails?.landlordPhone || null,
        ward: newRentalDetails?.ward ? String(newRentalDetails.ward) : null,
        landlord_verification_status: 'Pending',
        verification_status: 'In Progress',
        documents: updatedDocuments,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) throw updateError;

    res.json({
      status: 'success',
      message: 'House transfer completed successfully.',
      data: await toFamilyDTO(updated),
    });
  } catch (error) {
    console.error('[transferHouse]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};
