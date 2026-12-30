import { useState, useEffect } from 'react';
import { Building2, Search, CheckCircle, XCircle, FileText, MapPin } from 'lucide-react';
import axios from 'axios';
import { apiUrl, fileUrl } from '../../config/api';

const LandlordMonitoring = () => {
  const [landlords, setLandlords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLandlords = async () => {
    try {
      const res = await axios.get(apiUrl('/api/landlord/all'));
      setLandlords(res.data.data);
    } catch (err) {
      console.error("Failed to fetch landlords", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLandlords();
  }, []);

  const handleVerify = async (landlordId, propertyId, status) => {
    try {
      await axios.post(apiUrl('/api/landlord/verify-property'), {
        landlordId,
        propertyId,
        status
      });
      alert(`Property ${status} successfully`);
      fetchLandlords(); // Refresh data
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update property status');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
            Landlord Monitoring
          </h1>
          <p className="text-gray-500 text-sm mt-1">Review landlord registrations and verify property documents</p>
        </div>
      </div>

      <div className="card bg-white p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-gray-900">Properties Pending Verification</h3>
        </div>
        
        <div className="space-y-6">
          {loading ? (
            <p className="text-center py-8 text-gray-500">Loading landlords...</p>
          ) : landlords.length === 0 ? (
            <p className="text-center py-8 text-gray-500">No landlords registered yet.</p>
          ) : landlords.map(landlord => (
            <div key={landlord.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50">
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  {landlord.headOfFamily?.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{landlord.headOfFamily?.name}</h4>
                  <p className="text-sm text-gray-500">Phone: {landlord.headOfFamily?.phone}</p>
                </div>
              </div>

              {landlord.propertiesList && landlord.propertiesList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {landlord.propertiesList.map(prop => (
                    <div key={prop.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm relative">
                      <div className="absolute top-4 right-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          prop.verificationStatus === 'Accept' ? 'bg-green-100 text-green-700' 
                          : prop.verificationStatus === 'Reject' ? 'bg-red-100 text-red-700'
                          : 'bg-orange-100 text-orange-700'
                        }`}>
                          {prop.verificationStatus}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        <h5 className="font-semibold text-gray-900">{prop.name}</h5>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{prop.type}</p>
                      
                      <div className="flex items-start gap-1 text-xs text-gray-600 mb-4">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 text-gray-400" />
                        <span className="line-clamp-2">{prop.address}</span>
                      </div>

                      <a 
                        href={fileUrl(prop.documentUrl)} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors mb-3"
                      >
                        <FileText className="w-4 h-4 text-primary-500" /> View Document
                      </a>

                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleVerify(landlord.id, prop.id, 'Accept')}
                            className="flex-1 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded text-sm font-medium transition-colors"
                          >
                            Accept
                          </button>
                          <button 
                            onClick={() => handleVerify(landlord.id, prop.id, 'Reject')}
                            className="flex-1 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded text-sm font-medium transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                        <button 
                          onClick={() => handleVerify(landlord.id, prop.id, 'Wait')}
                          className="w-full py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 rounded text-sm font-medium transition-colors"
                        >
                          Wait
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No properties registered.</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LandlordMonitoring;
