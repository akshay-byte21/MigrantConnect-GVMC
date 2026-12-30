import { useState, useEffect } from 'react';
import { HeartPulse, MapPin, Calendar, Users, CheckCircle2, X } from 'lucide-react';
import axios from 'axios';
import { apiUrl } from '../../config/api';

const HEALTH_CAMPS = [
  {
    id: 1,
    title: "Free Eye & Dental Checkup",
    date: "15 Aug 2026",
    time: "10:00 AM - 4:00 PM",
    location: "KGH Hospital Campus, Visakhapatnam",
    organizedBy: "GVMC Health Dept",
    spotsLeft: 45
  },
  {
    id: 2,
    title: "Child Vaccination Drive",
    date: "22 Aug 2026",
    time: "09:00 AM - 2:00 PM",
    location: "Gajuwaka Primary Health Centre",
    organizedBy: "Govt of AP",
    spotsLeft: 120
  },
  {
    id: 3,
    title: "General Health Screening",
    date: "05 Sep 2026",
    time: "10:00 AM - 5:00 PM",
    location: "MVP Colony Community Hall",
    organizedBy: "Rotary Club Vizag",
    spotsLeft: 15
  }
];

const HealthCamps = () => {
  const [userData, setUserData] = useState(null);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [selectedMember, setSelectedMember] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      setUserData(JSON.parse(data));
    }
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!selectedMember) {
      alert("Please select a family member");
      return;
    }
    
    setIsLoading(true);
    try {
      const newRegistration = {
        title: selectedCamp.title,
        type: "Health Camp",
        beneficiary: selectedMember,
        dateApplied: new Date().toISOString(),
        status: "Confirmed",
        referenceId: `HC-${Math.floor(1000 + Math.random() * 9000)}`
      };

      const updatedUser = { ...userData };
      if (!updatedUser.eventRegistrations) {
        updatedUser.eventRegistrations = [];
      }
      updatedUser.eventRegistrations.push(newRegistration);

      await axios.put(apiUrl(`/api/families/${userData.id}`), updatedUser);
      
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setUserData(updatedUser);
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      alert("Failed to register. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedCamp(null);
    setIsSuccess(false);
    setSelectedMember("");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Health Camps</h1>
          <p className="text-gray-500 mt-1">Register yourself or your family for upcoming free medical camps.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {HEALTH_CAMPS.map((camp) => (
          <div key={camp.id} className="card p-5 border border-gray-200 hover:border-primary-300 transition-colors flex flex-col h-full bg-white">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center mb-4">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-2 leading-tight">{camp.title}</h3>
            
            <div className="space-y-2 mb-6 flex-1">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>{camp.date} &bull; {camp.time}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span>{camp.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4 text-gray-400" />
                <span>Organized by {camp.organizedBy}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
              <span className="text-sm font-medium text-orange-600">{camp.spotsLeft} spots left</span>
              <button 
                onClick={() => setSelectedCamp(camp)}
                className="btn-primary py-1.5 px-4 text-sm"
              >
                Register
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Registration Modal */}
      {selectedCamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-fade-in-up">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900">
              <X className="w-5 h-5" />
            </button>
            
            {!isSuccess ? (
              <>
                <h3 className="text-xl font-bold text-gray-900 font-display mb-2">Register for Camp</h3>
                <p className="text-sm text-gray-500 mb-6">{selectedCamp.title} at {selectedCamp.location}</p>

                {userData?.verificationStatus === 'Verified' ? (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Select Family Member</label>
                      <select 
                        className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none"
                        value={selectedMember}
                        onChange={(e) => setSelectedMember(e.target.value)}
                        required
                      >
                        <option value="">-- Choose Member --</option>
                        {userData && <option value={userData.headOfFamily.name}>{userData.headOfFamily.name} (Self)</option>}
                        {userData?.members?.map((m, idx) => (
                          <option key={idx} value={m.name}>{m.name} ({m.relation})</option>
                        ))}
                      </select>
                    </div>
                    
                    <button 
                      type="submit" 
                      disabled={isLoading}
                      className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <HeartPulse className="w-4 h-4" /> {isLoading ? "Registering..." : "Confirm Registration"}
                    </button>
                  </form>
                ) : (
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-center">
                    <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Users className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-orange-800 mb-1">Verification in Progress</h4>
                    <p className="text-sm text-orange-700">
                      Your family profile is currently in progress. Please wait until your uploaded documents are verified by GVMC Officials to become eligible for event registrations.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Registration Confirmed!</h3>
                <p className="text-gray-500 text-sm mb-6">You have successfully registered {selectedMember} for the {selectedCamp.title}. An SMS with details will be sent shortly.</p>
                <button onClick={closeModal} className="btn-secondary w-full py-2">Close</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthCamps;
