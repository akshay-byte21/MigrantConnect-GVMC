import { useState, useEffect } from 'react';
import { Users, Search, MapPin, Phone, FileText, History, Building2 } from 'lucide-react';
import axios from 'axios';
import { apiUrl, fileUrl } from '../../config/api';

const MigrantMonitoring = () => {
  const [migrants, setMigrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMigrantHistory, setSelectedMigrantHistory] = useState(null);

  const viewDoc = (url) => {
    if(url) window.open(fileUrl(url), '_blank');
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const response = await axios.put(apiUrl(`/api/families/${id}`), {
        verificationStatus: status
      });
      if (response.data.status === 'success') {
        // Update local state so UI reflects change immediately
        setMigrants(migrants.map(m => m.id === id ? { ...m, verificationStatus: status } : m));
      }
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Failed to update status. Please try again.");
    }
  };

  const fetchMigrants = async () => {
    try {
      const res = await axios.get(apiUrl('/api/families'));
      setMigrants(res.data.data);
    } catch (err) {
      console.error("Failed to fetch migrants", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMigrants();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
            Migrant Directory
          </h1>
          <p className="text-gray-500 text-sm mt-1">View and monitor all registered migrants in the system</p>
        </div>
      </div>

      <div className="card bg-white p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-gray-900">Registered Migrants</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <p className="text-center py-8 text-gray-500 col-span-full">Loading migrants...</p>
          ) : migrants.length === 0 ? (
            <p className="text-center py-8 text-gray-500 col-span-full">No migrants registered yet.</p>
          ) : migrants.map(migrant => (
            <div key={migrant.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50 shadow-sm relative hover:border-primary-200 transition-colors">
              <div className="absolute top-4 right-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  migrant.verificationStatus === 'Verified' ? 'bg-green-100 text-green-700' 
                  : 'bg-orange-100 text-orange-700'
                }`}>
                  {migrant.verificationStatus || 'In Progress'}
                </span>
              </div>
              
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg">
                  {migrant.headOfFamily?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-lg">{migrant.headOfFamily?.name}</h4>
                  <p className="text-sm text-gray-500">{migrant.headOfFamily?.occupation}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{migrant.headOfFamily?.phone}</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mt-0.5 text-gray-400" />
                  <span className="line-clamp-2">
                    House {migrant.rentalDetails?.houseNo}, Ward {migrant.rentalDetails?.ward}, {migrant.rentalDetails?.pincode}
                  </span>
                </div>
                
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <Building2 className="w-4 h-4 mt-0.5 text-primary-400" />
                  <span className="line-clamp-2">
                    Landlord: {migrant.rentalDetails?.landlordName} 
                    {migrant.rentalDetails?.landlordPhone && ` (${migrant.rentalDetails.landlordPhone})`}
                  </span>
                </div>
                
                <div className="pt-3 mt-3 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-sm text-gray-700 font-medium mb-3">
                    <Users className="w-4 h-4 text-primary-500" />
                    <span>{migrant.members ? migrant.members.length : 0} Family Members</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {migrant.documents?.rentalAgreement && (
                      <button onClick={() => viewDoc(migrant.documents.rentalAgreement)} className="flex-1 btn-secondary py-1.5 text-xs text-primary-600 flex items-center justify-center gap-1">
                        <FileText className="w-3 h-3" /> Agreement
                      </button>
                    )}
                    {migrant.rentalHistory && migrant.rentalHistory.length > 0 && (
                      <button onClick={() => setSelectedMigrantHistory(migrant)} className="flex-1 btn-secondary py-1.5 text-xs text-orange-600 flex items-center justify-center gap-1 border-orange-200 bg-orange-50 hover:bg-orange-100">
                        <History className="w-3 h-3" /> History
                      </button>
                    )}
                  </div>
                  
                  {/* Approval Actions */}
                  {migrant.verificationStatus !== 'Verified' && migrant.verificationStatus !== 'Rejected' && (
                    <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                      <button 
                        onClick={() => handleUpdateStatus(migrant.id, 'Verified')}
                        className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(migrant.id, 'Rejected')}
                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {migrant.verificationStatus === 'Rejected' && (
                     <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                      <button 
                        onClick={() => handleUpdateStatus(migrant.id, 'Verified')}
                        className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 py-1.5 rounded-lg text-xs font-bold transition-colors"
                      >
                        Change to Approve
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedMigrantHistory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-premium border border-gray-100 max-h-[80vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-display">Rental History</h3>
            <p className="text-gray-500 mb-6 text-sm">Past rental records for {selectedMigrantHistory.headOfFamily.name}</p>
            
            <div className="space-y-4">
              {selectedMigrantHistory.rentalHistory.map((history, idx) => (
                <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-bold text-gray-900">Landlord: {history.rentalDetails.landlordName}</p>
                      <p className="text-xs text-gray-500">Ph: {history.rentalDetails.landlordPhone}</p>
                    </div>
                    <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                      Moved {new Date(history.transferredAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 mb-3">Address: House {history.rentalDetails.houseNo}, Ward {history.rentalDetails.ward}, {history.rentalDetails.pincode}</p>
                  
                  {history.documents?.rentalAgreement && (
                    <button onClick={() => viewDoc(history.documents.rentalAgreement)} className="text-xs font-medium text-primary-600 flex items-center gap-1 hover:underline">
                      <FileText className="w-3 h-3" /> View Agreement
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
              <button onClick={() => setSelectedMigrantHistory(null)} className="btn-secondary py-2 px-6 text-gray-700">Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MigrantMonitoring;
