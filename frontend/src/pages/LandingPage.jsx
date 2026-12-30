import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Building2, 
  Users, 
  HeartPulse, 
  BookOpen, 
  ShieldCheck, 
  Gift, 
  ArrowRight,
  Menu,
  ChevronRight,
  MapPin,
  TrendingUp,
  Activity
} from 'lucide-react';
import { apiUrl } from '../config/api';

const Navbar = () => {
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  };

  const currentLang = getCookie('googtrans')?.split('/')[2] || 'en';

  const changeLanguage = (e) => {
    const lang = e.target.value;
    document.cookie = `googtrans=/en/${lang}; path=/`;
    document.cookie = `googtrans=/en/${lang}; path=/; domain=${window.location.hostname}`;
    window.location.reload();
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
      <div className="flex items-center gap-2">
        <Building2 className="w-8 h-8 text-primary-600" />
        <span className="text-xl font-bold font-display tracking-tight text-gray-900">MigrantConnect</span>
      </div>
      

      <div className="hidden md:flex items-center gap-4">
        <select 
          className="border-gray-200 rounded-md text-sm p-1.5 bg-gray-50 outline-none focus:border-primary-500"
          value={currentLang}
          onChange={changeLanguage}
        >
          <option value="en">English</option>
          <option value="hi">हिंदी (Hindi)</option>
          <option value="te">తెలుగు (Telugu)</option>
          <option value="ta">தமிழ் (Tamil)</option>
          <option value="bn">বাংলা (Bengali)</option>
          <option value="mr">मराठी (Marathi)</option>
          <option value="gu">ગુજરાતી (Gujarati)</option>
        </select>
        <Link to="/login" className="btn-primary py-2 px-4 text-sm">
          Login / Register
        </Link>
      </div>
      
      <div className="md:hidden">
        <Menu className="h-6 w-6 text-gray-600" />
      </div>
    </nav>
  );
};

const Hero = () => {
  return (
  <section className="relative px-6 py-16 md:py-24 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
    {/* Left Column */}
    <div className="z-10 space-y-8">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-sm font-medium">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
        </span>
        A Step Towards Inclusive Visakhapatnam
      </div>
      
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-gray-900 font-display">
        Benefit-Linked <br />
        Rental Housing <br />
        Registry for <span className="text-primary-700">Migrant Workers</span>
      </h1>
      
      <p className="text-lg text-gray-600 max-w-lg leading-relaxed">
        Register once. Access many benefits. Helping migrant families connect with healthcare, education and government services in Visakhapatnam.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/register" className="btn-primary flex justify-center items-center gap-2 py-3 px-8 text-lg">
          <Users className="w-5 h-5" />
          Register Now
        </Link>
      </div>
    </div>
    
    {/* Right Column / Floating Cards representing the image area */}
    <div className="relative h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-blue-100 to-primary-100 flex items-center justify-center border border-white/50">
      {/* Background Image Placeholder using a gradient and pattern */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1620215701140-523171350a41?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay"></div>
      
      <div className="relative z-10 flex flex-col gap-4 p-8 w-full max-w-sm">
        <div className="bg-white/90 backdrop-blur shadow-lg rounded-xl p-4 flex items-start gap-4 transform transition hover:-translate-y-1">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">One Platform</h3>
            <p className="text-sm text-gray-500">Many Departments connected</p>
          </div>
        </div>
      </div>
    </div>
  </section>
  );
};

const Features = () => {
  const features = [
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Easy Registration',
      description: 'Register your family securely using Aadhaar and mobile verification.',
      color: 'text-purple-500',
      bgColor: 'bg-purple-50'
    },
    {
      icon: <HeartPulse className="w-6 h-6" />,
      title: 'Health Benefits',
      description: 'Access free health camps and medical support across the city.',
      color: 'text-red-500',
      bgColor: 'bg-red-50'
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: 'Education Support',
      description: 'Enroll your children in nearby schools and Anganwadi centers.',
      color: 'text-blue-500',
      bgColor: 'bg-blue-50'
    }
  ];

  return (
    <section className="py-16 bg-white border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Key Features</h2>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <div key={idx} className="card p-6 hover:shadow-lg transition-shadow border border-gray-100">
              <div className={`${feature.bgColor} ${feature.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                {feature.icon}
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-500 text-sm mb-4 leading-relaxed">{feature.description}</p>
              <a href="#" className={`text-sm font-medium flex items-center gap-1 ${feature.color}`}>
                Know More <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Stats = () => {
  const [stats, setStats] = useState({
    households: 0,
    individuals: 0,
    children: 0,
    wards: 0,
    healthCamps: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(apiUrl('/api/families/stats'));
        if (response.data.status === 'success') {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch stats", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <section className="py-16 bg-primary-900 text-white relative overflow-hidden">
      {/* Decorative blur */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-600 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute top-12 right-12 w-96 h-96 bg-secondary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-center divide-x divide-white/10">
          <div className="flex flex-col items-center">
            <Building2 className="w-8 h-8 text-primary-300 mb-3" />
            <h4 className="text-4xl font-bold mb-1">{stats.households}</h4>
            <p className="text-primary-200 text-sm">Households</p>
          </div>
          <div className="flex flex-col items-center">
            <Users className="w-8 h-8 text-secondary-300 mb-3" />
            <h4 className="text-4xl font-bold mb-1">{stats.individuals}</h4>
            <p className="text-primary-200 text-sm">Individuals</p>
          </div>
          <div className="flex flex-col items-center">
            <Users className="w-8 h-8 text-blue-300 mb-3" />
            <h4 className="text-4xl font-bold mb-1">{stats.children}</h4>
            <p className="text-primary-200 text-sm">Children</p>
          </div>
            <div className="flex flex-col items-center">
              <HeartPulse className="w-8 h-8 text-red-300 mb-3" />
              <h4 className="text-4xl font-bold mb-1">{stats.healthCamps}</h4>
              <p className="text-primary-200 text-sm">Health Camps</p>
            </div>
            <div className="flex flex-col items-center">
              <MapPin className="w-8 h-8 text-orange-300 mb-3" />
              <h4 className="text-4xl font-bold mb-1">{stats.wards}</h4>
              <p className="text-primary-200 text-sm">Wards Covered</p>
            </div>
        </div>
      </div>
    </section>
  );
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 selection:bg-primary-200 selection:text-primary-900">
      <Navbar />
      <Hero />
      <Features />
      <Stats />
      
      {/* Simple Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
          <p>&copy; 2026 Greater Visakhapatnam Municipal Corporation. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
