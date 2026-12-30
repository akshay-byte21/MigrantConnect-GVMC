import { FileText, MapPin, CheckCircle, Clock } from 'lucide-react';

const RevenueOfficerDashboard = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col justify-between items-start mb-8">
        <h1 className="text-2xl font-bold text-gray-900 font-display">Revenue Officer Portal</h1>
        <p className="text-gray-500 text-sm mt-1">Ward Verification & Approval Queue</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 bg-white border-l-4 border-l-orange-500">
          <p className="text-xs text-gray-500 font-medium mb-1">Pending Field Verifications</p>
          <p className="text-2xl font-bold text-gray-900">45</p>
        </div>
        <div className="card p-5 bg-white border-l-4 border-l-blue-500">
          <p className="text-xs text-gray-500 font-medium mb-1">Inspections Today</p>
          <p className="text-2xl font-bold text-gray-900">12</p>
        </div>
        <div className="card p-5 bg-white border-l-4 border-l-green-500">
          <p className="text-xs text-gray-500 font-medium mb-1">Approved This Week</p>
          <p className="text-2xl font-bold text-gray-900">89</p>
        </div>
      </div>

      <div className="card bg-white p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-4">Inspection Queue</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="p-4 border border-gray-100 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="bg-orange-100 p-3 rounded-xl text-orange-600">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Application #MCG{4500 + item}</h4>
                  <p className="text-sm text-gray-500 mt-1 flex items-center gap-1"><MapPin className="w-4 h-4"/> Ward 17, Gajuwaka Zone</p>
                  <p className="text-xs text-gray-400 mt-1">Submitted 2 days ago</p>
                </div>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button className="flex-1 md:flex-none btn-secondary py-2 text-sm text-primary-600 border-primary-200">View Docs</button>
                <button className="flex-1 md:flex-none btn-primary py-2 text-sm">Assign Inspector</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RevenueOfficerDashboard;
