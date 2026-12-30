import { useState, useEffect } from 'react';
import { FileText, Users, HeartPulse, ShieldCheck, MapPin, Plus, Download, AlertCircle, Calendar, ArrowRight, BookOpen, Gift, Activity, Upload, Eye } from 'lucide-react';
import axios from 'axios';
import { apiUrl, fileUrl } from '../../config/api';

const MigrantDashboard = () => {
  const [activeModal, setActiveModal] = useState(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      setUserData(JSON.parse(data));
    }
  }, []);

  const handleApply = async (serviceName) => {
    try {
      const selectedMember = document.getElementById('member-select').value;
      const response = await axios.post(apiUrl(`/api/families/${userData.id}/services`), {
        serviceName,
        memberName: selectedMember
      });
      alert(response.data.message);
      setUserData(response.data.data);
      localStorage.setItem('currentUser', JSON.stringify(response.data.data));
      setActiveModal(null);
    } catch (err) {
      alert("Failed to apply for service");
    }
  };

  const [showTransfer, setShowTransfer] = useState(false);
  const [transferData, setTransferData] = useState({
    houseNo: '', ward: '', pincode: '', state: 'Andhra Pradesh', landlordName: '', landlordPhone: '',
    rentalAgreement: null, photo: null
  });

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!transferData.rentalAgreement || !transferData.photo) {
      alert("Please upload the new Rental Agreement and House Photo.");
      return;
    }
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('rentalDetails', JSON.stringify({
        houseNo: transferData.houseNo,
        ward: transferData.ward,
        pincode: transferData.pincode,
        state: transferData.state,
        landlordName: transferData.landlordName,
        landlordPhone: transferData.landlordPhone
      }));
      formDataToSend.append('rentalAgreement', transferData.rentalAgreement);
      formDataToSend.append('photo', transferData.photo);

      const response = await axios.post(apiUrl(`/api/families/${userData.id}/transfer`), formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert(response.data.message);
      setUserData(response.data.data);
      localStorage.setItem('currentUser', JSON.stringify(response.data.data));
      setShowTransfer(false);
    } catch (err) {
      alert(err.response?.data?.message || "Error transferring house");
    }
  };

  const viewDoc = (url) => {
    if(url) window.open(fileUrl(url), '_blank');
  };

  const Modal = ({ title, description, onClose, onApply }) => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-premium border border-gray-100 animate-slide-up">
        <h3 className="text-xl font-bold text-gray-900 mb-2 font-display">{title}</h3>
        <p className="text-gray-500 mb-6 text-sm leading-relaxed">{description}</p>
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">Select Family Member</label>
            <select id="member-select" className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all">
              <option>{userData ? `${userData.headOfFamily.name} (Self)` : 'Ramesh Kumar (Self)'}</option>
              {userData?.members?.map((member, idx) => (
                <option key={idx}>{member.name} ({member.relation})</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button onClick={onClose} className="flex-1 btn-secondary py-2 text-gray-700">Cancel</button>
            <button onClick={onApply} className="flex-1 btn-primary py-2 shadow-primary-500/30">Submit Application</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
            Hello, {userData ? userData.headOfFamily.name : 'Ramesh Kumar'} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Here's what's happening with your profile</p>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card p-5 bg-white border border-green-100 shadow-sm flex flex-col justify-center relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-green-50 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="bg-green-100 p-2.5 rounded-lg text-green-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Registration ID</p>
              <p className="text-sm font-bold text-gray-900">{userData ? userData.id : 'MCGVMC245678'}</p>
            </div>
          </div>
        </div>

        <div className="card p-5 bg-white flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2.5 rounded-lg text-blue-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Family Members</p>
              <p className="text-lg font-bold text-gray-900">{userData ? (userData.members?.length || 0) + 1 : 4} Members</p>
            </div>
          </div>
        </div>

        <div className="card p-5 bg-white flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2.5 rounded-lg text-orange-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Children</p>
              <p className="text-lg font-bold text-gray-900">
                {userData ? userData.members?.filter(m => parseInt(m.age, 10) <= 18).length || 0 : 2} Children
              </p>
            </div>
          </div>
        </div>

        <div className="card p-5 bg-white flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-2.5 rounded-lg text-red-600">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Health Camps</p>
              <p className="text-lg font-bold text-gray-900">
                {userData ? (userData.appliedServices?.filter(s => s.name === 'Health Services').length || 0) : 0} Registered
              </p>
            </div>
          </div>
        </div>

        <div className="card p-5 bg-white flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <div className="bg-primary-100 p-2.5 rounded-lg text-primary-600">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">Documents</p>
              <p className="text-lg font-bold text-gray-900">
                {userData ? Object.keys(userData.documents || {}).length : 0} Uploaded
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Left Column Wrapper */}
        <div className="lg:col-span-1 flex flex-col">
        
        {/* Profile Overview */}
        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-3 font-display">My Profile Overview</h3>
          <div className="space-y-4">
            <div className="flex justify-between border-b border-gray-50 pb-3">
              <span className="text-sm text-gray-500">Name</span>
              <span className="text-sm font-medium text-gray-900">{userData ? userData.headOfFamily.name : 'Ramesh Kumar'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-3">
              <span className="text-sm text-gray-500">Mobile Number</span>
              <span className="text-sm font-medium text-gray-900">{userData ? userData.headOfFamily.phone : '9876543210'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-3">
              <span className="text-sm text-gray-500">Current Address</span>
              <span className="text-sm font-medium text-gray-900 text-right max-w-[150px] leading-tight">
                {userData ? `Ward ${userData.rentalDetails.ward}, ${userData.rentalDetails.pincode}` : '12-2-35/1, Pedda Gajuwaka, Ward 17'}
              </span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-3">
              <span className="text-sm text-gray-500">Occupation</span>
              <span className="text-sm font-medium text-gray-900">{userData ? userData.headOfFamily.occupation : 'Welder'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-3">
              <span className="text-sm text-gray-500">Landlord</span>
              <span className="text-sm font-medium text-gray-900">{userData ? userData.rentalDetails.landlordName : 'Sri Sai'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-3">
              <span className="text-sm text-gray-500">Member Since</span>
              <span className="text-sm font-medium text-gray-900">
                {userData && userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : '20 May 2025'}
              </span>
            </div>
            {userData?.documents?.rentalAgreement && (
              <button onClick={() => viewDoc(userData.documents.rentalAgreement)} className="w-full mt-2 border border-primary-200 text-primary-700 bg-primary-50 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-primary-100">
                <Eye className="w-4 h-4" /> View Current Rental Agreement
              </button>
            )}
          </div>
          <button className="w-full mt-4 btn-primary py-2 text-sm" onClick={() => setShowTransfer(true)}>Transfer House</button>
          <button className="w-full mt-2 btn-secondary py-2 text-sm text-primary-700" onClick={() => window.location.href='/dashboard/profile'}>View / Update Profile</button>
        </div>

        {/* Family Details Card */}
        <div className="card lg:col-span-1 p-6 mt-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-3 font-display">Family Details</h3>
          {userData?.members && userData.members.length > 0 ? (
            <div className="space-y-4">
              {userData.members.map((member, idx) => (
                <div key={idx} className="flex justify-between items-center border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{member.name}</p>
                    <p className="text-xs text-gray-500">{member.relation}</p>
                  </div>
                  <span className="text-sm text-gray-500">{member.age} yrs</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No additional family members registered.</p>
          )}
        </div>

        {/* Rental History Card */}
        {userData?.rentalHistory && userData.rentalHistory.length > 0 && (
          <div className="card lg:col-span-1 p-6 mt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-3 font-display">Rental History</h3>
            <div className="space-y-4">
              {userData.rentalHistory.map((history, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100 relative">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{history.rentalDetails.landlordName}</p>
                      <p className="text-xs text-gray-500">Ph: {history.rentalDetails.landlordPhone}</p>
                    </div>
                    <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                      Moved {new Date(history.transferredAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 mb-3">Ward {history.rentalDetails.ward}, {history.rentalDetails.pincode}</p>
                  
                  {history.documents?.rentalAgreement && (
                    <button onClick={() => viewDoc(history.documents.rentalAgreement)} className="text-xs font-medium text-primary-600 flex items-center gap-1 hover:underline">
                      <FileText className="w-3 h-3" /> View Agreement
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* End of Left Column Wrapper */}
        </div>

        {/* Upcoming Services & Announcements */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Upcoming Services */}
            <div className="card p-6">
              <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                <h3 className="text-lg font-bold text-gray-900 font-display">Upcoming Services</h3>
                <button className="text-xs text-primary-600 font-medium hover:underline">View All</button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-50 p-2 rounded-lg mt-0.5">
                    <HeartPulse className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900">Health Camp</p>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">Free Health Camp at Gajuwaka PHC</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 whitespace-nowrap mb-1">25 May 2025</p>
                    <button className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">View</button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-green-50 p-2 rounded-lg mt-0.5">
                    <BookOpen className="w-5 h-5 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900">School Admission Drive</p>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">Admission support for children</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 whitespace-nowrap mb-1">28 May 2025</p>
                    <button className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">View</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card p-6">
              <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                <h3 className="text-lg font-bold text-gray-900 font-display">Apply for Services</h3>
                {userData?.verificationStatus !== 'Verified' && (
                  <span className="text-xs bg-orange-100 text-orange-700 font-bold px-2 py-1 rounded flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Locked
                  </span>
                )}
              </div>
              
              {userData?.verificationStatus !== 'Verified' ? (
                <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-4 text-sm text-orange-800">
                  <p className="font-bold flex items-center gap-2 mb-1">
                    <AlertCircle className="w-4 h-4" /> Verification Required
                  </p>
                  <p>Your profile is currently <span className="font-bold">{userData?.verificationStatus || 'In Progress'}</span>. You must be Verified by GVMC to access and apply for benefits.</p>
                </div>
              ) : null}

              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${userData?.verificationStatus !== 'Verified' ? 'opacity-50 pointer-events-none' : ''}`}>
                <button onClick={() => setActiveModal('School Admission')} className="flex items-center justify-between p-3 rounded-xl border border-blue-100 bg-blue-50/50 hover:bg-blue-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                    <span className="text-sm font-medium text-gray-800">School Admission</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-300 group-hover:text-blue-500" />
                </button>
                <button onClick={() => setActiveModal('Health Services')} className="flex items-center justify-between p-3 rounded-xl border border-red-100 bg-red-50/50 hover:bg-red-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <HeartPulse className="w-5 h-5 text-red-500" />
                    <span className="text-sm font-medium text-gray-800">Health Services</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-red-300 group-hover:text-red-500" />
                </button>
                <button onClick={() => setActiveModal('Emergency Support')} className="flex items-center justify-between p-3 rounded-xl border border-green-100 bg-green-50/50 hover:bg-green-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-green-500" />
                    <span className="text-sm font-medium text-gray-800">Emergency Support</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-green-300 group-hover:text-green-500" />
                </button>
                <button onClick={() => setActiveModal('Govt Schemes')} className="flex items-center justify-between p-3 rounded-xl border border-orange-100 bg-orange-50/50 hover:bg-orange-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <Gift className="w-5 h-5 text-orange-500" />
                    <span className="text-sm font-medium text-gray-800">Govt Schemes</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-orange-300 group-hover:text-orange-500" />
                </button>
              </div>
            </div>
          </div>

          {/* Announcements */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-3 font-display flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Important Announcements
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800 leading-relaxed">
                    <span className="font-semibold">Health Camp scheduled</span> on 25 May 2025 at Gajuwaka PHC. Free checkups for all registered members.
                  </p>
                  <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800 leading-relaxed">
                    <span className="font-semibold">School admission drive</span> at Govt. Primary School, Parawada on 28 May 2025. Please bring your Aadhar card.
                  </p>
                  <p className="text-xs text-gray-400 mt-1">5 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 rounded-full bg-orange-500 mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800 leading-relaxed">
                    <span className="font-semibold">New welfare scheme launched</span> for construction workers. Click to check eligibility.
                  </p>
                  <p className="text-xs text-gray-400 mt-1">1 day ago</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 text-sm text-primary-600 font-medium hover:underline">View All Announcements &rarr;</button>
          </div>

        </div>
      </div>
      
      {/* Dynamic Modals */}
      {activeModal === 'School Admission' && (
        <Modal 
          title="Apply for School Admission"
          description="Register your child for nearby government school admissions. Our volunteers will contact you."
          onClose={() => setActiveModal(null)}
          onApply={() => handleApply('School Admission')}
        />
      )}
      {activeModal === 'Health Services' && (
        <Modal 
          title="Register for Health Camp"
          description="Book a slot for upcoming free health checkups and vaccination drives in your ward."
          onClose={() => setActiveModal(null)}
          onApply={() => handleApply('Health Services')}
        />
      )}
      {activeModal === 'Emergency Support' && (
        <Modal 
          title="Request Emergency Support"
          description="Request immediate assistance for medical, financial, or workplace emergencies."
          onClose={() => setActiveModal(null)}
          onApply={() => handleApply('Emergency Support')}
        />
      )}
      {activeModal === 'Govt Schemes' && (
        <Modal 
          title="Apply for Govt Schemes"
          description="Apply for ration cards, housing support, and other welfare entitlements."
          onClose={() => setActiveModal(null)}
          onApply={() => handleApply('Government Scheme')}
        />
      )}

      {showTransfer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 shadow-premium border border-gray-100 my-8">
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-display">Transfer House</h3>
            <p className="text-gray-500 mb-6 text-sm">Enter the details of your new rental property.</p>
            
            <form onSubmit={handleTransferSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-xs font-medium text-gray-700">New House No</label>
                  <input type="text" required value={transferData.houseNo} onChange={e => setTransferData({...transferData, houseNo: e.target.value})} className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-700">Ward</label>
                  <input type="text" required value={transferData.ward} onChange={e => setTransferData({...transferData, ward: e.target.value.replace(/\D/g,'')})} className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-700">Pincode</label>
                  <input type="text" required maxLength={6} value={transferData.pincode} onChange={e => setTransferData({...transferData, pincode: e.target.value.replace(/\D/g,'')})} className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-700">New Landlord Name</label>
                  <input type="text" required value={transferData.landlordName} onChange={e => setTransferData({...transferData, landlordName: e.target.value})} className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-700">Landlord Phone</label>
                  <input type="tel" required maxLength={10} value={transferData.landlordPhone} onChange={e => setTransferData({...transferData, landlordPhone: e.target.value.replace(/\D/g,'')})} className="w-full border-gray-300 rounded-lg p-2 bg-gray-50 border focus:bg-white focus:ring-2 outline-none text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-700">New Rental Agreement</label>
                  <div className="border border-gray-200 rounded-xl p-3 flex flex-col items-center justify-center text-center gap-1 relative overflow-hidden bg-gray-50">
                    <input type="file" required accept=".jpg,.jpeg,.png,.pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={e => setTransferData({...transferData, rentalAgreement: e.target.files[0]})} />
                    <Upload className="w-5 h-5 text-gray-400" />
                    <p className="text-[10px] text-gray-600 truncate max-w-[120px]">{transferData.rentalAgreement ? transferData.rentalAgreement.name : 'Upload PDF/JPG'}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-700">New House Photo</label>
                  <div className="border border-gray-200 rounded-xl p-3 flex flex-col items-center justify-center text-center gap-1 relative overflow-hidden bg-gray-50">
                    <input type="file" required accept=".jpg,.jpeg,.png" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={e => setTransferData({...transferData, photo: e.target.files[0]})} />
                    <Upload className="w-5 h-5 text-gray-400" />
                    <p className="text-[10px] text-gray-600 truncate max-w-[120px]">{transferData.photo ? transferData.photo.name : 'Upload JPG/PNG'}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-4">
                <button type="button" onClick={() => setShowTransfer(false)} className="flex-1 btn-secondary py-2 text-gray-700">Cancel</button>
                <button type="submit" className="flex-1 btn-primary py-2 shadow-primary-500/30">Submit Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MigrantDashboard;
