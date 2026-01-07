import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { 
  FaEye, FaDownload, FaClock, FaCheck, FaTimes, 
  FaBuilding, FaMapMarkerAlt, FaDollarSign, FaCalendarAlt
} from 'react-icons/fa';
import { getApplicationsByCandidate, mockData } from '../data/mockData';

const CandidateApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (user?.id) {
      // Load candidate applications
      const candidateApplications = getApplicationsByCandidate(user.id);
      
      // Enhance applications with job and company data
      const enhancedApplications = candidateApplications.map(app => {
        const job = mockData.jobs.find(job => job.id === app.job_id);
        const client = mockData.clients.find(client => client.id === job?.client_id);
        const location = mockData.locations.find(loc => loc.id === job?.location_id);
        const category = mockData.job_categories.find(cat => cat.id === job?.category_id);
        
        return {
          ...app,
          job_title: job?.title || 'Unknown Job',
          job_description: job?.description || '',
          company_name: client?.company_name || 'Unknown Company',
          location_name: location ? `${location.city}, ${location.state}` : 'Remote',
          category_name: category?.name || 'General',
          salary_min: job?.salary_min,
          salary_max: job?.salary_max,
          job_type: job?.job_type
        };
      });
      
      setApplications(enhancedApplications);
      setFilteredApplications(enhancedApplications);
    }
  }, [user]);

  useEffect(() => {
    // Filter applications by status
    if (statusFilter === 'all') {
      setFilteredApplications(applications);
    } else {
      setFilteredApplications(applications.filter(app => app.status === statusFilter));
    }
  }, [statusFilter, applications]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied': return 'bg-blue-100 text-blue-800';
      case 'shortlisted': return 'bg-purple-100 text-purple-800';
      case 'interview': return 'bg-yellow-100 text-yellow-800';
      case 'hired': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'applied': return FaClock;
      case 'shortlisted': return FaCheck;
      case 'interview': return FaCalendarAlt;
      case 'hired': return FaCheck;
      case 'rejected': return FaTimes;
      default: return FaClock;
    }
  };

  const getJobTypeColor = (type) => {
    switch (type) {
      case 'full-time': return 'bg-green-100 text-green-800';
      case 'part-time': return 'bg-blue-100 text-blue-800';
      case 'contract': return 'bg-purple-100 text-purple-800';
      case 'internship': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statusCounts = {
    all: applications.length,
    applied: applications.filter(app => app.status === 'applied').length,
    shortlisted: applications.filter(app => app.status === 'shortlisted').length,
    interview: applications.filter(app => app.status === 'interview').length,
    hired: applications.filter(app => app.status === 'hired').length,
    rejected: applications.filter(app => app.status === 'rejected').length
  };

  return (
    <DashboardLayout title="My Applications">
      <div className="space-y-6">
        {/* Application Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-slate-900">{statusCounts.all}</div>
            <div className="text-sm text-slate-600">Total Applications</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-2xl font-bold text-blue-600">{statusCounts.applied}</div>
            <div className="text-sm text-slate-600">Applied</div>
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
                { id: 'applied', label: 'Applied', count: statusCounts.applied },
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
                    <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {application.company_name[0]}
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
                            {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 mb-3">
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <FaMapMarkerAlt />
                          {application.location_name}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <FaDollarSign />
                          ${application.salary_min?.toLocaleString()} - ${application.salary_max?.toLocaleString()}
                        </div>
                        {application.job_type && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobTypeColor(application.job_type)}`}>
                            {application.job_type.replace('-', ' ').toUpperCase()}
                          </span>
                        )}
                        <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">
                          {application.category_name}
                        </span>
                      </div>

                      <p className="text-slate-600 mb-4 line-clamp-2">{application.job_description}</p>

                      <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-500">
                          Applied on {new Date(application.applied_at).toLocaleDateString()}
                          {application.updated_at !== application.applied_at && (
                            <span> • Updated {new Date(application.updated_at).toLocaleDateString()}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <button className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors">
                            <FaEye />
                            View Job
                          </button>
                          <button className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors">
                            <FaDownload />
                            Download Application
                          </button>
                        </div>
                      </div>

                      {/* Application Timeline */}
                      <div className="mt-4 pt-4 border-t border-slate-200">
                        <h4 className="text-sm font-medium text-slate-900 mb-3">Application Timeline</h4>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span className="text-sm text-slate-600">Applied</span>
                          </div>
                          <div className="flex-1 h-px bg-slate-200"></div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${
                              ['shortlisted', 'interview', 'hired'].includes(application.status) 
                                ? 'bg-purple-500' 
                                : 'bg-slate-300'
                            }`}></div>
                            <span className="text-sm text-slate-600">Shortlisted</span>
                          </div>
                          <div className="flex-1 h-px bg-slate-200"></div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${
                              ['interview', 'hired'].includes(application.status) 
                                ? 'bg-yellow-500' 
                                : 'bg-slate-300'
                            }`}></div>
                            <span className="text-sm text-slate-600">Interview</span>
                          </div>
                          <div className="flex-1 h-px bg-slate-200"></div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${
                              application.status === 'hired' 
                                ? 'bg-green-500' 
                                : 'bg-slate-300'
                            }`}></div>
                            <span className="text-sm text-slate-600">Hired</span>
                          </div>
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
              <a 
                href="/candidate/jobs"
                className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Browse Jobs
              </a>
            </div>
          )}
        </div>

        {/* Pagination */}
        {filteredApplications.length > 0 && (
          <div className="flex items-center justify-center gap-2">
            <button className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              Previous
            </button>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg">1</button>
            <button className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CandidateApplications;