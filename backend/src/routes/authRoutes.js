import express from 'express';
import { readDB } from '../utils/db.js';

const router = express.Router();

// Store OTPs temporarily (in memory for demo purposes)
const otpStore = new Map();

router.post('/login', (req, res) => {
  const { phone, role = 'migrant' } = req.body;
  const db = readDB();
  
  let collection = db.families;
  if (role === 'landlord') collection = db.landlords;
  if (role === 'official') collection = db.officials;

  const user = collection.find(f => f.headOfFamily && f.headOfFamily.phone === phone);
  
  if (user) {
    // Generate a random 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    otpStore.set(phone, otp);
    
    // In a real app, send OTP via SMS here
    console.log(`OTP for ${phone}: ${otp}`);

    res.json({ 
      status: 'success', 
      message: 'OTP sent successfully',
      data: { otp } // Send OTP back for simulation
    });
  } else {
    res.status(404).json({ 
      status: 'error', 
      message: 'Mobile number not registered. Please register first.' 
    });
  }
});

router.post('/verify', (req, res) => {
  const { phone, otp, role = 'migrant' } = req.body;
  
  if (otpStore.get(phone) === otp) {
    // OTP matches, log them in
    otpStore.delete(phone); // Clear OTP after use
    
    const db = readDB();
    let collection = db.families;
    if (role === 'landlord') collection = db.landlords;
    if (role === 'official') collection = db.officials;

    const user = collection.find(f => f.headOfFamily && f.headOfFamily.phone === phone);
    
    // Add role to user object so frontend knows what kind of user this is
    const userWithRole = { ...user, role };

    res.json({ 
      status: 'success', 
      message: 'Login successful',
      data: userWithRole 
    });
  } else {
    res.status(400).json({ 
      status: 'error', 
      message: 'Invalid OTP' 
    });
  }
});

export default router;
