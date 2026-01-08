import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaUsers, FaBuilding, FaBriefcase, FaClipboardList, FaChartLine, 
  FaArrowUp, FaArrowDown, FaEye, FaDownload
} from 'react-icons/fa';
import { getPlatformStats, getClients, getJobs, getCandidates, mockData } from '../data/mockData';

const AdminAnalytics = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [stats, setStats] = useState({});
  const [timeRange, setTimeRange] = useState('30');
  const [loading, setLoading] = useState(true);

  const handleExportReport = () => {
    try {
      const reportData = {
        'Total Clients': stats.total_clients,
        'Active Jobs': stats.active_jobs,
        'Total Candidates': stats.total_candidates,
        'Applications': stats.total_applications,
        'Verified Clients': stats.verified_clients,
        'Pending Requests': stats.pending_requests,
        'Active Candidates': stats.active_candidates,
        'Jobs This Month': stats.jobs_posted_this_month,
        'Client Growth': `${stats.client_growth}%`,
        'Job Growth': `${stats.job_growth}%`,
        'Candidate Growth': `${stats.candidate_growth}%`,
        'Application Growth': `${stats.application_growth}%`
      };
      
      const csvContent = [
        'Metric,Value',
        ...Object.entries(reportData).map(([key, value]) => `"${key}","${value}"`)
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      success('Analytics report exported successfully!');
    } catch (err) {
      error('Failed to export analytics report');
    }
  };

  useEffect(() => {
    setTimeout(() => {
      const platformStats = getPlatformStats();
      const clients = getClients();
      const jobs = getJobs();
      const candidates = getCandidates();
      
      const activeJobs = jobs.filter(job => job.status === 'active').length;
      const totalApplications = mockData.job_applications.length;
      const verifiedClients = clients.filter(client => client.is_verified).length;
      const activeCandidates = candidates.filter(candidate => candidate.is_active).length;
      
      setStats({
        ...platformStats,
        active_jobs: activeJobs,
        total_applications: totalApplications,
        verified_clients: verifiedClients,
        active_candidates: activeCandidates,
        client_growth: 15.2,
        job_growth: 23.8,
        candidate_growth: 18.5,
        application_growth: 31.2
      });
      setLoading(false);
    }, 1000);
  }, [timeRange]);

  const StatCard = ({ title, value, icon: Icon, growth, color = 'indigo' }) => {
    const isPositive = growth >= 0;
    const colorClasses = {
      indigo: 'bg-indigo-100 text-indigo-600',
      green: 'bg-green-100 text-green-600',
      blue: 'bg-blue-100 text-blue-600',
      purple: 'bg-purple-100 text-purple-600',
      orange: 'bg-orange-100 text-orange-600',
      red: 'bg-red-100 text-red-600'
    };

    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center`}>
            <Icon className="text-xl" />
          </div>
          {growth !== undefined && (
            <div className={`flex items-center gap-1 text-sm font-medium ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {isPositive ? <FaArrowUp /> : <FaArrowDown />}
              {Math.abs(growth)}%
            </div>
          )}
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">{value.toLocaleString()}</p>
          <p className="text-sm text-slate-600">{title}</p>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Analytics">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Platform Analytics</h2>
            <p className="text-slate-600">Monitor platform performance and growth metrics</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
            <button 
              onClick={handleExportReport}
              className="flex items-center gap-2 px-4 py-2 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              <FaDownload />
              Export Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Clients"
            value={stats.total_clients}
            icon={FaBuilding}
            growth={stats.client_growth}
            color="indigo"
          />
          <StatCard
            title="Active Jobs"
            value={stats.active_jobs}
            icon={FaBriefcase}
            growth={stats.job_growth}
            color="green"
          />
          <StatCard
            title="Total Candidates"
            value={stats.total_candidates}
            icon={FaUsers}
            growth={stats.candidate_growth}
            color="blue"
          />
          <StatCard
            title="Applications"
            value={stats.total_applications}
            icon={FaClipboardList}
            growth={stats.application_growth}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Verified Clients"
            value={stats.verified_clients}
            icon={FaBuilding}
            color="green"
          />
          <StatCard
            title="Pending Requests"
            value={stats.pending_requests}
            icon={FaClipboardList}
            color="orange"
          />
          <StatCard
            title="Active Candidates"
            value={stats.active_candidates}
            icon={FaUsers}
            color="blue"
          />
          <StatCard
            title="Jobs This Month"
            value={stats.jobs_posted_this_month}
            icon={FaBriefcase}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900">Growth Overview</h3>
              <FaChartLine className="text-slate-400" />
            </div>
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <FaChartLine className="text-4xl text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">Chart visualization would go here</p>
                <p className="text-sm text-slate-400">Integration with charting library needed</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900">User Activity</h3>
              <FaUsers className="text-slate-400" />
            </div>
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
              <div className="text-center">
                <FaUsers className="text-4xl text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">Activity chart would go here</p>
                <p className="text-sm text-slate-400">Shows daily/weekly user engagement</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900">Recent Platform Activity</h3>
            <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
              View All
            </button>
          </div>
          
          <div className="space-y-4">
            {[
              {
                type: 'client_request',
                message: 'New client request from TechCorp Solutions',
                time: '2 hours ago',
                icon: FaBuilding,
                color: 'text-blue-600 bg-blue-100'
              },
              {
                type: 'job_posted',
                message: 'Global Marketing Inc posted a new job: Senior Marketing Manager',
                time: '4 hours ago',
                icon: FaBriefcase,
                color: 'text-green-600 bg-green-100'
              },
              {
                type: 'candidate_registered',
                message: 'New candidate registered: Jane Smith',
                time: '6 hours ago',
                icon: FaUsers,
                color: 'text-purple-600 bg-purple-100'
              },
              {
                type: 'application_submitted',
                message: 'John Doe applied for Full Stack Developer position',
                time: '8 hours ago',
                icon: FaClipboardList,
                color: 'text-orange-600 bg-orange-100'
              },
              {
                type: 'client_verified',
                message: 'InnovateTech Ltd has been verified',
                time: '1 day ago',
                icon: FaBuilding,
                color: 'text-green-600 bg-green-100'
              }
            ].map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div key={index} className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-lg transition-colors">
                  <div className={`w-10 h-10 ${activity.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <Icon className="text-sm" />
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 font-medium">{activity.message}</p>
                    <p className="text-sm text-slate-500">{activity.time}</p>
                  </div>
                  <button className="text-slate-400 hover:text-slate-600">
                    <FaEye />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Application Success Rate</h3>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">68%</div>
              <p className="text-sm text-slate-600">Applications leading to interviews</p>
              <div className="mt-4 bg-slate-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '68%' }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Average Time to Fill</h3>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">12</div>
              <p className="text-sm text-slate-600">Days average to fill positions</p>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
                <FaArrowDown className="text-green-500" />
                <span>2 days faster than last month</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Client Satisfaction</h3>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">4.8</div>
              <p className="text-sm text-slate-600">Average client rating</p>
              <div className="mt-4 flex justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className={`text-lg ${star <= 5 ? 'text-yellow-400' : 'text-slate-300'}`}>
                    ★
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAnalytics;