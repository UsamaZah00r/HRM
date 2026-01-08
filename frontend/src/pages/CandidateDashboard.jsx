import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaUser, FaClipboardList, FaEye, FaClock, 
  FaCheck, FaTimes, FaEdit, FaChartLine 
} from 'react-icons/fa';
import { 
  getApplicationsByCandidate, 
  getJobs, 
  getCandidatePersonalInfo,
  getCandidateFamilyInfo,
  getCandidateBankInfo,
  getCandidateVehicleInfo,
  getCandidateEducation,
  getCandidateExperiences,
  getCandidateProjects,
  mockData
} from '../data/mockData';

const CandidateDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { success, error } = useNotification();
  const [applications, setApplications] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    if (user?.id) {
      // Load candidate-specific data
      const candidateApplications = getApplicationsByCandidate(user.id);
      setApplications(candidateApplications);

      // Get recent jobs (for browsing)
      const allJobs = getJobs();
      setRecentJobs(allJobs.slice(0, 5));

      // Calculate stats
      const personalInfo = getCandidatePersonalInfo(user.id);
      const familyInfo = getCandidateFamilyInfo(user.id);
      const bankInfo = getCandidateBankInfo(user.id);
      const vehicleInfo = getCandidateVehicleInfo(user.id);
      const education = getCandidateEducation(user.id);
      const experience = getCandidateExperiences(user.id);
      const projects = getCandidateProjects(user.id);

      // Calculate profile completion
      let completedSections = 0;
      const totalSections = 7;
      
      if (user.first_name && user.last_name && user.email && user.phone) completedSections++;
      if (personalInfo) completedSections++;
      if (familyInfo) completedSections++;
      if (bankInfo) completedSections++;
      if (vehicleInfo) completedSections++;
      if (education.length > 0) completedSections++;
      if (experience.length > 0) completedSections++;

      setStats({
        total_applications: candidateApplications.length,
        shortlisted: candidateApplications.filter(app => app.status === 'shortlisted').length,
        pending: candidateApplications.filter(app => app.status === 'applied').length,
        profile_completion: Math.round((completedSections / totalSections) * 100)
      });
    }
  }, [user]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied': return 'text-blue-600 bg-blue-100';
      case 'shortlisted': return 'text-purple-600 bg-purple-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'hired': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'applied': return FaClock;
      case 'shortlisted': return FaCheck;
      case 'rejected': return FaTimes;
      case 'hired': return FaCheck;
      default: return FaEye;
    }
  };

  const handleApplyToJob = async (jobId) => {
    try {
      // Check if already applied
      const existingApplication = applications.find(app => app.job_id === jobId);
      if (existingApplication) {
        error('You have already applied to this job');
        return;
      }

      // Create new application
      const newApplication = {
        id: Date.now(),
        job_id: jobId,
        candidate_id: user.id,
        status: 'applied',
        applied_at: new Date().toISOString(),
        cover_letter: '',
        resume_url: ''
      };

      // Add to applications list
      setApplications(prev => [...prev, newApplication]);
      
      // Update stats
      setStats(prev => ({
        ...prev,
        total_applications: (prev.total_applications || 0) + 1,
        pending: (prev.pending || 0) + 1
      }));

      success('Application submitted successfully!');
    } catch (err) {
      error('Failed to submit application. Please try again.');
    }
  };

  const handleViewApplication = (applicationId) => {
    navigate('/candidate/applications');
  };

  const handleViewJob = (jobId) => {
    navigate(`/candidate/jobs/${jobId}`);
  };

  const handleNavigateToProfile = () => {
    navigate('/candidate/profile');
  };

  const handleNavigateToJobs = () => {
    navigate('/candidate/jobs');
  };

  const handleNavigateToApplications = () => {
    navigate('/candidate/applications');
  };

  const statCards = [
    {
      title: 'Applications Sent',
      value: stats.total_applications || 0,
      icon: FaClipboardList,
      color: 'from-blue-500 to-blue-600',
      change: `${stats.pending || 0} pending`
    },
    {
      title: 'Shortlisted',
      value: stats.shortlisted || 0,
      icon: FaCheck,
      color: 'from-green-500 to-green-600',
      change: 'Great progress!'
    },
    {
      title: 'Profile Completion',
      value: `${stats.profile_completion || 0}%`,
      icon: FaUser,
      color: 'from-purple-500 to-purple-600',
      change: user?.profile_completed ? 'Complete' : 'Needs update'
    },
    {
      title: 'Available Jobs',
      value: recentJobs.length,
      icon: FaEye,
      color: 'from-yellow-500 to-yellow-600',
      change: 'Browse now'
    }
  ];

  const profileSections = [
    { name: 'Personal Info', completed: !!(user?.first_name && user?.last_name && user?.email && user?.phone), progress: (user?.first_name && user?.last_name && user?.email && user?.phone) ? 100 : 50 },
    { name: 'Family Info', completed: !!getCandidateFamilyInfo(user?.id), progress: getCandidateFamilyInfo(user?.id) ? 100 : 0 },
    { name: 'Education', completed: getCandidateEducation(user?.id).length > 0, progress: getCandidateEducation(user?.id).length > 0 ? 100 : 0 },
    { name: 'Experience', completed: getCandidateExperiences(user?.id).length > 0, progress: getCandidateExperiences(user?.id).length > 0 ? 100 : 0 },
    { name: 'Bank Details', completed: !!getCandidateBankInfo(user?.id), progress: getCandidateBankInfo(user?.id) ? 100 : 0 },
    { name: 'Vehicle Info', completed: !!getCandidateVehicleInfo(user?.id), progress: getCandidateVehicleInfo(user?.id) ? 100 : 0 }
  ];

  return (
    <DashboardLayout title="Candidate Dashboard">
      <div className="space-y-6">
        {/* Welcome Message */}
        <div className="gradient-primary rounded-xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">Welcome back, {user?.first_name}!</h2>
          <p className="opacity-90">Track your applications and discover new opportunities.</p>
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
          {/* Profile Completion */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Profile Completion</h3>
                  <p className="text-sm text-slate-600 mt-1">Complete your profile to get better job matches</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-indigo-600">{stats.profile_completion}%</div>
                  <div className="text-sm text-slate-500">Complete</div>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {profileSections.map((section, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        section.completed ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {section.completed ? <FaCheck className="text-sm" /> : <FaEdit className="text-sm" />}
                      </div>
                      <span className="font-medium text-slate-900">{section.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-20 bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-indigo-600 h-2 rounded-full transition-all"
                          style={{ width: `${section.progress}%` }}
                        ></div>
                      </div>
                      <button 
                        onClick={() => handleNavigateToProfile()}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                      >
                        {section.completed ? 'Edit' : 'Complete'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200">
                <button 
                  onClick={handleNavigateToProfile}
                  className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                >
                  Complete profile →
                </button>
              </div>
            </div>
          </div>

          {/* Application Status */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Application Status</h3>
              <p className="text-sm text-slate-600 mt-1">Track your job applications</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {applications.length > 0 ? applications.map((application) => {
                  const StatusIcon = getStatusIcon(application.status);
                  return (
                    <div key={application.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <h4 className="font-semibold text-slate-900">Job #{application.job_id}</h4>
                        <p className="text-sm text-slate-600">Applied {new Date(application.applied_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                          <StatusIcon className="text-xs" />
                          {application.status}
                        </span>
                        <button 
                          onClick={() => handleViewApplication(application.id)}
                          className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-8">
                    <FaClipboardList className="text-4xl text-slate-300 mx-auto mb-4" />
                    <h4 className="font-semibold text-slate-900 mb-2">No Applications Yet</h4>
                    <p className="text-slate-600 mb-4">Start applying to jobs to see your application status here.</p>
                    <button 
                      onClick={handleNavigateToJobs}
                      className="inline-flex items-center gap-2 px-4 py-2 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
                    >
                      <FaEye />
                      Browse Jobs
                    </button>
                  </div>
                )}
              </div>
              {applications.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <button 
                    onClick={handleNavigateToApplications}
                    className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                  >
                    View all applications →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Job Opportunities */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Recent Job Opportunities</h3>
                <p className="text-sm text-slate-600 mt-1">Latest jobs matching your profile</p>
              </div>
              <button 
                onClick={handleNavigateToJobs}
                className="flex items-center gap-2 px-4 py-2 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
              >
                <FaEye className="text-sm" />
                Browse All
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              {recentJobs.map((job) => {
                const company = mockData.clients.find(c => c.id === job.client_id);
                const hasApplied = applications.some(app => app.job_id === job.id);
                
                return (
                  <div key={job.id} className="p-4 border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">{job.title}</h4>
                        <p className="text-sm text-slate-600">{company?.company_name || `Company #${job.client_id}`}</p>
                      </div>
                      <span className="text-xs text-slate-500">{new Date(job.posted_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-3 line-clamp-2">{job.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-600">
                        ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                      </span>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleViewJob(job.id)}
                          className="px-3 py-1 border border-indigo-600 text-indigo-600 text-sm rounded hover:bg-indigo-50 transition-all"
                        >
                          View
                        </button>
                        {hasApplied ? (
                          <span className="px-3 py-1 bg-green-100 text-green-600 text-sm rounded">
                            Applied
                          </span>
                        ) : (
                          <button 
                            onClick={() => handleApplyToJob(job.id)}
                            className="px-3 py-1 gradient-primary text-white text-sm rounded hover:shadow-lg transition-all"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={handleNavigateToProfile}
              className="flex items-center gap-3 p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              <FaUser className="text-indigo-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Update Profile</div>
                <div className="text-sm text-slate-600">Complete your professional profile</div>
              </div>
            </button>
            <button 
              onClick={handleNavigateToJobs}
              className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <FaEye className="text-green-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Browse Jobs</div>
                <div className="text-sm text-slate-600">Find new opportunities</div>
              </div>
            </button>
            <button 
              onClick={handleNavigateToApplications}
              className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <FaChartLine className="text-purple-600 text-xl" />
              <div className="text-left">
                <div className="font-semibold text-slate-900">Track Applications</div>
                <div className="text-sm text-slate-600">Monitor application status</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CandidateDashboard;