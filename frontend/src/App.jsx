import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegistrationWizard from './pages/RegistrationWizard';
import LandlordRegistration from './pages/LandlordRegistration';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import MigrantDashboard from './pages/dashboard/MigrantDashboard';
import CommissionerDashboard from './pages/dashboard/CommissionerDashboard';
import LandlordDashboard from './pages/dashboard/LandlordDashboard';
import RevenueOfficerDashboard from './pages/dashboard/RevenueOfficerDashboard';
import PublicHealthDashboard from './pages/dashboard/PublicHealthDashboard';
import EducationDashboard from './pages/dashboard/EducationDashboard';
import Profile from './pages/dashboard/Profile';
import AnalyticsDashboard from './pages/dashboard/AnalyticsDashboard';
import ReportsDashboard from './pages/dashboard/ReportsDashboard';

import HealthCamps from './pages/dashboard/HealthCamps';
import EducationSupport from './pages/dashboard/EducationSupport';
import MyFamily from './pages/dashboard/MyFamily';
import MyRegistrations from './pages/dashboard/MyRegistrations';
import ServicesBenefits from './pages/dashboard/ServicesBenefits';
import HelpSupport from './pages/dashboard/HelpSupport';
import MyProperties from './pages/dashboard/MyProperties';
import LandlordMonitoring from './pages/dashboard/LandlordMonitoring';
import MigrantMonitoring from './pages/dashboard/MigrantMonitoring';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('currentUser');
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistrationWizard />} />
      <Route path="/register-landlord" element={<LandlordRegistration />} />
      
      {/* Protected Dashboard Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<MigrantDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="family" element={<MyFamily />} />
        <Route path="registrations" element={<MyRegistrations />} />
        <Route path="benefits" element={<ServicesBenefits />} />
        <Route path="health" element={<HealthCamps />} />
        <Route path="education" element={<EducationSupport />} />
        <Route path="support" element={<HelpSupport />} />
        
        {/* Role specific dashboards (if needed) */}
        <Route path="commissioner" element={<CommissionerDashboard />} />
        <Route path="landlord" element={<LandlordDashboard />} />
        <Route path="revenue" element={<RevenueOfficerDashboard />} />
        <Route path="properties" element={<MyProperties />} />
        
        {/* Official custom tabs */}
        <Route path="landlords" element={<LandlordMonitoring />} />
        <Route path="migrants" element={<MigrantMonitoring />} />
        <Route path="analytics" element={<AnalyticsDashboard />} />
        <Route path="reports" element={<ReportsDashboard />} />
      </Route>
    </Routes>
  );
}

export default App;
