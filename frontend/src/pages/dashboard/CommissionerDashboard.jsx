import { useState, useEffect } from 'react';
import { 
  Building2, Users, Activity, GraduationCap, MapPin, 
  TrendingUp, BarChart2, PieChart, ShieldCheck 
} from 'lucide-react';
import axios from 'axios';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart as RePieChart, Pie, Cell
} from 'recharts';
import HeatMap from '../../components/HeatMap';
import { apiUrl } from '../../config/api';

// Removed static data
const COLORS = ['#8b5cf6', '#14b8a6', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#84cc16'];

const CommissionerDashboard = () => {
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
          <h1 className="text-2xl font-bold text-gray-900 font-display flex items-center gap-2">
            City Overview Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">High-level analytics for Greater Visakhapatnam</p>
        </div>
        <div className="flex gap-2">
          <select className="border border-gray-200 rounded-lg p-2 text-sm bg-white">
            <option>All Wards</option>
            <option>Gajuwaka Zone</option>
            <option>Madhurawada Zone</option>
          </select>
          <button className="btn-secondary py-2 text-sm flex items-center gap-2">
            <BarChart2 className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 bg-white border-l-4 border-l-primary-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">Total Registered Families</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.households}</h3>
            </div>
            <div className="bg-primary-50 p-2 rounded-lg text-primary-600">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-green-600 font-medium">
            <TrendingUp className="w-4 h-4" /> <span>+12.5%</span> <span className="text-gray-400 font-normal">from last month</span>
          </div>
        </div>

        <div className="card p-5 bg-white border-l-4 border-l-green-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">Health Camp Registrations</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.healthCamps}</h3>
            </div>
            <div className="bg-green-50 p-2 rounded-lg text-green-600">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-sm text-green-600 font-medium">
            <TrendingUp className="w-4 h-4" /> <span>+5.2%</span> <span className="text-gray-400 font-normal">from last month</span>
          </div>
        </div>

        <div className="card p-5 bg-white border-l-4 border-l-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">School Enrollments</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.schools}</h3>
            </div>
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-400">
            Out of {stats.children} eligible children
          </div>
        </div>

        <div className="card p-5 bg-white border-l-4 border-l-orange-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">Wards Covered</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.wards}</h3>
            </div>
            <div className="bg-orange-50 p-2 rounded-lg text-orange-600">
              <MapPin className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-400">
            Total coverage across city
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 font-display">Registration Trends (2025-26)</h3>
          <div className="h-72 w-full">
            {stats.registrationTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.registrationTrends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRegistered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorVerified" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <RechartsTooltip />
                <Legend />
                <Area type="monotone" dataKey="registered" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorRegistered)" />
                <Area type="monotone" dataKey="verified" stroke="#14b8a6" fillOpacity={1} fill="url(#colorVerified)" />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 font-display">Ward Distribution</h3>
          <div className="h-72 w-full flex items-center justify-center">
            {stats.wardDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={stats.wardDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                    {stats.wardDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-gray-400">No data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Map View */}
      <div className="card p-6 h-[500px]">
        <h3 className="text-lg font-bold text-gray-900 mb-4 font-display">Ward Heatmap</h3>
        <div className="h-full w-full rounded-xl overflow-hidden relative pb-10">
          <HeatMap />
        </div>
      </div>

    </div>
  );
};

export default CommissionerDashboard;
