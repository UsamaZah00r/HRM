import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { 
  FaBuilding, FaUsers, FaClipboardList, FaChartLine, 
  FaCheck, FaTimes, FaEye, FaClock 
} from 'react-icons/fa';
import { getPlatformStats, getClientRequests, getClients } from '../data/mockData';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [recentRequests, setRecentRequests] = useState([]);
  const [recentClients, setRecentClients] = useState([]);

  useEffect(() => {
    // Load dashboard data
    setStats(getPlatformStats());
    setRecentRequests(getClientRequests().slice(0, 5));
    setRecentClients(getClients().slice(0, 5));
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return FaClock;
      case 'approved': return FaCheck;
      case 'rejected': return FaTimes;
      default: return FaEye;
    }
  };

  const statCards = [
    {
      title: 'Total Clients',
      value: stats.total_clients || 0,
      icon: FaBuilding,
      color: 'from-blue-500 to-blue-600',
      change: '+2 this month'
    },
    {
      title: 'Pending Requests',
      value: stats.pending_requests || 0,
      icon: FaClock,
      color: 'from-yellow-500 to-yellow-600',
      change: '1 awaiting review'
    },
    {
      title: 'Active Jobs',
      value: stats.active_jobs || 0,
      icon: FaClipboardList,
      color: 'from-green-500 to-green-600',
      change: '+3 this month'
    },
    {
      title: 'Platform Users',
      value: stats.total_candidates || 0,
      icon: FaUsers,
      color: 'from-purple-500 to-purple-600',
      change: '+2 this month'
    }
  ];

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">{card.title}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{card.value}</p>
                    <p className="text-sm text-slate-500 mt-1">{card.change}</p>
                  </div>
                  <div className={`w-12 h-12 gradient-primary rounded-lg flex items-center justify-center`}>
                    <Icon className="text-white text-xl" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Client Requests */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Recent Client Requests</h3>
              <p className="text-sm text-slate-600 mt-1">Companies requesting HRM access</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentRequests.map((request) => {
                  const StatusIcon = getStatusIcon(request.status);
                  return (
                    <div key={request.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
                          {request.company_name[0]}
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900">{request.company_name}</h4>
                          <p className="text-sm text-slate-600">{request.business_type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          <StatusIcon className="text-xs" />
                          {request.status}
                        </span>
                        <button 
                          onClick={() => navigate('/admin/requests')}
                          className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button 
                  onClick={() => navigate('/admin/requests')}
                  className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                >
                  View all requests →
                </button>
              </div>
            </div>
          </div>

          {/* Active Clients */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Active Clients</h3>
              <p className="text-sm text-slate-600 mt-1">Companies using the platform</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentClients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
                        {client.company_name[0]}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{client.company_name}</h4>
                        <p className="text-sm text-slate-600">{client.business_type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        client.is_active ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                      }`}>
                        {client.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <button 
                        onClick={() => navigate('/admin/clients')}
                        className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button 
                  onClick={() => navigate('/admin/clients')}
                  className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                >
                  View all clients →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => navigate('/admin/requests')}
              className="flex items-center gap-3 p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              <FaUsers className="text-indigo-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Review Requests</div>
                <div className="text-sm text-slate-600">Approve or reject client requests</div>
              </div>
            </button>
            <button 
              onClick={() => navigate('/admin/clients')}
              className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <FaBuilding className="text-green-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Manage Clients</div>
                <div className="text-sm text-slate-600">View and manage active clients</div>
              </div>
            </button>
            <button 
              onClick={() => navigate('/admin/analytics')}
              className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <FaChartLine className="text-purple-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">View Analytics</div>
                <div className="text-sm text-slate-600">Platform performance metrics</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;