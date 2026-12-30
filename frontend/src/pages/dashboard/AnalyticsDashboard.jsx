import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  Legend, PieChart as RePieChart, Pie, Cell
} from 'recharts';
import { apiUrl } from '../../config/api';

const AnalyticsDashboard = () => {
  const [stats, setStats] = useState({ 
    households: 0, wards: 0, individuals: 0, children: 0, healthCamps: 0, schools: 0, 
    wardDistribution: [], registrationTrends: [] 
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(apiUrl('/api/families/stats'));
        if (response.data.status === 'success') {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch stats", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Deep Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">Detailed statistical view of registrations and services</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 font-display">Ward Distribution Details</h3>
          <div className="h-80 w-full flex items-center justify-center">
            {stats.wardDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.wardDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <RechartsTooltip cursor={{fill: '#f8fafc'}} />
                  <Legend />
                  <Bar dataKey="value" name="Families" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-gray-400">No data available</div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 font-display">Service Applications</h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={[
                    { name: 'Health Camps', value: stats.healthCamps },
                    { name: 'School Admissions', value: stats.schools }
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                  dataKey="value"
                >
                  <Cell fill="#14b8a6" />
                  <Cell fill="#f59e0b" />
                </Pie>
                <RechartsTooltip />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
