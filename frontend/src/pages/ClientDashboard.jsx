import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { 
  FaClipboardList, FaUsers, FaEye, FaUserTie, 
  FaPlus, FaEdit, FaTrash, FaClock 
} from 'react-icons/fa';
import { getJobsByClient, getApplicationsByJob, getClientUsers } from '../data/mockData';

const ClientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [clientUsers, setClientUsers] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    if (user?.id) {
      // Load client-specific data
      const clientJobs = getJobsByClient(user.id);
      setJobs(clientJobs);

      // Get all applications for this client's jobs
      const allApplications = clientJobs.flatMap(job => 
        getApplicationsByJob(job.id).map(app => ({ ...app, job_title: job.title }))
      );
      setApplications(allApplications);

      // Get client users
      const users = getClientUsers(user.id);
      setClientUsers(users);

      // Calculate stats
      setStats({
        total_jobs: clientJobs.length,
        active_jobs: clientJobs.filter(job => job.status === 'active').length,
        total_applications: allApplications.length,
        total_users: users.length
      });
    }
  }, [user]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'draft': return 'text-yellow-600 bg-yellow-100';
      case 'closed': return 'text-red-600 bg-red-100';
      case 'applied': return 'text-blue-600 bg-blue-100';
      case 'shortlisted': return 'text-purple-600 bg-purple-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const statCards = [
    {
      title: 'Posted Jobs',
      value: stats.total_jobs || 0,
      icon: FaClipboardList,
      color: 'from-blue-500 to-blue-600',
      change: `${stats.active_jobs || 0} active`
    },
    {
      title: 'Total Applications',
      value: stats.total_applications || 0,
      icon: FaUsers,
      color: 'from-green-500 to-green-600',
      change: 'Across all jobs'
    },
    {
      title: 'Team Members',
      value: stats.total_users || 0,
      icon: FaUserTie,
      color: 'from-purple-500 to-purple-600',
      change: 'HR staff'
    },
    {
      title: 'Active Vacancies',
      value: stats.active_jobs || 0,
      icon: FaClock,
      color: 'from-yellow-500 to-yellow-600',
      change: 'Currently hiring'
    }
  ];

  return (
    <DashboardLayout title="Company Dashboard">
      <div className="space-y-6">
        {/* Welcome Message */}
        <div className="gradient-primary rounded-xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">Welcome back, {user?.company_name}!</h2>
          <p className="opacity-90">Manage your job postings and review applications from your dashboard.</p>
        </div>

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
          {/* Recent Jobs */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Recent Job Postings</h3>
                  <p className="text-sm text-slate-600 mt-1">Your latest job vacancies</p>
                </div>
                <button 
                  onClick={() => navigate('/client/jobs')}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <FaPlus className="text-sm" />
                  Post Job
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {jobs.slice(0, 5).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <h4 className="font-semibold text-slate-900">{job.title}</h4>
                      <p className="text-sm text-slate-600">{job.job_type} • ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}</p>
                      <p className="text-xs text-slate-500 mt-1">Posted {new Date(job.posted_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                        {job.status}
                      </span>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => navigate(`/client/jobs/${job.id}`)}
                          className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          <FaEye className="text-sm" />
                        </button>
                        <button 
                          onClick={() => navigate('/client/jobs')}
                          className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          <FaEdit className="text-sm" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button 
                  onClick={() => navigate('/client/jobs')}
                  className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                >
                  View all jobs →
                </button>
              </div>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Recent Applications</h3>
              <p className="text-sm text-slate-600 mt-1">Latest candidate applications</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {applications.slice(0, 5).map((application) => (
                  <div key={application.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
                        C
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">Candidate #{application.candidate_id}</h4>
                        <p className="text-sm text-slate-600">{application.job_title}</p>
                        <p className="text-xs text-slate-500 mt-1">Applied {new Date(application.applied_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                        {application.status}
                      </span>
                      <button 
                        onClick={() => navigate('/client/applications')}
                        className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button 
                  onClick={() => navigate('/client/applications')}
                  className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                >
                  View all applications →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Team Members */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Team Members</h3>
                <p className="text-sm text-slate-600 mt-1">HR staff with access to your company portal</p>
              </div>
              <button 
                onClick={() => navigate('/client/team')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <FaPlus className="text-sm" />
                Add Member
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clientUsers.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
                      {member.name[0]}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">{member.name}</h4>
                      <p className="text-sm text-slate-600">{member.role_id === 1 ? 'HR Manager' : 'HR Assistant'}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => navigate('/client/team')}
                      className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                      <FaEdit className="text-sm" />
                    </button>
                    <button 
                      onClick={() => navigate('/client/team')}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <FaTrash className="text-sm" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => navigate('/client/jobs')}
              className="flex items-center gap-3 p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              <FaPlus className="text-indigo-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Post New Job</div>
                <div className="text-sm text-slate-600">Create a new job posting</div>
              </div>
            </button>
            <button 
              onClick={() => navigate('/client/applications')}
              className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <FaUsers className="text-green-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Review Applications</div>
                <div className="text-sm text-slate-600">Check new candidate applications</div>
              </div>
            </button>
            <button 
              onClick={() => navigate('/client/team')}
              className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <FaUserTie className="text-purple-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Manage Team</div>
                <div className="text-sm text-slate-600">Add or manage HR staff</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientDashboard;