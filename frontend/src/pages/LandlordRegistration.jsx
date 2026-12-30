import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, UserCircle, Smartphone, Calendar, Mail, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { apiUrl } from '../config/api';

const LandlordRegistration = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    dob: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [showConflictPopup, setShowConflictPopup] = useState(false);
  const [conflictMessage, setConflictMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Age validation check on frontend before submission
    const birthDate = new Date(formData.dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 18) {
      alert("You must be at least 18 years old to register as a landlord.");
      return;
    }

    setLoading(true);
    
    try {
      await axios.post(apiUrl('/api/landlord/register'), formData);
      alert('Landlord registration successful! You can now login.');
      navigate('/');
    } catch (err) {
      if (err.response && err.response.status === 409) {
        setConflictMessage(err.response.data.message);
        setShowConflictPopup(true);
      } else {
        alert(err.response?.data?.message || 'Failed to register landlord.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 py-4 px-6 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-primary-100 p-2 rounded-lg group-hover:bg-primary-200 transition-colors">
            <ArrowLeft className="w-5 h-5 text-primary-700" />
          </div>
          <span className="font-semibold text-gray-700">Back to Login</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="bg-primary-700 p-1.5 rounded-lg">
            <Building2 className="text-white h-5 w-5" />
          </div>
          <span className="font-bold text-lg text-gray-900 tracking-tight">MigrantConnect</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 sm:p-12 animate-fade-in py-12">
        <div className="w-full max-w-xl bg-white p-8 rounded-2xl shadow-premium border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl -mr-10 -mt-10 opacity-50"></div>
          
          <div className="text-center mb-8 relative z-10">
            <div className="mx-auto w-16 h-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-4 shadow-sm border border-primary-100">
              <Building2 className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 font-display mb-2">Landlord Registration</h1>
            <p className="text-gray-500 text-sm">Register your personal details to start managing properties</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserCircle className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-gray-50 focus:bg-white transition-all shadow-sm"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    pattern="[A-Za-z\s]+"
                    title="Only letters and spaces are allowed"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Mobile Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Smartphone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-gray-50 focus:bg-white transition-all shadow-sm"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Date of Birth</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="date"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-gray-50 focus:bg-white transition-all shadow-sm text-gray-600"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700">Email Address (Optional)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-gray-50 focus:bg-white transition-all shadow-sm"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary flex justify-center items-center gap-2 py-3.5 text-lg mt-8 group"
            >
              {loading ? 'Submitting...' : (
                <>Complete Registration <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>
        </div>
      </main>

      {showConflictPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-premium border border-gray-100 animate-slide-up text-center">
            <div className="mx-auto w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Registration Blocked</h3>
            <p className="text-gray-500 mb-6 text-sm">
              {conflictMessage || `The mobile number ${formData.phone} is already registered in our system.`}
            </p>
            <div className="flex flex-col gap-3">
              <Link to="/" className="w-full btn-primary py-3 flex items-center justify-center gap-2">
                Login Directly <ArrowRight className="w-4 h-4" />
              </Link>
              <button 
                onClick={() => setShowConflictPopup(false)} 
                className="w-full py-3 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                Use a different number
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandlordRegistration;
