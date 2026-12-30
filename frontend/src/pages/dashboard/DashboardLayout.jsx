import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Building2, LayoutDashboard, UserCircle, Users, FileText, 
  HeartPulse, BookOpen, Bell, HelpCircle, LogOut, Globe, ChevronDown, Menu, X, BarChart, ClipboardList
} from 'lucide-react';

const DashboardLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isProfileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      setCurrentUser(JSON.parse(data));
    }

    // Intercept back button to always route to the main dashboard
    const handlePopState = () => {
      if (window.location.pathname !== '/dashboard') {
        navigate('/dashboard', { replace: true });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [navigate]);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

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

  let navItems = [];
  
  if (currentUser?.role === 'landlord') {
    navItems = [
      { name: 'Dashboard', path: '/dashboard/landlord', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'My Profile', path: '/dashboard/profile', icon: <UserCircle className="w-5 h-5" /> },
      { name: 'My Properties', path: '/dashboard/properties', icon: <Building2 className="w-5 h-5" /> },
      { name: 'Help & Support', path: '/dashboard/support', icon: <HelpCircle className="w-5 h-5" /> },
    ];
  } else if (currentUser?.role === 'official') {
    navItems = [
      { name: 'Dashboard', path: '/dashboard/commissioner', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'Migrants', path: '/dashboard/migrants', icon: <Users className="w-5 h-5" /> },
      { name: 'Landlords', path: '/dashboard/landlords', icon: <Building2 className="w-5 h-5" /> },
      { name: 'Analytics', path: '/dashboard/analytics', icon: <BarChart className="w-5 h-5" /> },
      { name: 'Reports', path: '/dashboard/reports', icon: <ClipboardList className="w-5 h-5" /> },
    ];
  } else {
    // Default Migrant view
    navItems = [
      { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { name: 'My Profile', path: '/dashboard/profile', icon: <UserCircle className="w-5 h-5" /> },
      { name: 'My Family', path: '/dashboard/family', icon: <Users className="w-5 h-5" /> },
      { name: 'My Registrations', path: '/dashboard/registrations', icon: <FileText className="w-5 h-5" /> },
      { name: 'Services & Benefits', path: '/dashboard/benefits', icon: <HeartPulse className="w-5 h-5" /> },
      { name: 'Health Camps', path: '/dashboard/health', icon: <HeartPulse className="w-5 h-5" /> },
      { name: 'Education', path: '/dashboard/education', icon: <BookOpen className="w-5 h-5" /> },
      { name: 'Help & Support', path: '/dashboard/support', icon: <HelpCircle className="w-5 h-5" /> },
    ];
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-dark-900 text-gray-300 transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-800">
          <div className="bg-primary-600 p-2 rounded-lg">
            <Building2 className="text-white h-6 w-6" />
          </div>
          <span className="font-bold text-lg text-white">MigrantConnect<br/><span className="text-sm font-normal text-gray-400">GVMC</span></span>
          <button className="ml-auto lg:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-primary-700 text-white font-medium shadow-md shadow-primary-900/50' : 'hover:bg-gray-800 hover:text-white'}`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>

        {/* Bottom Contact & Logout */}
        <div className="p-4 border-t border-gray-800 space-y-3">
          <button 
            onClick={() => {
              localStorage.removeItem('currentUser');
              navigate('/', { replace: true });
            }}
            className="w-full flex items-center justify-center gap-2 p-3 bg-red-900/30 text-red-400 rounded-xl hover:bg-red-900/50 hover:text-red-300 transition-colors font-medium text-sm border border-red-900/50"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-200 py-3 px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-gray-500 hover:text-gray-900 focus:outline-none" 
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold text-gray-800 font-display hidden sm:block">Dashboard</h2>
          </div>
          
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Language Selector */}
            <div className="hidden sm:flex items-center gap-2">
              <Globe className="w-4 h-4 text-gray-400" />
              <select 
                className="border-none text-sm font-medium text-gray-600 bg-transparent outline-none cursor-pointer hover:text-gray-900"
                value={currentLang}
                onChange={changeLanguage}
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
                <option value="bn">বাংলা</option>
                <option value="mr">मराठी</option>
                <option value="gu">ગુજરાતી</option>
              </select>
            </div>
            
            <div className="h-8 w-px bg-gray-200"></div>
            
            {/* User Profile */}
            <div className="relative">
              <div 
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setProfileDropdownOpen(!isProfileDropdownOpen)}
              >
                <div className="w-10 h-10 rounded-full bg-primary-100 border border-primary-200 flex items-center justify-center text-primary-700 font-bold">
                  {getInitials(currentUser?.headOfFamily?.name)}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {currentUser?.headOfFamily?.name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {currentUser?.role === 'landlord' ? 'Landlord' : currentUser?.role === 'official' ? (currentUser?.designation || 'Official') : (currentUser?.headOfFamily?.occupation || 'Migrant Worker')}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 hidden md:block" />
              </div>
              
              {/* Dropdown */}
              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                  <button 
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      navigate('/dashboard/profile');
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 flex items-center gap-2"
                  >
                    <UserCircle className="w-4 h-4" /> Profile
                  </button>
                  <button 
                    onClick={() => {
                      localStorage.removeItem('currentUser');
                      navigate('/', { replace: true });
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Main View */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
