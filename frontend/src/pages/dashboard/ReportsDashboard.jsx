import { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, FileText } from 'lucide-react';
import { apiUrl } from '../../config/api';

const ReportsDashboard = () => {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFamilies = async () => {
      try {
        const response = await axios.get(apiUrl('/api/families'));
        if (response.data.status === 'success') {
          setFamilies(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch families", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFamilies();
  }, []);

  const handleExport = () => {
    alert("Exporting report as CSV...");
    // Real implementation would convert `families` to CSV
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">System Reports</h1>
          <p className="text-gray-500 text-sm mt-1">Export and view detailed tabular data</p>
        </div>
        <button onClick={handleExport} className="btn-secondary py-2 text-sm flex items-center gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="card bg-white p-6">
        <h3 className="font-bold text-lg text-gray-900 mb-6">All Services & Registrations</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="text-xs uppercase bg-gray-50 text-gray-500 border-y border-gray-100">
              <tr>
                <th className="px-4 py-3">Registration ID</th>
                <th className="px-4 py-3">Head of Family</th>
                <th className="px-4 py-3">Ward</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Applied Services</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-8 text-gray-500">Loading...</td></tr>
              ) : families.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-8 text-gray-500">No records found.</td></tr>
              ) : (
                families.map(family => (
                  <tr key={family.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 font-medium text-gray-900">{family.id}</td>
                    <td className="px-4 py-4">{family.headOfFamily?.name}</td>
                    <td className="px-4 py-4">{family.rentalDetails?.ward}</td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        family.verificationStatus === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {family.verificationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {family.appliedServices && family.appliedServices.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          {family.appliedServices.map((srv, i) => (
                            <span key={i} className="text-xs text-primary-600 font-medium flex items-center gap-1">
                              <FileText className="w-3 h-3" /> {srv.name} ({srv.status})
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">None</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsDashboard;
