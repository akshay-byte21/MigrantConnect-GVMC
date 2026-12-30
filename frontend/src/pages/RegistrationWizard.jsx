import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building2, CheckCircle2, ChevronRight, User, MapPin, Users, FileText, ArrowRight, ArrowLeft, Upload, Plus, Trash2
} from 'lucide-react';
import MapPicker from '../components/MapPicker';
import axios from 'axios';
import { apiUrl } from '../config/api';

const steps = [
  { id: 1, name: 'Personal Details', icon: User },
  { id: 2, name: 'Rental Info', icon: MapPin },
  { id: 3, name: 'Family Members', icon: Users },
  { id: 4, name: 'Documents', icon: FileText },
  { id: 5, name: 'Review', icon: CheckCircle2 }
];

const OCCUPATIONS = [
  'Migrate Worker',
  'Daily Waged Worker',
  'Committed Worker',
  'Construction Worker',
  'Plumber',
  'Electrician',
  'Other'
];

const STATE_PINCODE_PREFIXES = {
  'Andhra Pradesh': ['51', '52', '53'],
  'Arunachal Pradesh': ['79'],
  'Assam': ['78'],
  'Bihar': ['80', '81', '82', '84', '85'],
  'Chhattisgarh': ['49'],
  'Goa': ['40'],
  'Gujarat': ['36', '37', '38', '39'],
  'Haryana': ['12', '13'],
  'Himachal Pradesh': ['17'],
  'Jharkhand': ['81', '82', '83'],
  'Karnataka': ['56', '57', '58', '59'],
  'Kerala': ['67', '68', '69'],
  'Madhya Pradesh': ['45', '46', '47', '48'],
  'Maharashtra': ['40', '41', '42', '43', '44'],
  'Manipur': ['79'],
  'Meghalaya': ['79'],
  'Mizoram': ['79'],
  'Nagaland': ['79'],
  'Odisha': ['75', '76', '77'],
  'Punjab': ['14', '15', '16'],
  'Rajasthan': ['30', '31', '32', '33', '34'],
  'Sikkim': ['73'],
  'Tamil Nadu': ['60', '61', '62', '63', '64'],
  'Telangana': ['50'],
  'Tripura': ['79'],
  'Uttar Pradesh': ['20', '21', '22', '23', '24', '25', '26', '27', '28'],
  'Uttarakhand': ['24', '26'],
  'West Bengal': ['70', '71', '72', '73', '74']
};

const RegistrationWizard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const navigate = useNavigate();

  // Calculate the maximum date for 18 years old
  const maxDobDate = new Date();
  maxDobDate.setFullYear(maxDobDate.getFullYear() - 18);
  const maxDobString = maxDobDate.toISOString().split('T')[0];

  // Mock State for the form
  const [formData, setFormData] = useState({
    name: '', dob: '', gender: '', phone: '', email: '', occupation: '', employer: '', nativeState: '', nativeDistrict: '',
    houseNo: '', street: '', area: '', rentalState: 'Andhra Pradesh', ward: '', pincode: '', rentAmount: '', landlordName: '', landlordPhone: '',
    familyMembers: [],
    documents: { aadhaar: null, rentalAgreement: null, employerId: null, photo: null }
  });

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field, file) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [field]: file
      }
    }));
  };

  const handleNext = () => {
    if (currentStep === 2) {
      // Validate pincode against selected rentalState
      const prefixes = STATE_PINCODE_PREFIXES[formData.rentalState];
      if (prefixes) {
        const isValid = prefixes.some(prefix => formData.pincode.startsWith(prefix));
        if (!isValid) {
          alert(`Invalid pincode for ${formData.rentalState}. Please check and try again.`);
          return;
        }
      }
    }
    if (currentStep === 4) {
      if (!formData.documents.aadhaar || !formData.documents.rentalAgreement || !formData.documents.photo) {
        alert("Please upload all mandatory documents (Aadhaar, Rental Agreement, and Photo) before proceeding.");
        return;
      }
    }
    if (currentStep < 5) setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('headOfFamily', JSON.stringify({
        name: formData.name,
        phone: formData.phone,
        occupation: formData.occupation,
        nativeState: formData.nativeState
      }));
      formDataToSend.append('rentalDetails', JSON.stringify({
        houseNo: formData.houseNo,
        ward: formData.ward,
        pincode: formData.pincode,
        state: formData.rentalState,
        landlordName: formData.landlordName,
        landlordPhone: formData.landlordPhone
      }));
      formDataToSend.append('members', JSON.stringify(formData.familyMembers));

      if (formData.documents.aadhaar) formDataToSend.append('aadhaar', formData.documents.aadhaar);
      if (formData.documents.rentalAgreement) formDataToSend.append('rentalAgreement', formData.documents.rentalAgreement);
      if (formData.documents.photo) formDataToSend.append('photo', formData.documents.photo);

      const response = await axios.post(apiUrl('/api/families/register'), formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const registeredId = response.data.data.registrationId;

      alert(`Registration Successful! Your Official GVMC ID is ${registeredId}`);
      navigate('/login');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        alert(err.response.data.message);
      } else {
        alert("Error connecting to server. Please ensure backend is running.");
      }
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 py-4 px-6 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary-700 p-1.5 rounded-lg">
              <Building2 className="text-white h-5 w-5" />
            </div>
            <span className="font-bold text-lg text-gray-900">MigrantConnect <span className="text-primary-700">GVMC</span></span>
          </Link>
          <div className="text-sm text-gray-500">
            Already registered? <Link to="/login" className="text-primary-600 font-semibold hover:underline">Login here</Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8">
        
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-6 font-display">Registration Progress</h3>
            <div className="space-y-6">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = currentStep > step.id;
                const isCurrent = currentStep === step.id;
                
                return (
                  <div key={step.id} className="relative">
                    {idx !== steps.length - 1 && (
                      <div className={`absolute top-8 left-4 w-px h-10 ${isCompleted ? 'bg-primary-500' : 'bg-gray-200'}`}></div>
                    )}
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-white transition-colors
                        ${isCompleted ? 'border-primary-500 text-primary-500' : isCurrent ? 'border-primary-600 border-4 text-primary-700' : 'border-gray-200 text-gray-400'}`}>
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                      </div>
                      <span className={`font-medium text-sm ${isCurrent ? 'text-primary-700' : isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.name}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="bg-white rounded-2xl shadow-premium border border-gray-100 p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2 font-display">{steps[currentStep - 1].name}</h2>
            <p className="text-gray-500 text-sm mb-8">Please fill in the details below accurately.</p>

            <form onSubmit={currentStep === 5 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
              
              {currentStep === 1 && (
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700">Full Name</label>
                    <input type="text" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="As per Aadhaar" required value={formData.name} onChange={e => updateFormData('name', e.target.value.replace(/[^a-zA-Z\s]/g, ''))} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Date of Birth</label>
                    <input type="date" max={maxDobString} className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.dob} onChange={e => updateFormData('dob', e.target.value)} />
                    <p className="text-xs text-gray-500">You must be at least 18 years old to register.</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Gender</label>
                    <select className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.gender} onChange={e => updateFormData('gender', e.target.value)}>
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Mobile Number</label>
                    <input type="tel" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="10 digit mobile number" required pattern="[0-9]{10}" maxLength={10} value={formData.phone} onChange={e => updateFormData('phone', e.target.value.replace(/\D/g, ''))} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Occupation</label>
                    <select className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.occupation} onChange={e => updateFormData('occupation', e.target.value)}>
                      <option value="">Select Occupation</option>
                      {OCCUPATIONS.map(occ => <option key={occ} value={occ}>{occ}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700">Native State</label>
                    <select className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.nativeState} onChange={e => updateFormData('nativeState', e.target.value)}>
                      <option value="">Select State</option>
                      {Object.keys(STATE_PINCODE_PREFIXES).map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700">House / Flat Number</label>
                    <input type="text" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.houseNo} onChange={e => updateFormData('houseNo', e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">State (Rental Info)</label>
                    <select className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.rentalState} onChange={e => updateFormData('rentalState', e.target.value)}>
                      <option value="">Select State</option>
                      {Object.keys(STATE_PINCODE_PREFIXES).map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Ward Number</label>
                    <input type="text" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="E.g., 01 or 12" required pattern="[0-9]{1,2}" maxLength={2} value={formData.ward} onChange={e => updateFormData('ward', e.target.value.replace(/\D/g, ''))} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Pincode</label>
                    <input type="text" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="6 digit pincode" required pattern="[0-9]{6}" maxLength={6} value={formData.pincode} onChange={e => updateFormData('pincode', e.target.value.replace(/\D/g, ''))} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Landlord Name</label>
                    <input type="text" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" required value={formData.landlordName} onChange={e => updateFormData('landlordName', e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Landlord Phone Number</label>
                    <input type="tel" className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="10 digit mobile number" required pattern="[0-9]{10}" maxLength={10} value={formData.landlordPhone} onChange={e => updateFormData('landlordPhone', e.target.value.replace(/\D/g, ''))} />
                  </div>
                  
                  <div className="sm:col-span-2 mt-2 h-64 flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">Pin Location on Map</label>
                    <div className="flex-1 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                      <MapPicker onLocationSelect={(coords) => console.log(coords)} />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  {formData.familyMembers.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 font-medium">No family members added yet.</p>
                      <p className="text-sm text-gray-400 mb-4">Add your spouse, children, or dependents.</p>
                      <button type="button" onClick={() => updateFormData('familyMembers', [...formData.familyMembers, { name: '', relation: '', age: '' }])} className="btn-secondary py-2 text-sm text-primary-700 inline-flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Add Member
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {formData.familyMembers.map((member, idx) => (
                        <div key={idx} className="p-4 border border-gray-200 rounded-xl bg-gray-50 relative">
                          <button type="button" onClick={() => {
                            const newMembers = [...formData.familyMembers];
                            newMembers.splice(idx, 1);
                            updateFormData('familyMembers', newMembers);
                          }} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="grid sm:grid-cols-3 gap-4">
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-gray-700">Name</label>
                              <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-white border text-sm focus:ring-1 focus:ring-primary-500 outline-none" placeholder="Member name" required value={member.name} onChange={(e) => {
                                const newMembers = [...formData.familyMembers];
                                newMembers[idx].name = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                                updateFormData('familyMembers', newMembers);
                              }} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-gray-700">Relation</label>
                              <select className="w-full border-gray-300 rounded-lg p-2 bg-white border text-sm focus:ring-1 focus:ring-primary-500 outline-none" required value={member.relation} onChange={(e) => {
                                const newMembers = [...formData.familyMembers];
                                newMembers[idx].relation = e.target.value;
                                updateFormData('familyMembers', newMembers);
                              }}>
                                <option value="">Select</option>
                                <option value="Spouse">Spouse</option>
                                <option value="Child">Child</option>
                                <option value="Parent">Parent</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-gray-700">Age</label>
                              <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-white border text-sm focus:ring-1 focus:ring-primary-500 outline-none" placeholder="Age" required maxLength={3} pattern="[0-9]{1,3}" value={member.age} onChange={(e) => {
                                const newMembers = [...formData.familyMembers];
                                newMembers[idx].age = e.target.value.replace(/\D/g, '');
                                updateFormData('familyMembers', newMembers);
                              }} />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button type="button" onClick={() => updateFormData('familyMembers', [...formData.familyMembers, { name: '', relation: '', age: '' }])} className="text-primary-600 font-medium text-sm flex items-center gap-1 hover:underline">
                        <Plus className="w-4 h-4" /> Add another member
                      </button>
                    </div>
                  )}
                </div>
              )}

              {currentStep === 4 && (
                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Aadhaar */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Aadhaar Card</label>
                    <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 hover:border-primary-300 hover:bg-primary-50 transition-colors group relative overflow-hidden">
                      <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => handleFileChange('aadhaar', e.target.files[0])} />
                      <div className="bg-gray-100 p-3 rounded-full group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                        <Upload className="w-6 h-6 text-gray-500 group-hover:text-primary-600" />
                      </div>
                      <p className="font-medium text-sm text-gray-700">{formData.documents.aadhaar ? formData.documents.aadhaar.name : 'Upload Aadhaar'}</p>
                      <p className="text-xs text-gray-400">PDF, JPG up to 5MB</p>
                    </div>
                  </div>

                  {/* Rental Agreement */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Rental Agreement / Proof</label>
                    <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 hover:border-primary-300 hover:bg-primary-50 transition-colors group relative overflow-hidden">
                      <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => handleFileChange('rentalAgreement', e.target.files[0])} />
                      <div className="bg-gray-100 p-3 rounded-full group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                        <Upload className="w-6 h-6 text-gray-500 group-hover:text-primary-600" />
                      </div>
                      <p className="font-medium text-sm text-gray-700">{formData.documents.rentalAgreement ? formData.documents.rentalAgreement.name : 'Upload Rental Proof'}</p>
                      <p className="text-xs text-gray-400">PDF, JPG up to 5MB</p>
                    </div>
                  </div>

                  {/* Photograph */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Recent Photograph</label>
                    <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 hover:border-primary-300 hover:bg-primary-50 transition-colors group relative overflow-hidden">
                      <input type="file" accept=".jpg,.jpeg,.png" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => handleFileChange('photo', e.target.files[0])} />
                      <div className="bg-gray-100 p-3 rounded-full group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                        <Upload className="w-6 h-6 text-gray-500 group-hover:text-primary-600" />
                      </div>
                      <p className="font-medium text-sm text-gray-700">{formData.documents.photo ? formData.documents.photo.name : 'Upload Photo'}</p>
                      <p className="text-xs text-gray-400">JPG, PNG up to 5MB</p>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2 border-b border-gray-200 pb-2"><User className="w-4 h-4 text-primary-600"/> Personal Details</h4>
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                      <div className="text-gray-500">Name:</div><div className="font-medium text-gray-900">{formData.name || 'Ramesh Kumar'}</div>
                      <div className="text-gray-500">Phone:</div><div className="font-medium text-gray-900">{formData.phone || '9876543210'}</div>
                      <div className="text-gray-500">Occupation:</div><div className="font-medium text-gray-900">{formData.occupation || 'Welder'}</div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2 border-b border-gray-200 pb-2"><MapPin className="w-4 h-4 text-primary-600"/> Rental Info</h4>
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                      <div className="text-gray-500">Address:</div><div className="font-medium text-gray-900">{formData.houseNo || '12-2-35/1'}, Ward {formData.ward || '17'}</div>
                      <div className="text-gray-500">Landlord:</div><div className="font-medium text-gray-900">{formData.landlordName || 'Srikanth Reddy'}</div>
                      <div className="text-gray-500">Landlord Phone:</div><div className="font-medium text-gray-900">{formData.landlordPhone || '9876543210'}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-blue-50 text-blue-800 rounded-xl text-sm">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-blue-600" />
                    <p>I hereby declare that all the information provided is true to the best of my knowledge. I consent to GVMC using this data for welfare planning.</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-10 pt-6 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={handleBack} 
                  disabled={currentStep === 1}
                  className={`flex items-center gap-2 py-2.5 px-6 rounded-lg font-medium transition-all ${currentStep === 1 ? 'opacity-0 cursor-default' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                
                <button 
                  type="submit" 
                  className="btn-primary flex items-center gap-2 py-2.5 px-8"
                >
                  {currentStep === 5 ? 'Submit Registration' : 'Continue'}
                  {currentStep !== 5 && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </form>
          </div>
        </div>

      </main>
    </div>
  );
};

export default RegistrationWizard;
