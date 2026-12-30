import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, UserCircle, KeyRound, ShieldCheck, Smartphone, Send, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { apiUrl } from '../config/api';

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('migrant');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [showRegisterPopup, setShowRegisterPopup] = useState(false);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!otpSent) {
      try {
        const response = await axios.post(apiUrl('/api/auth/login'), { phone: mobileNumber, role: activeTab });
        // The backend returns the OTP in response.data.data.otp for simulation
        const simulatedOtp = response.data.data.otp;
        setOtpSent(true);
        alert(`OTP sent to your mobile number: ${simulatedOtp}`);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setShowRegisterPopup(true);
        } else if (err.response && err.response.status === 403) {
          alert(err.response.data.message);
        } else {
          alert("Error connecting to server.");
        }
      }
    } else {
      try {
        const response = await axios.post(apiUrl('/api/auth/verify'), { phone: mobileNumber, otp, role: activeTab });
        setUserData(response.data.data);
        localStorage.setItem('currentUser', JSON.stringify(response.data.data));
        
        // Redirect based on role
        if (activeTab === 'landlord') {
          navigate('/dashboard/landlord');
        } else if (activeTab === 'official') {
          navigate('/dashboard/commissioner');
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        alert("Invalid OTP. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel - Hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary-900 overflow-hidden flex-col justify-between p-12 text-white">
        {/* Background Gradients & Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary-800 to-dark-900 mix-blend-multiply"></div>
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1541888009214-411db7cb18db?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"></div>
        
        <div className="relative z-10 flex items-center gap-2">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Building2 className="text-white h-6 w-6" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-white">MigrantConnect <br/><span className="text-primary-300 text-xl">GVMC</span></span>
        </div>

        <div className="relative z-10 mb-20 max-w-lg">
          <h1 className="text-4xl font-bold mb-4 font-display">Welcome Back!</h1>
          <p className="text-primary-100 text-lg leading-relaxed mb-12">
            Login to your account to continue accessing services and dashboard. Connecting migrant families with Visakhapatnam's essential services.
          </p>
          
          <div className="grid grid-cols-3 gap-6 border-t border-white/20 pt-8">
            <div className="flex flex-col gap-2">
              <ShieldCheck className="w-6 h-6 text-primary-300" />
              <span className="font-medium text-sm">Secure & Private</span>
            </div>
            <div className="flex flex-col gap-2">
              <Smartphone className="w-6 h-6 text-primary-300" />
              <span className="font-medium text-sm">Easy Access</span>
            </div>
            <div className="flex flex-col gap-2">
              <UserCircle className="w-6 h-6 text-primary-300" />
              <span className="font-medium text-sm">Always Updated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-premium border border-gray-100">
          
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-8">
            <div className="bg-primary-700 p-2 rounded-lg">
              <Building2 className="text-white h-6 w-6" />
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">MigrantConnect</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 font-display mb-2">Login to your account</h2>
            <p className="text-gray-500 text-sm">Select your role to continue</p>
          </div>

          {/* Role Tabs */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
            <button 
              onClick={() => setActiveTab('migrant')}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all flex flex-col items-center gap-1 ${activeTab === 'migrant' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <UserCircle className="w-5 h-5" />
              Migrant
            </button>
            <button 
              onClick={() => setActiveTab('landlord')}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all flex flex-col items-center gap-1 ${activeTab === 'landlord' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Building2 className="w-5 h-5" />
              Landlord
            </button>
            <button 
              onClick={() => setActiveTab('official')}
              className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all flex flex-col items-center gap-1 ${activeTab === 'official' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <ShieldCheck className="w-5 h-5" />
              Official
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Smartphone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="tel"
                  placeholder="Enter your mobile number"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-gray-50 focus:bg-white transition-colors"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  disabled={otpSent}
                  required
                />
              </div>
            </div>

            {otpSent && (
              <div className="space-y-2 animate-fade-in-up">
                <label className="block text-sm font-medium text-gray-700">Enter OTP</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyRound className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter 4-digit OTP"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-gray-50 focus:bg-white transition-colors"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    maxLength={4}
                    required
                  />
                </div>
              </div>
            )}

            <button type="submit" className="w-full btn-primary flex justify-center items-center gap-2 py-3 text-lg">
              {otpSent ? (
                <>Verify & Login <ArrowRight className="w-5 h-5" /></>
              ) : (
                <>Send OTP <Send className="w-5 h-5" /></>
              )}
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to={activeTab === 'landlord' ? "/register-landlord" : "/register"} className="font-semibold text-primary-600 hover:text-primary-500 transition-colors">
              Register Now
            </Link>
          </p>
        </div>
      </div>

      {showRegisterPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-premium border border-gray-100 animate-slide-up text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Not Registered</h3>
            <p className="text-gray-500 mb-6 text-sm">
              The mobile number <strong>{mobileNumber}</strong> is not found in our database. Please register your family first.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowRegisterPopup(false)} className="flex-1 btn-secondary py-2 text-gray-700">Cancel</button>
              <Link to={activeTab === 'landlord' ? "/register-landlord" : "/register"} className="flex-1 btn-primary py-2 flex items-center justify-center">Register Now</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
