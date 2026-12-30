import { useState, useEffect } from 'react';
import { Building2, Users, FileCheck, MapPin, Search, FileText } from 'lucide-react';
import axios from 'axios';
import { apiUrl, fileUrl } from '../../config/api';

const LandlordDashboard = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        if (currentUser?.headOfFamily?.phone) {
          const res = await axios.get(apiUrl(`/api/landlord/tenants/${currentUser.headOfFamily.phone}`));
          setTenants(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch tenants", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTenants();
  }, [currentUser?.headOfFamily?.phone]);

  const handleVerify = async (familyId, status) => {
    try {
      await axios.post(apiUrl('/api/landlord/verify-tenant'), { familyId, status });
      // Update local state
      setTenants(tenants.map(t => t.id === familyId ? { ...t, landlordVerificationStatus: status } : t));
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const pendingCount = tenants.filter(t => !t.isPastTenant && (t.landlordVerificationStatus === 'Pending' || !t.landlordVerificationStatus)).length;
  const verifiedCount = tenants.filter(t => !t.isPastTenant && t.landlordVerificationStatus === 'Verified').length;

  const viewDoc = (url) => {
    if(url) window.open(fileUrl(url), '_blank');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
            Landlord Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage your properties and tenant verifications</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 bg-white flex flex-col justify-center border-l-4 border-l-blue-500">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2.5 rounded-lg text-blue-600">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Total Properties</p>
              <p className="text-lg font-bold text-gray-900">{currentUser?.propertiesList?.length || 0}</p>
            </div>
          </div>
        </div>
        <div className="card p-5 bg-white flex flex-col justify-center border-l-4 border-l-green-500">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2.5 rounded-lg text-green-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Active Tenants</p>
              <p className="text-lg font-bold text-gray-900">{verifiedCount}</p>
            </div>
          </div>
        </div>
        <div className="card p-5 bg-white flex flex-col justify-center border-l-4 border-l-orange-500">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2.5 rounded-lg text-orange-600">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Pending Verifications</p>
              <p className="text-lg font-bold text-gray-900">{pendingCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card bg-white p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-gray-900">Tenant Verification Requests</h3>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input type="text" placeholder="Search tenants..." className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-1 focus:ring-primary-500 outline-none" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="text-xs uppercase bg-gray-50 text-gray-500 border-y border-gray-100">
              <tr>
                <th className="px-4 py-3">Tenant Name</th>
                <th className="px-4 py-3">Property Unit</th>
                <th className="px-4 py-3">Date Requested</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-8">Loading tenants...</td></tr>
              ) : tenants.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-8 text-gray-500">No tenants found under your number.</td></tr>
              ) : (
                tenants.map(tenant => {
                  let status = tenant.landlordVerificationStatus || 'Pending';
                  if (tenant.isPastTenant) status = 'Moved Out';
                  return (
                    <tr key={tenant.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 font-medium text-gray-900 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                          {tenant.headOfFamily?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span>{tenant.headOfFamily?.name}</span>
                          {tenant.documents?.rentalAgreement && (
                            <button onClick={() => viewDoc(tenant.documents.rentalAgreement)} className="text-[10px] text-primary-600 font-medium hover:underline flex items-center gap-1">
                              <FileText className="w-3 h-3"/> View Agreement
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4"><span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-gray-400"/> {tenant.rentalDetails?.houseNo}, Ward {tenant.rentalDetails?.ward}</span></td>
                      <td className="px-4 py-4">{new Date(tenant.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          status === 'Verified' ? 'bg-green-100 text-green-700' :
                          status === 'Rejected' ? 'bg-red-100 text-red-700' :
                          status === 'Moved Out' ? 'bg-gray-100 text-gray-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right space-x-3">
                        {tenant.isPastTenant ? (
                          <span className="text-gray-400 text-xs font-medium">Transferred on {new Date(tenant.transferredAt).toLocaleDateString()}</span>
                        ) : (
                          status !== 'Verified' && status !== 'Rejected' ? (
                            <>
                              <button onClick={() => handleVerify(tenant.id, 'Verified')} className="text-green-600 font-medium hover:underline">Approve</button>
                              <button onClick={() => handleVerify(tenant.id, 'Rejected')} className="text-red-600 font-medium hover:underline">Reject</button>
                            </>
                          ) : (
                            <span className="text-gray-400">Action taken</span>
                          )
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LandlordDashboard;
