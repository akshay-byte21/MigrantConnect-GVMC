import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, MapPin, Briefcase, Users } from 'lucide-react';
import { apiUrl } from '../../config/api';

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      const parsed = JSON.parse(data);
      setUserData(parsed);
      setFormData({
        name: parsed.headOfFamily?.name || '',
        occupation: parsed.headOfFamily?.occupation || '',
        houseNo: parsed.rentalDetails?.houseNo || '',
        ward: parsed.rentalDetails?.ward || '',
        pincode: parsed.rentalDetails?.pincode || '',
      });
    }
  }, []);

  const handleSave = async () => {
    try {
      const updatedData = {
        ...userData,
        headOfFamily: {
          ...userData.headOfFamily,
          name: formData.name,
          occupation: formData.occupation
        },
        rentalDetails: {
          ...userData.rentalDetails,
          houseNo: formData.houseNo,
          ward: formData.ward,
          pincode: formData.pincode
        }
      };

      const response = await axios.put(apiUrl(`/api/families/${userData.id}`), updatedData);
      
      setUserData(response.data.data);
      localStorage.setItem('currentUser', JSON.stringify(response.data.data));
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to update profile.');
      console.error(err);
    }
  };

  if (!userData) return <div>Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-display">My Profile</h1>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="btn-primary py-2 px-4 text-sm">Edit Profile</button>
        ) : (
          <div className="space-x-3">
            <button onClick={() => setIsEditing(false)} className="btn-secondary py-2 px-4 text-sm">Cancel</button>
            <button onClick={handleSave} className="btn-primary py-2 px-4 text-sm bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700">Save Changes</button>
          </div>
        )}
      </div>

      <div className="card p-6 bg-white space-y-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
            <User className="w-5 h-5 text-primary-600"/> Personal Information
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-500">Full Name</label>
              {isEditing ? (
                <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              ) : (
                <p className="font-medium text-gray-900">{userData.headOfFamily?.name}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-500">Phone</label>
              <p className="font-medium text-gray-900">{userData.headOfFamily?.phone} (Cannot change)</p>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-500">Occupation</label>
              {isEditing ? (
                <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none" value={formData.occupation} onChange={(e) => setFormData({...formData, occupation: e.target.value})} />
              ) : (
                <p className="font-medium text-gray-900">{userData.headOfFamily?.occupation}</p>
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
            <MapPin className="w-5 h-5 text-primary-600"/> Address Information
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-500">House No</label>
              {isEditing ? (
                <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none" value={formData.houseNo} onChange={(e) => setFormData({...formData, houseNo: e.target.value})} />
              ) : (
                <p className="font-medium text-gray-900">{userData.rentalDetails?.houseNo}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-500">Ward</label>
              {isEditing ? (
                <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none" value={formData.ward} onChange={(e) => setFormData({...formData, ward: e.target.value.replace(/\D/g, '')})} maxLength={2} />
              ) : (
                <p className="font-medium text-gray-900">Ward {userData.rentalDetails?.ward}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-500">Pincode</label>
              {isEditing ? (
                <input type="text" className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none" value={formData.pincode} onChange={(e) => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '')})} maxLength={6} />
              ) : (
                <p className="font-medium text-gray-900">{userData.rentalDetails?.pincode}</p>
              )}
            </div>
          </div>
        </div>

        {/* Family Details Section */}
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
            <Users className="w-5 h-5 text-primary-600"/> Family Members
          </h3>
          {userData.members && userData.members.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {userData.members.map((member, idx) => (
                <div key={idx} className="p-4 border border-gray-100 bg-gray-50 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-bold text-gray-900">{member.name}</p>
                    <span className="text-xs font-semibold px-2 py-1 bg-primary-100 text-primary-700 rounded-lg">
                      {member.relation}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">Age: {member.age} years</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">No additional family members registered.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
