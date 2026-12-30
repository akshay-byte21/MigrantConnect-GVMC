import { useState, useEffect } from 'react';
import { Users, User, ShieldCheck, Plus, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyFamily = () => {
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      setUserData(JSON.parse(data));
    }
  }, []);

  if (!userData) return <div>Loading...</div>;

  const headOfFamily = userData.headOfFamily;
  const members = userData.members || [];
  const status = userData.verificationStatus || 'In Progress';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">My Family</h1>
          <p className="text-gray-500 mt-1">View and manage your registered family members.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Head of Family Card */}
        <div className="card p-6 border-2 border-primary-200 bg-primary-50/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 bg-primary-200 text-primary-800 text-xs font-bold px-3 py-1 rounded-bl-lg">
            Head of Family
          </div>
          <div className="flex items-center gap-4 mb-4 mt-2">
            <div className="w-14 h-14 bg-primary-200 text-primary-700 rounded-full flex items-center justify-center font-bold text-xl">
              {headOfFamily.name?.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">{headOfFamily.name}</h3>
              <p className="text-sm text-gray-500">{headOfFamily.occupation}</p>
            </div>
          </div>
          <div className="space-y-2 mt-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Phone:</span>
              <span className="font-medium text-gray-900">{headOfFamily.phone}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Native State:</span>
              <span className="font-medium text-gray-900">{headOfFamily.nativeState}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Status:</span>
              {status === 'Verified' ? (
                <span className="font-medium text-green-600 flex items-center gap-1"><ShieldCheck className="w-4 h-4"/> Verified</span>
              ) : (
                <span className="font-medium text-orange-600 flex items-center gap-1"><Clock className="w-4 h-4"/> {status}</span>
              )}
            </div>
          </div>
        </div>

        {/* Dependents Cards */}
        {members.map((member, idx) => (
          <div key={idx} className="card p-6 border border-gray-200 bg-white hover:shadow-md transition-shadow relative">
            <div className="absolute top-0 right-0 bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg border-b border-l border-gray-200">
              Dependent
            </div>
            <div className="flex items-center gap-4 mb-4 mt-2">
              <div className="w-12 h-12 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{member.name}</h3>
                <p className="text-sm font-semibold text-primary-600">{member.relation}</p>
              </div>
            </div>
            <div className="space-y-2 mt-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Age:</span>
                <span className="font-medium text-gray-900">{member.age} years</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">GVMC ID:</span>
                <span className="font-medium text-gray-900 text-xs">{userData.id}-{idx + 1}</span>
              </div>
            </div>
          </div>
        ))}

        {/* Add Member Placeholder */}
        <div 
          onClick={() => navigate('/dashboard/profile')}
          className="card p-6 border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-primary-300 transition-colors flex flex-col items-center justify-center text-center cursor-pointer min-h-[220px]"
        >
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 text-primary-600">
            <Plus className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-900">Add Family Member</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-[200px]">Update your profile to add new dependents or children.</p>
        </div>
      </div>
    </div>
  );
};

export default MyFamily;
