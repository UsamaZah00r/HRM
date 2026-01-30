import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaUser, FaClipboardList, FaEye, FaClock, 
  FaCheck, FaTimes, FaEdit, FaChartLine,
  FaExclamationTriangle, FaSync
} from 'react-icons/fa';
import { candidateAPI } from '../services/api'; // Import the API functions

const CandidateDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { success, error } = useNotification();
  const [applications, setApplications] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [stats, setStats] = useState({
    total_applications: 0,
    shortlisted: 0,
    pending: 0,
    profile_completion: 0
  });
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState({
    applications: false,
    jobs: false,
    profile: false
  });
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadDashboardData();
    }
  }, [user, refresh]);

  const loadDashboardData = async () => {
    try {
      setLoading({ applications: true, jobs: true, profile: true });
      
      // Load applications - API returns object with applications array
      const appsResponse = await candidateAPI.getApplications();
      const appsArray = appsResponse.applications || appsResponse.data?.applications || appsResponse.data || [];
      setApplications(Array.isArray(appsArray) ? appsArray : []);

      // Load recent jobs - API returns object with jobs array
      const jobsResponse = await candidateAPI.getJobs({ limit: 5 });
      const jobsArray = jobsResponse.jobs || jobsResponse.data?.jobs || jobsResponse.data || [];
      setRecentJobs(Array.isArray(jobsArray) ? jobsArray : []);

      // Load profile completion data
      let profileResponse = null;
      try {
        profileResponse = await candidateAPI.getCompleteProfile();
        setProfileData(profileResponse.data || profileResponse);
      } catch (profileErr) {
        console.warn('Could not load complete profile:', profileErr);
        setProfileData(null);
      }

      // Calculate stats with the actual data
      calculateStats(appsArray, profileResponse);

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      error('Failed to load dashboard data. Please try again.');
      // Set empty arrays to prevent runtime errors
      setApplications([]);
      setRecentJobs([]);
    } finally {
      setLoading({ applications: false, jobs: false, profile: false });
    }
  };

  const calculateStats = (appsArray, profileResponse) => {
    // Ensure appsArray is an array
    const appList = Array.isArray(appsArray) ? appsArray : [];
    
    // Calculate application stats
    const shortlisted = appList.filter(app => 
      app.status?.toLowerCase() === 'shortlisted'
    ).length;
    
    const pending = appList.filter(app => {
      const status = app.status?.toLowerCase();
      return status === 'applied' || status === 'pending' || status === 'submitted';
    }).length;

    // Calculate profile completion
    let completedSections = 0;
    const totalSections = 7;
    
    // Basic info from user context
    if (user?.first_name && user?.last_name && user?.email && user?.phone) completedSections++;
    
    // Check profile sections from profileResponse
    if (profileResponse?.data || profileResponse) {
      const profile = profileResponse?.data || profileResponse;
      if (profile.personalInfo && Object.keys(profile.personalInfo).length > 0) completedSections++;
      if (profile.familyInfo && Object.keys(profile.familyInfo).length > 0) completedSections++;
      if (profile.bankInfo && Object.keys(profile.bankInfo).length > 0) completedSections++;
      if (profile.vehicleInfo && Object.keys(profile.vehicleInfo).length > 0) completedSections++;
      if (profile.education && profile.education.length > 0) completedSections++;
      if (profile.experience && profile.experience.length > 0) completedSections++;
    }

    setStats({
      total_applications: appList.length,
      shortlisted: shortlisted,
      pending: pending,
      profile_completion: Math.round((completedSections / totalSections) * 100)
    });
  };

  const getStatusColor = (status) => {
    if (!status) return 'text-gray-600 bg-gray-100';
    
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'applied':
      case 'pending':
      case 'submitted': return 'text-blue-600 bg-blue-100';
      case 'shortlisted': return 'text-purple-600 bg-purple-100';
      case 'rejected':
      case 'declined': return 'text-red-600 bg-red-100';
      case 'hired':
      case 'accepted': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    if (!status) return FaEye;
    
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'applied':
      case 'pending':
      case 'submitted': return FaClock;
      case 'shortlisted': return FaCheck;
      case 'rejected':
      case 'declined': return FaTimes;
      case 'hired':
      case 'accepted': return FaCheck;
      default: return FaEye;
    }
  };

  const handleApplyToJob = async (jobId) => {
    try {
      // Check if already applied
      const existingApplication = applications.find(app => 
        app.job_id === jobId || app.jobId === jobId
      );
      if (existingApplication) {
        error('You have already applied to this job');
        return;
      }

      // Apply to job using API
      const response = await candidateAPI.applyForJob(jobId);
      
      if (response.success || response.status === 'success') {
        // Trigger refresh to update data
        setRefresh(!refresh);
        success(response.message || 'Application submitted successfully!');
      } else {
        error(response.message || 'Failed to submit application');
      }
    } catch (err) {
      console.error('Error applying to job:', err);
      error(err.message || 'Failed to submit application. Please try again.');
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

  const handleRefreshDashboard = () => {
    setRefresh(!refresh);
    success('Refreshing dashboard data...');
  };

  const statCards = [
    {
      title: 'Applications Sent',
      value: stats.total_applications || 0,
      icon: FaClipboardList,
      color: 'from-blue-500 to-blue-600',
      change: `${stats.pending || 0} pending`,
      loading: loading.applications
    },
    {
      title: 'Shortlisted',
      value: stats.shortlisted || 0,
      icon: FaCheck,
      color: 'from-green-500 to-green-600',
      change: stats.shortlisted > 0 ? 'Great progress!' : 'Keep applying',
      loading: loading.applications
    },
    {
      title: 'Profile Completion',
      value: `${stats.profile_completion || 0}%`,
      icon: FaUser,
      color: 'from-purple-500 to-purple-600',
      change: stats.profile_completion === 100 ? 'Complete' : 'Needs update',
      loading: loading.profile
    },
    {
      title: 'Available Jobs',
      value: recentJobs.length || 0,
      icon: FaEye,
      color: 'from-yellow-500 to-yellow-600',
      change: 'Browse now',
      loading: loading.jobs
    }
  ];

  const profileSections = [
    { 
      name: 'Personal Info', 
      completed: !!(user?.first_name && user?.last_name && user?.email && user?.phone), 
      progress: (user?.first_name && user?.last_name && user?.email && user?.phone) ? 100 : 50 
    },
    { 
      name: 'Family Info', 
      completed: !!(profileData?.familyInfo && Object.keys(profileData.familyInfo).length > 0), 
      progress: (profileData?.familyInfo && Object.keys(profileData.familyInfo).length > 0) ? 100 : 0 
    },
    { 
      name: 'Education', 
      completed: !!(profileData?.education && profileData.education.length > 0), 
      progress: (profileData?.education && profileData.education.length > 0) ? 100 : 0 
    },
    { 
      name: 'Experience', 
      completed: !!(profileData?.experience && profileData.experience.length > 0), 
      progress: (profileData?.experience && profileData.experience.length > 0) ? 100 : 0 
    },
    { 
      name: 'Bank Details', 
      completed: !!(profileData?.bankInfo && Object.keys(profileData.bankInfo).length > 0), 
      progress: (profileData?.bankInfo && Object.keys(profileData.bankInfo).length > 0) ? 100 : 0 
    },
    { 
      name: 'Vehicle Info', 
      completed: !!(profileData?.vehicleInfo && Object.keys(profileData.vehicleInfo).length > 0), 
      progress: (profileData?.vehicleInfo && Object.keys(profileData.vehicleInfo).length > 0) ? 100 : 0 
    }
  ];

  return (
    <DashboardLayout title="Candidate Dashboard">
      <div className="space-y-6">
        {/* Welcome Message with Refresh Button */}
        <div className="gradient-primary rounded-xl p-6 text-white relative">
          <button
            onClick={handleRefreshDashboard}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
            title="Refresh dashboard"
          >
            <FaSync className="text-white" />
          </button>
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
                    {card.loading ? (
                      <div className="h-10 flex items-center">
                        <div className="animate-pulse h-8 w-16 bg-slate-200 rounded"></div>
                      </div>
                    ) : (
                      <>
                        <p className="text-3xl font-bold text-slate-900 mt-2">{card.value}</p>
                        <p className="text-sm text-slate-500 mt-1">{card.change}</p>
                      </>
                    )}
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
                  {loading.profile ? (
                    <div className="animate-pulse h-8 w-12 bg-slate-200 rounded"></div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold text-indigo-600">{stats.profile_completion}%</div>
                      <div className="text-sm text-slate-500">Complete</div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="p-6">
              {loading.profile ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-200 rounded-full animate-pulse"></div>
                        <div className="h-4 w-24 bg-slate-200 rounded animate-pulse"></div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-20 bg-slate-200 rounded-full h-2 animate-pulse"></div>
                        <div className="h-4 w-12 bg-slate-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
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
                </>
              )}
            </div>
          </div>

          {/* Application Status */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">Application Status</h3>
              <p className="text-sm text-slate-600 mt-1">Track your job applications</p>
            </div>
            <div className="p-6">
              {loading.applications ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div>
                        <div className="h-4 w-32 bg-slate-300 rounded mb-2"></div>
                        <div className="h-3 w-24 bg-slate-200 rounded"></div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-20 bg-slate-300 rounded-full"></div>
                        <div className="h-4 w-12 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {applications.length > 0 ? (
                    <>
                      <div className="space-y-4">
                        {applications.slice(0, 3).map((application) => {
                          const StatusIcon = getStatusIcon(application.status);
                          const jobTitle = application.job?.title || application.job_title || `Job #${application.job_id || application.jobId || 'Unknown'}`;
                          const appliedDate = application.applied_at || application.created_at || application.createdAt;
                          
                          return (
                            <div key={application.id || application.application_id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                              <div>
                                <h4 className="font-semibold text-slate-900">{jobTitle}</h4>
                                {appliedDate && (
                                  <p className="text-sm text-slate-600">
                                    Applied {new Date(appliedDate).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                                  <StatusIcon className="text-xs" />
                                  {application.status || 'Unknown'}
                                </span>
                                <button 
                                  onClick={() => handleViewApplication(application.id || application.application_id)}
                                  className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                                >
                                  View
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {applications.length > 3 && (
                        <div className="mt-4 pt-4 border-t border-slate-200">
                          <button 
                            onClick={handleNavigateToApplications}
                            className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                          >
                            View all applications ({applications.length}) →
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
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
                </>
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
            {loading.jobs ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="p-4 border border-slate-200 rounded-lg">
                    <div className="animate-pulse">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="h-4 w-32 bg-slate-300 rounded mb-2"></div>
                          <div className="h-3 w-24 bg-slate-200 rounded"></div>
                        </div>
                        <div className="h-3 w-20 bg-slate-200 rounded"></div>
                      </div>
                      <div className="h-3 w-full bg-slate-200 rounded mb-3"></div>
                      <div className="h-3 w-3/4 bg-slate-200 rounded mb-3"></div>
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-24 bg-slate-300 rounded"></div>
                        <div className="flex gap-2">
                          <div className="h-8 w-16 bg-slate-200 rounded"></div>
                          <div className="h-8 w-16 bg-slate-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentJobs.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {recentJobs.map((job) => {
                  const hasApplied = applications.some(app => 
                    app.job_id === job.id || app.jobId === job.id
                  );
                  
                  return (
                    <div key={job.id} className="p-4 border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-slate-900">{job.title}</h4>
                          <p className="text-sm text-slate-600">{job.company_name || job.client?.company_name || `Company #${job.client_id}`}</p>
                        </div>
                        <span className="text-xs text-slate-500">
                          {new Date(job.created_at || job.posted_at || job.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                        {job.description || job.job_description || 'No description available'}
                      </p>
                      <div className="flex items-center justify-between">
                        {job.salary_min || job.salary_max ? (
                          <span className="text-sm font-medium text-green-600">
                            ${(job.salary_min || 0).toLocaleString()} - ${(job.salary_max || 0).toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-500">Salary not specified</span>
                        )}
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
            ) : (
              <div className="text-center py-8">
                <FaExclamationTriangle className="text-4xl text-slate-300 mx-auto mb-4" />
                <h4 className="font-semibold text-slate-900 mb-2">No Jobs Available</h4>
                <p className="text-slate-600 mb-4">Check back later for new job opportunities.</p>
                <button 
                  onClick={handleRefreshDashboard}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all"
                >
                  <FaSync />
                  Refresh Jobs
                </button>
              </div>
            )}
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