import { readDB, writeDB } from '../utils/db.js';

export const getTenants = async (req, res) => {
  try {
    const { phone } = req.params;
    const db = readDB();
    
    // Find families where current landlordPhone matches, OR historical landlordPhone matches
    const tenants = [];
    
    db.families.forEach(f => {
      // Check current
      if (f.rentalDetails && f.rentalDetails.landlordPhone === phone) {
        tenants.push({ ...f, isPastTenant: false });
      } 
      // Check history
      else if (f.rentalHistory && f.rentalHistory.length > 0) {
        const pastRecord = f.rentalHistory.find(h => h.rentalDetails && h.rentalDetails.landlordPhone === phone);
        if (pastRecord) {
          tenants.push({
            ...f,
            rentalDetails: pastRecord.rentalDetails,
            documents: pastRecord.documents,
            landlordVerificationStatus: pastRecord.landlordVerificationStatus,
            isPastTenant: true,
            transferredAt: pastRecord.transferredAt
          });
        }
      }
    });

    res.json({ status: 'success', data: tenants });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const verifyTenant = async (req, res) => {
  try {
    const { familyId, status } = req.body;
    
    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status' });
    }

    const db = readDB();
    const familyIndex = db.families.findIndex(f => f.id === familyId);
    
    if (familyIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }
    
    // Update verification status specifically for landlord verification
    db.families[familyIndex] = {
      ...db.families[familyIndex],
      landlordVerificationStatus: status
    };
    
    writeDB(db);
    
    res.json({
      status: 'success',
      message: `Tenant has been ${status.toLowerCase()}`,
      data: db.families[familyIndex]
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const registerLandlord = async (req, res) => {
  try {
    const { name, phone, dob, email } = req.body;
    
    if (!name || !phone || !dob || !email) {
      return res.status(400).json({ status: 'error', message: 'Missing required fields' });
    }

    // Age validation
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 18) {
      return res.status(400).json({ status: 'error', message: 'You must be at least 18 years old to register as a landlord.' });
    }

    const db = readDB();

    // Check if phone already exists in any collection
    const inFamilies = db.families.some(f => f.headOfFamily.phone === phone);
    const inLandlords = db.landlords.some(l => l.headOfFamily.phone === phone);
    const inOfficials = db.officials.some(o => o.headOfFamily.phone === phone);

    if (inFamilies) {
      return res.status(409).json({ status: 'error', message: 'You are already registered as a Migrant User. A user cannot be a landlord.', role: 'migrant' });
    }
    
    if (inLandlords || inOfficials) {
      return res.status(409).json({ status: 'error', message: 'Mobile number already exists as a Landlord or Official! Please login directly.', role: 'landlord' });
    }

    const newLandlord = {
      id: `LND${Math.floor(Math.random() * 1000000)}`,
      headOfFamily: {
        name,
        phone,
        dob,
        email
      },
      propertiesList: [], // Start with empty properties array
      createdAt: new Date().toISOString()
    };

    db.landlords.push(newLandlord);
    writeDB(db);

    res.status(201).json({ status: 'success', data: newLandlord, message: 'Registration successful. You can now login.' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const addProperty = async (req, res) => {
  try {
    const { landlordPhone, propName, propType, propAddress } = req.body;

    if (!landlordPhone || !propName || !propAddress || !req.file) {
      return res.status(400).json({ status: 'error', message: 'Missing required fields or document' });
    }

    const db = readDB();
    const landlordIndex = db.landlords.findIndex(l => l.headOfFamily.phone === landlordPhone);

    if (landlordIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Landlord not found' });
    }

    const newProperty = {
      id: `PROP${Date.now()}`,
      name: propName,
      type: propType || 'Apartment',
      address: propAddress,
      documentUrl: `/uploads/properties/${req.file.filename}`,
      verificationStatus: 'Wait',
      createdAt: new Date().toISOString()
    };

    if (!db.landlords[landlordIndex].propertiesList) {
      db.landlords[landlordIndex].propertiesList = [];
    }

    db.landlords[landlordIndex].propertiesList.push(newProperty);
    writeDB(db);

    res.status(201).json({ status: 'success', data: newProperty });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getLandlords = async (req, res) => {
  try {
    const db = readDB();
    res.json({ status: 'success', data: db.landlords });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const verifyLandlordProperty = async (req, res) => {
  try {
    const { landlordId, propertyId, status } = req.body;

    if (!['Accept', 'Reject', 'Wait'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status' });
    }

    const db = readDB();
    const landlordIndex = db.landlords.findIndex(l => l.id === landlordId);

    if (landlordIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Landlord not found' });
    }

    const propertyIndex = db.landlords[landlordIndex].propertiesList?.findIndex(p => p.id === propertyId);
    
    if (propertyIndex === undefined || propertyIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Property not found' });
    }

    db.landlords[landlordIndex].propertiesList[propertyIndex].verificationStatus = status;
    writeDB(db);

    res.json({ status: 'success', message: `Property marked as ${status}` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
