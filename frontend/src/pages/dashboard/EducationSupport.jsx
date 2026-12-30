import { useState, useEffect } from 'react';
import { BookOpen, MapPin, GraduationCap, Users, CheckCircle2, X } from 'lucide-react';
import axios from 'axios';
import { apiUrl } from '../../config/api';

const SCHOOLS = [
  {
    id: 1,
    name: "GVMC Primary School, Gajuwaka",
    type: "Primary (Class 1-5)",
    medium: "Telugu / English",
    location: "Gajuwaka Main Road",
    capacity: "Admissions Open"
  },
  {
    id: 2,
    name: "Anganwadi Center 42",
    type: "Pre-School & Daycare",
    medium: "Telugu",
    location: "MVP Colony Sector 3",
    capacity: "Limited Seats"
  },
  {
    id: 3,
    name: "ZPHS High School",
    type: "Secondary (Class 6-10)",
    medium: "English",
    location: "Maddilapalem",
    capacity: "Admissions Open"
  }
];

const EducationSupport = () => {
  const [userData, setUserData] = useState(null);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedChild, setSelectedChild] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      setUserData(JSON.parse(data));
    }
  }, []);

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!selectedChild) {
      alert("Please select a child to enroll");
      return;
    }
    
    setIsLoading(true);
    try {
      const newRegistration = {
        title: selectedSchool.name,
        type: "Education Enrollment",
        beneficiary: selectedChild,
        dateApplied: new Date().toISOString(),
        status: "Pending",
        referenceId: `EDU-${Math.floor(1000 + Math.random() * 9000)}`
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
      alert("Failed to enroll. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedSchool(null);
    setIsSuccess(false);
    setSelectedChild("");
  };

  // Filter members to only show children (e.g. age < 18 or relation === 'Child')
  const children = userData?.members?.filter(m => m.relation === 'Child' || parseInt(m.age, 10) < 18) || [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Education Support</h1>
          <p className="text-gray-500 mt-1">Enroll your children in nearby government schools and Anganwadi centers.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SCHOOLS.map((school) => (
          <div key={school.id} className="card p-5 border border-gray-200 hover:border-primary-300 transition-colors flex flex-col h-full bg-white">
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-2 leading-tight">{school.name}</h3>
            
            <div className="space-y-2 mb-6 flex-1">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <GraduationCap className="w-4 h-4 text-gray-400" />
                <span>{school.type} &bull; {school.medium}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span>{school.location}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
              <span className="text-sm font-medium text-blue-600">{school.capacity}</span>
              <button 
                onClick={() => setSelectedSchool(school)}
                className="btn-primary py-1.5 px-4 text-sm"
              >
                Apply
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Enrollment Modal */}
      {selectedSchool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-fade-in-up">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900">
              <X className="w-5 h-5" />
            </button>
            
            {!isSuccess ? (
              <>
                <h3 className="text-xl font-bold text-gray-900 font-display mb-2">School Admission Request</h3>
                <p className="text-sm text-gray-500 mb-6">Apply for admission at {selectedSchool.name}</p>

                {userData?.verificationStatus === 'Verified' ? (
                  <form onSubmit={handleEnroll} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Select Child</label>
                      {children.length > 0 ? (
                        <select 
                          className="w-full border-gray-300 rounded-lg p-2.5 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none"
                          value={selectedChild}
                          onChange={(e) => setSelectedChild(e.target.value)}
                          required
                        >
                          <option value="">-- Choose Child --</option>
                          {children.map((child, idx) => (
                            <option key={idx} value={child.name}>{child.name} (Age: {child.age})</option>
                          ))}
                        </select>
                      ) : (
                        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                          No children found in your family profile. Please add them in the 'My Family' section first.
                        </div>
                      )}
                    </div>
                    
                    <button 
                      type="submit" 
                      disabled={children.length === 0 || isLoading}
                      className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <BookOpen className="w-4 h-4" /> {isLoading ? "Submitting..." : "Submit Application"}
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
                <h3 className="text-xl font-bold text-gray-900 mb-2">Application Submitted!</h3>
                <p className="text-gray-500 text-sm mb-6">You have successfully requested admission for {selectedChild} at {selectedSchool.name}. The school admin will contact you shortly.</p>
                <button onClick={closeModal} className="btn-secondary w-full py-2">Close</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationSupport;
