import { Phone, Mail, MapPin, ExternalLink } from 'lucide-react';

const HelpSupport = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 font-display mb-2">Help & Support</h1>
        <p className="text-gray-600">Get assistance with your registrations and benefits.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Contact Information Card */}
        <div className="card p-8 bg-white border-primary-100 shadow-sm relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-40 h-40 bg-primary-50 rounded-full opacity-50"></div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-6 font-display relative z-10">GVMC Contact Support</h2>
          
          <div className="space-y-6 relative z-10">
            {/* Helpline */}
            <div className="flex items-start gap-4">
              <div className="bg-primary-100 p-3 rounded-xl text-primary-600 mt-1">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Helpline Number (Toll Free)</p>
                <p className="text-lg font-bold text-gray-900">1800 425 00009</p>
                <p className="text-md font-semibold text-gray-800 mt-1">0891-2869106</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="bg-orange-100 p-3 rounded-xl text-orange-600 mt-1">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Email Support</p>
                <a href="mailto:helpdesk@gvmc.gov.in" className="text-lg font-bold text-gray-900 hover:text-primary-600 transition-colors">
                  helpdesk@gvmc.gov.in
                </a>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-4">
              <div className="bg-green-100 p-3 rounded-xl text-green-600 mt-1">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Gajuwaka Zonal Office Address</p>
                <p className="text-md font-medium text-gray-900 leading-relaxed max-w-xs">
                  Greater Visakhapatnam Municipal Corporation (GVMC),<br />
                  Zonal Office - Gajuwaka,<br />
                  Old Gajuwaka, Visakhapatnam,<br />
                  Andhra Pradesh 530026
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 mb-4 font-display">Frequently Asked Questions</h2>
          
          <div className="card p-5 bg-white border border-gray-100 hover:border-primary-100 transition-colors group cursor-pointer">
            <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">How do I verify my documents?</h3>
            <p className="text-sm text-gray-600 mt-2">Please visit the Gajuwaka Zonal Office with your original Aadhar card and Rental Agreement for physical verification.</p>
          </div>
          
          <div className="card p-5 bg-white border border-gray-100 hover:border-primary-100 transition-colors group cursor-pointer">
            <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">When is the next health camp?</h3>
            <p className="text-sm text-gray-600 mt-2">Health camps are updated on your dashboard. You will also receive an SMS notification 2 days before a camp is scheduled in your ward.</p>
          </div>
          
          <div className="card p-5 bg-white border border-gray-100 hover:border-primary-100 transition-colors group cursor-pointer">
            <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">Can I add more family members?</h3>
            <p className="text-sm text-gray-600 mt-2">Yes, you can register new family members from the 'My Family' tab in your dashboard.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;
