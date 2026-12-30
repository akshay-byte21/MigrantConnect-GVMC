import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  mobileNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['migrant', 'landlord', 'revenue_officer', 'health_officer', 'education_officer', 'commissioner', 'super_admin'],
    default: 'migrant'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  // Reference to the main profile
  profileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: false
  }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
