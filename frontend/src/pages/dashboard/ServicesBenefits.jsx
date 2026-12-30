import { useState, useEffect } from 'react';
import { HeartPulse, Home, FileText, CreditCard, Shield, CheckCircle2, X } from 'lucide-react';
import axios from 'axios';
import { apiUrl } from '../../config/api';

const SERVICES = [
  {
    id: 1,
    title: "One Nation One Ration Card",
    type: "Food Security",
    description: "Apply for ration card portability to receive subsidized food grains in Visakhapatnam.",
    icon: <Home className="w-6 h-6" />,
    color: "bg-blue-50 text-blue-500",
  },
  {
    id: 2,
    title: "e-Shram Card Registration",
    type: "Labor Ministry",
    description: "Register for the national database of unorganized workers to get social security benefits.",
    icon: <FileText className="w-6 h-6" />,
    color: "bg-orange-50 text-orange-500",
  },
  {
    id: 3,
    title: "Ayushman Bharat (PM-JAY)",
    type: "Health Insurance",
    description: "Free health insurance cover of ₹5 lakhs per family per year for secondary and tertiary care.",
    icon: <HeartPulse className="w-6 h-6" />,
    color: "bg-red-50 text-red-500",
  },
  {
    id: 4,
    title: "Jan Dhan Account Opening",
    type: "Financial Inclusion",
    description: "Open a zero-balance bank account to receive direct benefit transfers safely.",
    icon: <CreditCard className="w-6 h-6" />,
    color: "bg-emerald-50 text-emerald-500",
  }
];

const ServicesBenefits = () => {
  const [userData, setUserData] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedMember, setSelectedMember] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      setUserData(JSON.parse(data));
    }
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedMember) {
      alert("Please select a beneficiary");
      return;
    }
    
    setIsLoading(true);
    try {
      const newRegistration = {
        title: selectedService.title,
        type: selectedService.type,
        beneficiary: selectedMember,
        dateApplied: new Date().toISOString(),
        status: "Pending",
        referenceId: `SVC-${Math.floor(1000 + Math.random() * 9000)}`
      };

      const updatedUser = { ...userData };
      if (!updatedUser.eventRegistrations) {
        updatedUser.eventRegistrations = [];
      }
      updatedUser.eventRegistrations.push(newRegistration);

      // Save to backend
      await axios.put(apiUrl(`/api/families/${userData.id}`), updatedUser);
      
      // Update local storage
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setUserData(updatedUser);
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      alert("Failed to apply. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedService(null);
    setIsSuccess(false);
    setSelectedMember("");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Services & Benefits</h1>
          <p className="text-gray-500 mt-1">Discover and apply for national and state-level government schemes.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {SERVICES.map((service) => (
          <div key={service.id} className="card p-6 border border-gray-200 hover:border-primary-300 transition-colors flex flex-col h-full bg-white">
            <div className="flex gap-4">
              <div className={`w-14 h-14 rounded-xl flex flex-shrink-0 items-center justify-center ${service.color}`}>
                {service.icon}
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{service.type}</span>
                <h3 className="font-bold text-gray-900 text-lg leading-tight mt-1">{service.title}</h3>
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{service.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-6">
              <div className="flex items-center gap-1.5 text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
                <Shield className="w-3 h-3" /> Secure Application
              </div>
              <button 
                onClick={() => setSelectedService(service)}
                className="btn-primary py-1.5 px-6 text-sm"
              >
                Apply Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Application Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-fade-in-up">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-900">
              <X className="w-5 h-5" />
            </button>
            
            {!isSuccess ? (
              <>
                <h3 className="text-xl font-bold text-gray-900 font-display mb-2">Apply for Scheme</h3>
                <p className="text-sm text-gray-500 mb-6">{selectedService.title}</p>

                {userData?.verificationStatus === 'Verified' ? (
                  <form onSubmit={handleApply} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Select Beneficiary</label>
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
                      {isLoading ? "Processing..." : "Submit Application"}
                    </button>
                  </form>
                ) : (
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-center">
                    <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6" />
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
                <h3 className="text-xl font-bold text-gray-900 mb-2">Application Received</h3>
                <p className="text-gray-500 text-sm mb-6">Your application for {selectedService.title} has been submitted successfully. You can track its status in the 'My Registrations' tab.</p>
                <button onClick={closeModal} className="btn-secondary w-full py-2">Close</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesBenefits;
