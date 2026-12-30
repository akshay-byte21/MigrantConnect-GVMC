import { useState, useEffect } from 'react';
import { FileText, Calendar, User, Clock, CheckCircle2 } from 'lucide-react';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (data) {
      const user = JSON.parse(data);
      if (user.eventRegistrations) {
        setRegistrations(user.eventRegistrations.reverse()); // Show newest first
      }
    }
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">My Registrations</h1>
          <p className="text-gray-500 mt-1">History of all your service applications and event enrollments.</p>
        </div>
      </div>

      {registrations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">No Registrations Yet</h3>
          <p className="text-gray-500">You haven't applied for any services, health camps, or education programs.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map((reg, idx) => (
            <div key={idx} className="card p-5 bg-white border border-gray-200 hover:border-primary-300 transition-colors flex flex-col sm:flex-row gap-4 sm:items-center">
              <div className="flex-1 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-md uppercase tracking-wider mb-2 inline-block">
                      {reg.type}
                    </span>
                    <h3 className="font-bold text-lg text-gray-900">{reg.title}</h3>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-gray-400" />
                    <span>Beneficiary: <span className="font-medium text-gray-900">{reg.beneficiary}</span></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>Applied on: {new Date(reg.dateApplied).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-gray-100 pt-4 sm:pt-0 sm:pl-6 min-w-[120px]">
                {reg.status === 'Approved' || reg.status === 'Confirmed' ? (
                  <div className="flex items-center gap-1.5 text-green-600 font-medium">
                    <CheckCircle2 className="w-5 h-5" />
                    {reg.status}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-orange-500 font-medium">
                    <Clock className="w-5 h-5" />
                    {reg.status}
                  </div>
                )}
                {reg.referenceId && (
                  <p className="text-xs text-gray-400 mt-1 font-mono">Ref: {reg.referenceId}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
