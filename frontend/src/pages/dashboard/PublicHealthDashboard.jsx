import { HeartPulse, Calendar, Users, Activity } from 'lucide-react';

const PublicHealthDashboard = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col justify-between items-start mb-8">
        <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
          <HeartPulse className="text-red-500 w-8 h-8" /> Public Health Officer
        </h1>
        <p className="text-gray-500 text-sm mt-1">Health Camps & Vaccination Tracking</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="card p-5 bg-white">
          <p className="text-xs text-gray-500 font-medium mb-1">Upcoming Camps</p>
          <p className="text-2xl font-bold text-gray-900">3</p>
        </div>
        <div className="card p-5 bg-white">
          <p className="text-xs text-gray-500 font-medium mb-1">Vaccinated Individuals</p>
          <p className="text-2xl font-bold text-green-600">84%</p>
        </div>
        <div className="card p-5 bg-white">
          <p className="text-xs text-gray-500 font-medium mb-1">High Risk Areas</p>
          <p className="text-2xl font-bold text-red-600">2 Wards</p>
        </div>
        <div className="card p-5 bg-white">
          <p className="text-xs text-gray-500 font-medium mb-1">Total Beneficiaries</p>
          <p className="text-2xl font-bold text-primary-600">12,450</p>
        </div>
      </div>

      <div className="card bg-white p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-gray-900">Scheduled Health Camps</h3>
          <button className="btn-primary py-2 text-sm flex items-center gap-2"><Calendar className="w-4 h-4"/> Schedule New Camp</button>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 border border-gray-100 rounded-xl bg-gray-50">
            <h4 className="font-bold text-gray-900 text-lg mb-1">Gajuwaka PHC General Checkup</h4>
            <p className="text-sm text-gray-500 mb-3"><Calendar className="w-4 h-4 inline mr-1"/> 25 May 2025 (9:00 AM - 4:00 PM)</p>
            <div className="flex justify-between items-center border-t border-gray-200 pt-3">
              <span className="text-xs font-medium text-gray-500"><Users className="w-4 h-4 inline mr-1"/> Expected: 250</span>
              <button className="text-primary-600 text-sm font-medium hover:underline">Manage Attendees</button>
            </div>
          </div>
          
          <div className="p-4 border border-gray-100 rounded-xl bg-gray-50">
            <h4 className="font-bold text-gray-900 text-lg mb-1">Pedagantyada Immunization Drive</h4>
            <p className="text-sm text-gray-500 mb-3"><Calendar className="w-4 h-4 inline mr-1"/> 28 May 2025 (10:00 AM - 2:00 PM)</p>
            <div className="flex justify-between items-center border-t border-gray-200 pt-3">
              <span className="text-xs font-medium text-gray-500"><Users className="w-4 h-4 inline mr-1"/> Expected: 120</span>
              <button className="text-primary-600 text-sm font-medium hover:underline">Manage Attendees</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicHealthDashboard;
