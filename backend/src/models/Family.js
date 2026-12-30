import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  relation: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  schoolStatus: { type: String, enum: ['enrolled', 'not_enrolled', 'dropout', 'na'] },
  vaccinationStatus: { type: String, enum: ['fully_vaccinated', 'partially', 'none', 'na'] }
});

const familySchema = new mongoose.Schema({
  registrationId: {
    type: String,
    unique: true,
    required: true
  },
  headOfFamily: {
    name: { type: String, required: true },
    dob: { type: Date },
    gender: { type: String },
    phone: { type: String },
    email: { type: String },
    occupation: { type: String },
    employer: { type: String },
    nativeState: { type: String },
    nativeDistrict: { type: String }
  },
  rentalDetails: {
    houseNo: String,
    street: String,
    area: String,
    ward: String,
    pincode: String,
    rentAmount: Number,
    landlordName: String,
    landlordPhone: String,
    location: {
      type: { type: String, default: 'Point' },
      coordinates: [Number] // [longitude, latitude]
    }
  },
  members: [familyMemberSchema],
  documents: {
    aadhaarUrl: String,
    rentalAgreementUrl: String,
    employerIdUrl: String,
    photoUrl: String
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Index for geospatial queries
familySchema.index({ 'rentalDetails.location': '2dsphere' });
familySchema.index({ 'rentalDetails.ward': 1 });

export const Family = mongoose.model('Family', familySchema);
