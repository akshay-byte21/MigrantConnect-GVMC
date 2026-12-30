import { BookOpen, GraduationCap, School, AlertTriangle } from 'lucide-react';

const EducationDashboard = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col justify-between items-start mb-8">
        <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
          <BookOpen className="text-blue-500 w-8 h-8" /> Education Officer
        </h1>
        <p className="text-gray-500 text-sm mt-1">Migrant Child Enrollment Tracking</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 bg-white border-l-4 border-l-blue-500">
          <p className="text-xs text-gray-500 font-medium mb-1">Total Migrant Children (Age 6-14)</p>
          <p className="text-2xl font-bold text-gray-900">4,520</p>
        </div>
        <div className="card p-5 bg-white border-l-4 border-l-green-500">
          <p className="text-xs text-gray-500 font-medium mb-1">Currently Enrolled</p>
          <p className="text-2xl font-bold text-green-600">3,890 (86%)</p>
        </div>
        <div className="card p-5 bg-white border-l-4 border-l-red-500 bg-red-50">
          <p className="text-xs text-gray-500 font-medium mb-1 text-red-700 flex items-center gap-1"><AlertTriangle className="w-4 h-4"/> Out of School</p>
          <p className="text-2xl font-bold text-red-700">630</p>
        </div>
      </div>

      <div className="card bg-white p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-gray-900">School Admission Requests</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="text-xs uppercase bg-gray-50 text-gray-500 border-y border-gray-100">
              <tr>
                <th className="px-4 py-3">Child Name</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">Parent Info</th>
                <th className="px-4 py-3">Preferred Ward</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">Priya Kumari</td>
                <td className="px-4 py-3">8 Yrs</td>
                <td className="px-4 py-3">Ramesh Kumar<br/><span className="text-xs text-gray-400">9876543210</span></td>
                <td className="px-4 py-3">Ward 17</td>
                <td className="px-4 py-3 text-right">
                  <button className="btn-secondary py-1.5 px-3 text-xs text-primary-600">Assign School</button>
                </td>
              </tr>
              <tr className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">Rahul Das</td>
                <td className="px-4 py-3">12 Yrs</td>
                <td className="px-4 py-3">Sunil Das<br/><span className="text-xs text-gray-400">9998887770</span></td>
                <td className="px-4 py-3">Ward 4</td>
                <td className="px-4 py-3 text-right">
                  <button className="btn-secondary py-1.5 px-3 text-xs text-primary-600">Assign School</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EducationDashboard;
