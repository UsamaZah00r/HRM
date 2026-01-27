import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaDownload, FaClock, FaCheck, FaTimes, 
  FaMapMarkerAlt, FaDollarSign, FaCalendarAlt, FaBriefcase,
  FaTrash, FaExclamationTriangle
} from 'react-icons/fa';
import { candidateAPI } from '../services/api';

const CandidateApplications = () => {
  const { user, logout } = useAuth();
  const { success, error } = useNotification();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [applicationsPerPage] = useState(10);

  // Fetch applications from API
  useEffect(() => {
    const fetchApplications = async () => {
      if (!user?.id) {
        console.log('No user found, waiting for auth...');
        return;
      }
      
      try {
        setLoading(true);
        
        // Build query parameters object
        const queryParams = {
          page: currentPage,
          limit: applicationsPerPage
        };
        
        // Only add status if it has a value and is not 'all'
        if (statusFilter && statusFilter !== 'all') {
          queryParams.status = statusFilter;
        }
        
        console.log('Fetching applications with params:', queryParams);
        
        const response = await candidateAPI.getApplications(queryParams);
        
        if (response.success) {
          console.log('Applications fetched successfully:', response.data?.length || 0);
          setApplications(response.data || []);
          setFilteredApplications(response.data || []);
        } else {
          error(response.message || 'Failed to load applications');
          setApplications([]);
          setFilteredApplications([]);
        }
      } catch (err) {
        console.error('Error fetching applications:', err);
        
        // Handle authentication errors
        if (err.status === 401 || err.message.includes('Authentication required')) {
          console.log('Authentication error detected, clearing local storage');
          
          // Clear tokens
          localStorage.removeItem('hrm_token');
          localStorage.removeItem('hrm_user');
          
          // Use auth context logout
          if (logout) {
            logout();
          }
          
          // Show message and redirect
          error('Your session has expired. Please login again.');
          setTimeout(() => {
            navigate('/login', { 
              state: { 
                from: '/candidate/applications',
                message: 'Session expired. Please login again.' 
              } 
            });
          }, 1000);
        } else if (err.status === 500) {
          error('Server error. Please try again later.');
        } else {
          error('Failed to load applications. Please try again.');
        }
        
        setApplications([]);
        setFilteredApplications([]);
      } finally {
        setLoading(false);
      }
    };

    // Only fetch if user is authenticated
    if (user?.id) {
      fetchApplications();
    }
  }, [user, currentPage, statusFilter, error, navigate, logout]);

  // Update filtered applications when filter changes
  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredApplications(applications);
    } else {
      setFilteredApplications(applications.filter(app => app.status === statusFilter));
    }
    setCurrentPage(1); // Reset to first page when filter changes
  }, [statusFilter, applications]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredApplications.length / applicationsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWithdrawApplication = async (applicationId) => {
    try {
      const response = await candidateAPI.withdrawApplication(applicationId);
      
      if (response.success) {
        // Remove the application from state
        setApplications(prev => prev.filter(app => app.id !== applicationId));
        success('Application withdrawn successfully');
        setShowDeleteModal(false);
      } else {
        error(response.message || 'Failed to withdraw application');
      }
    } catch (err) {
      console.error('Error withdrawing application:', err);
      
      // Handle authentication errors
      if (err.status === 401) {
        localStorage.removeItem('hrm_token');
        localStorage.removeItem('hrm_user');
        
        if (logout) {
          logout();
        }
        
        error('Session expired. Please login again.');
        setTimeout(() => {
          navigate('/login');
        }, 1000);
      } else {
        error('Failed to withdraw application. Please try again.');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-blue-100 text-blue-800';
      case 'shortlisted': return 'bg-purple-100 text-purple-800';
      case 'interview': return 'bg-yellow-100 text-yellow-800';
      case 'hired': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return FaClock;
      case 'shortlisted': return FaCheck;
      case 'interview': return FaCalendarAlt;
      case 'hired': return FaCheck;
      case 'rejected': return FaTimes;
      default: return FaClock;
    }
  };

  const getJobTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'full-time': return 'bg-green-100 text-green-800';
      case 'part-time': return 'bg-blue-100 text-blue-800';
      case 'contract': return 'bg-purple-100 text-purple-800';
      case 'internship': return 'bg-yellow-100 text-yellow-800';
      case 'remote': return 'bg-cyan-100 text-cyan-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statusCounts = {
    all: applications.length,
    pending: applications.filter(app => app.status?.toLowerCase() === 'pending').length,
    shortlisted: applications.filter(app => app.status?.toLowerCase() === 'shortlisted').length,
    interview: applications.filter(app => app.status?.toLowerCase() === 'interview').length,
    hired: applications.filter(app => app.status?.toLowerCase() === 'hired').length,
    rejected: applications.filter(app => app.status?.toLowerCase() === 'rejected').length
  };

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `$${min?.toLocaleString()} - $${max?.toLocaleString()}`;
    if (min) return `From $${min?.toLocaleString()}`;
    if (max) return `Up to $${max?.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDownloadApplication = (application) => {
    // Create a simple text file with application details
    const applicationText = `
Application Details
==================

Job Title: ${application.job_title}
Company: ${application.company_name}
Applied Date: ${formatDate(application.applied_at)}
Status: ${application.status}
Location: ${application.location}
Salary: ${formatSalary(application.salary_min, application.salary_max)}
Job Type: ${application.job_type}

Job Description:
${application.job_description || 'No description available'}

Application ID: ${application.id}
Candidate ID: ${application.user_id || application.candidate_id}
    `.trim();

    // Create and download the file
    const blob = new Blob([applicationText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `application-${application.job_title?.replace(/\s+/g, '-').toLowerCase() || 'job'}-${application.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading && applications.length === 0) {
    return (
      <DashboardLayout title="My Applications">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Applications">
      <div className="space-y-6">
        {/* Application Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-slate-900">{statusCounts.all}</div>
            <div className="text-sm text-slate-600">Total</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-blue-600">{statusCounts.pending}</div>
            <div className="text-sm text-slate-600">Pending</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-purple-600">{statusCounts.shortlisted}</div>
            <div className="text-sm text-slate-600">Shortlisted</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-yellow-600">{statusCounts.interview}</div>
            <div className="text-sm text-slate-600">Interview</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-green-600">{statusCounts.hired}</div>
            <div className="text-sm text-slate-600">Hired</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-red-600">{statusCounts.rejected}</div>
            <div className="text-sm text-slate-600">Rejected</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="border-b border-slate-200">
            <nav className="flex overflow-x-auto">
              {[
                { id: 'all', label: 'All Applications', count: statusCounts.all },
                { id: 'pending', label: 'Pending', count: statusCounts.pending },
                { id: 'shortlisted', label: 'Shortlisted', count: statusCounts.shortlisted },
                { id: 'interview', label: 'Interview', count: statusCounts.interview },
                { id: 'hired', label: 'Hired', count: statusCounts.hired },
                { id: 'rejected', label: 'Rejected', count: statusCounts.rejected }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    statusFilter === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    statusFilter === tab.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {filteredApplications.length > 0 ? filteredApplications.map((application) => {
            const StatusIcon = getStatusIcon(application.status);
            
            return (
              <div key={application.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Company Logo Placeholder */}
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {application.company_name?.[0] || 'C'}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-900">{application.job_title}</h3>
                          <p className="text-slate-600">{application.company_name}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                            <StatusIcon className="text-xs" />
                            {application.status?.charAt(0).toUpperCase() + application.status?.slice(1) || 'Pending'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 mb-3">
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <FaMapMarkerAlt />
                          {application.location || 'Remote'}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <FaDollarSign />
                          {formatSalary(application.salary_min, application.salary_max)}
                        </div>
                        {application.job_type && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobTypeColor(application.job_type)}`}>
                            {application.job_type?.replace('-', ' ').toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="text-sm text-slate-500">
                          Applied on {formatDate(application.applied_at)}
                        </div>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => navigate(`/candidate/jobs/${application.job_id}`)}
                            className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-800 border border-indigo-200 rounded-lg transition-colors"
                          >
                            <FaBriefcase />
                            View Job
                          </button>
                          <button 
                            onClick={() => handleDownloadApplication(application)}
                            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                          >
                            <FaDownload />
                            Download
                          </button>
                          {application.status?.toLowerCase() === 'pending' && (
                            <button 
                              onClick={() => {
                                setSelectedApplication(application);
                                setShowDeleteModal(true);
                              }}
                              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:text-red-800 border border-red-200 rounded-lg transition-colors"
                            >
                              <FaTrash />
                              Withdraw
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-12">
              <FaClock className="text-4xl text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {statusFilter === 'all' ? 'No applications yet' : `No ${statusFilter} applications`}
              </h3>
              <p className="text-slate-600 mb-4">
                {statusFilter === 'all' 
                  ? 'Start applying to jobs to see your applications here.'
                  : `You don't have any ${statusFilter} applications at the moment.`
                }
              </p>
              <button 
                onClick={() => navigate('/candidate/jobs')}
                className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Browse Jobs
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {filteredApplications.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNumber => (
              <button 
                key={pageNumber}
                onClick={() => handlePageChange(pageNumber)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === pageNumber 
                    ? 'bg-indigo-600 text-white' 
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {pageNumber}
              </button>
            ))}
            
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedApplication && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FaExclamationTriangle className="text-red-600 text-xl" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Withdraw Application</h2>
                  <p className="text-slate-600">
                    Are you sure you want to withdraw your application for 
                    <span className="font-semibold"> "{selectedApplication.job_title}"</span> at 
                    <span className="font-semibold"> {selectedApplication.company_name}</span>?
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <FaExclamationTriangle className="text-red-600 mt-0.5" />
                    <div className="text-sm text-red-800">
                      <strong>Important:</strong> This action cannot be undone. Once withdrawn, you will need to re-apply if you change your mind.
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setSelectedApplication(null);
                    }}
                    className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleWithdrawApplication(selectedApplication.id)}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    <FaTrash />
                    Yes, Withdraw Application
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CandidateApplications;