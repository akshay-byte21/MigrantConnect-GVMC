import { readDB, writeDB } from '../utils/db.js';

export const registerFamily = async (req, res) => {
  try {
    let familyData = req.body;
    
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

    const documents = {};
    if (req.files) {
      if (req.files.aadhaar) documents.aadhaar = `/uploads/${req.files.aadhaar[0].filename}`;
      if (req.files.rentalAgreement) documents.rentalAgreement = `/uploads/${req.files.rentalAgreement[0].filename}`;
      if (req.files.photo) documents.photo = `/uploads/${req.files.photo[0].filename}`;
    }
    
    const db = readDB();

    // Check if phone number already exists in any collection
    if (familyData.headOfFamily && familyData.headOfFamily.phone) {
      const phone = familyData.headOfFamily.phone;
      const existsInFamilies = db.families.find(f => f.headOfFamily && f.headOfFamily.phone === phone);
      const existsInLandlords = db.landlords.find(l => l.headOfFamily && l.headOfFamily.phone === phone);
      const existsInOfficials = db.officials.find(o => o.headOfFamily && o.headOfFamily.phone === phone);

      if (existsInFamilies) {
        return res.status(400).json({ status: 'error', message: 'User with this mobile number already exists as a Migrant.' });
      }
      if (existsInLandlords) {
        return res.status(400).json({ status: 'error', message: 'This mobile number is already registered to a Landlord.' });
      }
      if (existsInOfficials) {
        return res.status(400).json({ status: 'error', message: 'This mobile number is already registered to an Official.' });
      }
    }
    
    // Generate unique ID
    const randomLetter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
    const registrationId = `MCGVMC${Date.now().toString().slice(-6)}${randomLetter}`;
    
    const newFamily = {
      id: registrationId,
      ...familyData,
      documents,
      verificationStatus: 'In Progress',
      createdAt: new Date().toISOString()
    };
    db.families.push(newFamily);
    writeDB(db);

    res.status(201).json({
      status: 'success',
      message: 'Family registered successfully',
      data: { registrationId }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getFamilies = async (req, res) => {
  const db = readDB();
  res.json({ status: 'success', data: db.families });
};

export const updateFamily = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const db = readDB();
    const familyIndex = db.families.findIndex(f => f.id === id);
    
    if (familyIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }
    
    db.families[familyIndex] = {
      ...db.families[familyIndex],
      ...updateData,
      id // Ensure ID cannot be changed
    };
    
    writeDB(db);
    
    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: db.families[familyIndex]
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const db = readDB();
    const families = db.families || [];
    
    let households = families.length;
    let individuals = 0;
    let children = 0;
    let healthCamps = 0;
    let schools = 0;
    const wardsSet = new Set();

    // For dynamic trends
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trendsMap = {};
    
    // For ward distribution
    const wardDistMap = {};
    
    families.forEach(f => {
      // Add head of family
      individuals += 1;
      
      // Add members
      if (f.members && Array.isArray(f.members)) {
        individuals += f.members.length;
        f.members.forEach(m => {
          if (parseInt(m.age, 10) <= 18) {
            children += 1;
          }
        });
      }
      
      // Services count
      if (f.appliedServices) {
        f.appliedServices.forEach(s => {
          if (s.name === 'Health Services') healthCamps++;
          if (s.name === 'School Admission') schools++;
        });
      }
      
      // Track ward distribution
      if (f.rentalDetails && f.rentalDetails.ward) {
        const ward = f.rentalDetails.ward.toString();
        wardsSet.add(ward);
        wardDistMap[`Ward ${ward}`] = (wardDistMap[`Ward ${ward}`] || 0) + 1;
      }

      // Track registration trends
      if (f.createdAt) {
        const d = new Date(f.createdAt);
        const monthName = months[d.getMonth()];
        if (!trendsMap[monthName]) {
          trendsMap[monthName] = { name: monthName, registered: 0, verified: 0 };
        }
        trendsMap[monthName].registered++;
        if (f.verificationStatus === 'Verified') {
          trendsMap[monthName].verified++;
        }
      }
    });

    const wardDistribution = Object.keys(wardDistMap).map(k => ({ name: k, value: wardDistMap[k] }));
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
        registrationTrends
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const applyForService = async (req, res) => {
  try {
    const { id } = req.params;
    const { serviceName, memberName } = req.body;
    
    const db = readDB();
    const familyIndex = db.families.findIndex(f => f.id === id);
    
    if (familyIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }
    
    const family = db.families[familyIndex];
    if (!family.appliedServices) {
      family.appliedServices = [];
    }
    
    family.appliedServices.push({
      name: serviceName,
      forMember: memberName,
      appliedAt: new Date().toISOString(),
      status: 'Pending'
    });
    
    db.families[familyIndex] = family;
    writeDB(db);
    
    res.json({
      status: 'success',
      message: `Successfully applied for ${serviceName}`,
      data: family
    });
  } catch (error) {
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

    const db = readDB();
    const familyIndex = db.families.findIndex(f => f.id === id);
    
    if (familyIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Family not found' });
    }

    const family = db.families[familyIndex];

    // Archive current details
    if (!family.rentalHistory) {
      family.rentalHistory = [];
    }

    const currentDetails = {
      rentalDetails: { ...family.rentalDetails },
      documents: { ...family.documents },
      landlordVerificationStatus: family.landlordVerificationStatus || 'Pending',
      transferredAt: new Date().toISOString()
    };

    family.rentalHistory.push(currentDetails);

    // Update with new details
    family.rentalDetails = newRentalDetails;
    family.landlordVerificationStatus = 'Pending';
    family.verificationStatus = 'In Progress'; // resets GVMC status too

    if (req.files) {
      if (!family.documents) family.documents = {};
      // aadhaar might stay the same if they didn't reupload it
      if (req.files.aadhaar) family.documents.aadhaar = `/uploads/${req.files.aadhaar[0].filename}`;
      if (req.files.rentalAgreement) family.documents.rentalAgreement = `/uploads/${req.files.rentalAgreement[0].filename}`;
      if (req.files.photo) family.documents.photo = `/uploads/${req.files.photo[0].filename}`;
    }

    db.families[familyIndex] = family;
    writeDB(db);

    res.json({
      status: 'success',
      message: 'House transfer completed successfully.',
      data: family
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

