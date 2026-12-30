import { useState, useEffect, useRef } from 'react';
import { Building2, Plus, FileText, MapPin, Upload } from 'lucide-react';
import axios from 'axios';
import { apiUrl, fileUrl } from '../../config/api';

const MyProperties = () => {
  const [properties, setProperties] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    propName: '',
    propType: 'Apartment',
    propAddress: ''
  });
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const fetchProperties = async () => {
    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      // We need to fetch all landlords and find the current one to get updated properties list
      const res = await axios.get(apiUrl('/api/landlord/all'));
      const landlord = res.data.data.find(l => l.headOfFamily.phone === currentUser.headOfFamily.phone);
      if (landlord && landlord.propertiesList) {
        setProperties(landlord.propertiesList);
      }
    } catch (err) {
      console.error("Failed to fetch properties", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please upload a property document.");
      return;
    }

    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      const data = new FormData();
      data.append('landlordPhone', currentUser.headOfFamily.phone);
      data.append('propName', formData.propName);
      data.append('propType', formData.propType);
      data.append('propAddress', formData.propAddress);
      data.append('propertyDocument', file);

      await axios.post(apiUrl('/api/landlord/properties'), data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert('Property submitted for verification.');
      setIsEditing(false);
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add property');
    }
  };

  const handleAddNew = () => {
    setFormData({ propName: '', propType: 'Apartment', propAddress: '' });
    setFile(null);
    setIsEditing(true);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
            My Properties
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage your rental properties and units</p>
        </div>
        <button onClick={handleAddNew} className="btn-primary shadow-primary-500/30 flex items-center gap-2 text-sm py-2.5">
          <Plus className="w-4 h-4" /> Add Property
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 text-center py-8">Loading your properties...</p>
      ) : properties.length === 0 ? (
        <div className="text-center bg-white p-12 rounded-xl border border-gray-100 shadow-sm">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">No Properties Yet</h3>
          <p className="text-gray-500 mb-6">Add your first property to start renting it out.</p>
          <button onClick={handleAddNew} className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Property
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map(prop => (
            <div key={prop.id} className="card bg-white p-6 relative group overflow-hidden border border-gray-100 hover:border-primary-200 transition-colors">
              <div className="absolute top-4 right-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  prop.verificationStatus === 'Accept' ? 'bg-green-100 text-green-700' 
                  : prop.verificationStatus === 'Reject' ? 'bg-red-100 text-red-700'
                  : 'bg-orange-100 text-orange-700'
                }`}>
                  {prop.verificationStatus}
                </span>
              </div>
              
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center text-primary-600 mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 font-display mb-1">{prop.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{prop.type}</p>
              
              <div className="space-y-3 pt-4 border-t border-gray-50">
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mt-0.5 text-gray-400" />
                  <span className="line-clamp-2">{prop.address}</span>
                </div>
                
                {prop.documentUrl && (
                  <a 
                    href={fileUrl(prop.documentUrl)} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 hover:underline pt-2"
                  >
                    <FileText className="w-4 h-4" /> View Submitted Document
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isEditing && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-premium border border-gray-100 animate-slide-up my-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6 font-display">
              Add New Property
            </h3>
            <p className="text-sm text-gray-500 mb-4 pb-4 border-b border-gray-100">
              New properties must be verified by an admin before they become fully active.
            </p>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Property Name</label>
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" 
                  value={formData.propName} 
                  onChange={e => setFormData({...formData, propName: e.target.value})} 
                  required 
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Property Type</label>
                <select 
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" 
                  value={formData.propType} 
                  onChange={e => setFormData({...formData, propType: e.target.value})} 
                  required
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Independent House">Independent House</option>
                  <option value="Villa">Villa</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Address</label>
                <textarea 
                  className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary-500" 
                  rows="3" 
                  value={formData.propAddress} 
                  onChange={e => setFormData({...formData, propAddress: e.target.value})} 
                  required
                ></textarea>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Upload Document (PDF/Image)</label>
                <div 
                  onClick={() => fileInputRef.current.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
                >
                  <Upload className="w-6 h-6 text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-gray-700">{file ? file.name : 'Click to select a file'}</span>
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef}
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setIsEditing(false)} className="flex-1 btn-secondary py-2 text-gray-700">Cancel</button>
                <button type="submit" className="flex-1 btn-primary py-2 shadow-primary-500/30">Submit for Verification</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProperties;
