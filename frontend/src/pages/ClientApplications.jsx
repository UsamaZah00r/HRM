import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaUser, FaEye, FaCheck, FaTimes, FaSearch, FaDownload,
  FaBriefcase, FaCalendar, FaEnvelope, FaPhone, FaStar
} from 'react-icons/fa';
import { getJobsByClient, getApplicationsByJob, mockData } from '../data/mockData';

const ClientApplications = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jobFilter, setJobFilter] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    const clientJobs = getJobsByClient(user.id);
    setJobs(clientJobs);
    
    // Get all applications for client's jobs
    const allApplications = [];
    clientJobs.forEach(job => {
      const jobApplications = getApplicationsByJob(job.id);
      jobApplications.forEach(app => {
        const candidate = mockData.candidates.find(c => c.id === app.candidate_id);
        const jobInfo = job;
        allApplications.push({
          ...app,
          candidate,
          job: jobInfo
        });
      });
    });
    
    setApplications(allApplications);
    setFilteredApplications(allApplications);
  }, [user.id]);

  useEffect(() => {
    let filtered = applications;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    // Job filter
    if (jobFilter !== 'all') {
      filtered = filtered.filter(app => app.job_id === parseInt(jobFilter));
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.candidate?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.candidate?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.candidate?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job?.title?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredApplications(filtered);
  }, [applications, statusFilter, jobFilter, searchTerm]);

  const handleUpdateStatus = (applicationId, newStatus) => {
    setApplications(prev => prev.map(app => 
      app.id === applicationId 
        ? { ...app, status: newStatus, updated_at: new Date().toISOString() }
        : app
    ));
    success(`Application ${newStatus} successfully!`);
  };

  const handleViewDetails = (application) => {
    setSelectedApplication(application);
    setShowDetailsModal(true);
  };

  const handleExportApplications = () => {
    try {
      const csvData = filteredApplications.map(app => ({
        'Candidate Name': `${app.candidate?.first_name} ${app.candidate?.last_name}`,
        'Email': app.candidate?.email,
        'Phone': app.candidate?.phone,
        'Job Title': app.job?.title,
        'Status': app.status,
        'Applied Date': new Date(app.applied_at).toLocaleDateString(),
        'Current Company': app.candidate?.current_company,
        'Current Position': app.candidate?.current_designation
      }));
      
      const csvContent = [
        Object.keys(csvData[0]).join(','),
        ...csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applications-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      success('Applications exported successfully!');
    } catch (error) {
      error('Failed to export applications');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied': return 'text-blue-600 bg-blue-100';
      case 'shortlisted': return 'text-yellow-600 bg-yellow-100';
      case 'interviewed': return 'text-purple-600 bg-purple-100';
      case 'hired': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const statusCounts = {
    all: applications.length,
    applied: applications.filter(a => a.status === 'applied').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    interviewed: applications.filter(a => a.status === 'interviewed').length,
    hired: applications.filter(a => a.status === 'hired').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  return (
    <DashboardLayout title="Applications">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Job Applications</h2>
            <p className="text-slate-600">Review and manage candidate applications</p>
          </div>
          <button 
            onClick={handleExportApplications}
            className="flex items-center gap-2 px-4 py-2 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
          >
            <FaDownload />
            Export Applications
          </button>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by candidate name, email, or job title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Status ({statusCounts.all})</option>
              <option value="applied">Applied ({statusCounts.applied})</option>
              <option value="shortlisted">Shortlisted ({statusCounts.shortlisted})</option>
              <option value="interviewed">Interviewed ({statusCounts.interviewed})</option>
              <option value="hired">Hired ({statusCounts.hired})</option>
              <option value="rejected">Rejected ({statusCounts.rejected})</option>
            </select>
            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Jobs</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { key: 'all', label: 'Total', count: statusCounts.all, color: 'bg-slate-100 text-slate-600' },
            { key: 'applied', label: 'Applied', count: statusCounts.applied, color: 'bg-blue-100 text-blue-600' },
            { key: 'shortlisted', label: 'Shortlisted', count: statusCounts.shortlisted, color: 'bg-yellow-100 text-yellow-600' },
            { key: 'interviewed', label: 'Interviewed', count: statusCounts.interviewed, color: 'bg-purple-100 text-purple-600' },
            { key: 'hired', label: 'Hired', count: statusCounts.hired, color: 'bg-green-100 text-green-600' },
            { key: 'rejected', label: 'Rejected', count: statusCounts.rejected, color: 'bg-red-100 text-red-600' }
          ].map((status) => (
            <button
              key={status.key}
              onClick={() => setStatusFilter(status.key)}
              className={`p-4 rounded-lg text-center transition-all ${
                statusFilter === status.key ? 'ring-2 ring-indigo-500' : ''
              }`}
            >
              <div className={`w-12 h-12 ${status.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                <span className="font-bold text-lg">{status.count}</span>
              </div>
              <p className="text-sm font-medium text-slate-700">{status.label}</p>
            </button>
          ))}
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {filteredApplications.map((application) => (
            <div key={application.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {application.candidate?.first_name?.[0]}{application.candidate?.last_name?.[0]}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {application.candidate?.first_name} {application.candidate?.last_name}
                        </h3>
                        <p className="text-slate-600">{application.candidate?.current_designation}</p>
                        <p className="text-sm text-slate-500">Applied for: {application.job?.title}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaEnvelope />
                        <span>{application.candidate?.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaPhone />
                        <span>{application.candidate?.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaBriefcase />
                        <span>{application.candidate?.current_company}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaCalendar />
                        <span>Applied {new Date(application.applied_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {application.cover_letter && (
                      <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-700 line-clamp-2">{application.cover_letter}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleViewDetails(application)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                      >
                        <FaEye />
                        View Profile
                      </button>
                      
                      {application.status === 'applied' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(application.id, 'shortlisted')}
                            className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 rounded-lg transition-colors"
                          >
                            <FaStar />
                            Shortlist
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(application.id, 'rejected')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                          >
                            <FaTimes />
                            Reject
                          </button>
                        </>
                      )}

                      {application.status === 'shortlisted' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(application.id, 'interviewed')}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-lg transition-colors"
                          >
                            <FaUser />
                            Interview
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(application.id, 'rejected')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                          >
                            <FaTimes />
                            Reject
                          </button>
                        </>
                      )}

                      {application.status === 'interviewed' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(application.id, 'hired')}
                            className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition-colors"
                          >
                            <FaCheck />
                            Hire
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(application.id, 'rejected')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                          >
                            <FaTimes />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredApplications.length === 0 && (
          <div className="text-center py-12">
            <FaUser className="text-4xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No applications found</h3>
            <p className="text-slate-600">
              {statusFilter === 'all' 
                ? 'No applications received yet.'
                : `No ${statusFilter} applications found.`
              }
            </p>
          </div>
        )}

        {/* Application Details Modal */}
        {showDetailsModal && selectedApplication && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-4xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Candidate Profile</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="space-y-8">
                {/* Candidate Info */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Personal Information</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                      <p className="text-slate-900 font-semibold">
                        {selectedApplication.candidate?.first_name} {selectedApplication.candidate?.last_name}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                      <p className="text-slate-900">{selectedApplication.candidate?.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                      <p className="text-slate-900">{selectedApplication.candidate?.phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Current Position</label>
                      <p className="text-slate-900">{selectedApplication.candidate?.current_designation}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Current Company</label>
                      <p className="text-slate-900">{selectedApplication.candidate?.current_company}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio</label>
                      <p className="text-slate-900">
                        {selectedApplication.candidate?.portfolio_url ? (
                          <a href={selectedApplication.candidate.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                            View Portfolio
                          </a>
                        ) : (
                          'Not provided'
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Application Details */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Application Details</h3>
                  <div className="grid md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Applied For</label>
                      <p className="text-slate-900 font-semibold">{selectedApplication.job?.title}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Application Date</label>
                      <p className="text-slate-900">{new Date(selectedApplication.applied_at).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedApplication.status)}`}>
                        {selectedApplication.status.charAt(0).toUpperCase() + selectedApplication.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  {selectedApplication.cover_letter && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Cover Letter</label>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-slate-700">{selectedApplication.cover_letter}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4 border-t border-slate-200">
                  {selectedApplication.status === 'applied' && (
                    <>
                      <button
                        onClick={() => {
                          handleUpdateStatus(selectedApplication.id, 'shortlisted');
                          setShowDetailsModal(false);
                        }}
                        className="flex-1 px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-semibold"
                      >
                        Shortlist Candidate
                      </button>
                      <button
                        onClick={() => {
                          handleUpdateStatus(selectedApplication.id, 'rejected');
                          setShowDetailsModal(false);
                        }}
                        className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                      >
                        Reject Application
                      </button>
                    </>
                  )}
                  
                  {selectedApplication.status === 'shortlisted' && (
                    <>
                      <button
                        onClick={() => {
                          handleUpdateStatus(selectedApplication.id, 'interviewed');
                          setShowDetailsModal(false);
                        }}
                        className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
                      >
                        Schedule Interview
                      </button>
                      <button
                        onClick={() => {
                          handleUpdateStatus(selectedApplication.id, 'rejected');
                          setShowDetailsModal(false);
                        }}
                        className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  
                  {selectedApplication.status === 'interviewed' && (
                    <>
                      <button
                        onClick={() => {
                          handleUpdateStatus(selectedApplication.id, 'hired');
                          setShowDetailsModal(false);
                        }}
                        className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                      >
                        Hire Candidate
                      </button>
                      <button
                        onClick={() => {
                          handleUpdateStatus(selectedApplication.id, 'rejected');
                          setShowDetailsModal(false);
                        }}
                        className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ClientApplications;