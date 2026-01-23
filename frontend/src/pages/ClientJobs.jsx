import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import EditModal from '../components/forms/EditModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import BulkOperationsBar from '../components/ui/BulkOperationsBar';
import ExportModal from '../components/ui/ExportModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { jobService } from '../services/api';
import { useBulkSelection } from '../hooks/useBulkSelection';
import { 
  FaBriefcase, FaPlus, FaEye, FaEdit, FaTrash, FaSearch,
  FaMapMarkerAlt, FaDollarSign, FaUsers, FaCalendar, 
  FaToggleOn, FaToggleOff, FaDownload, FaClock, FaFileAlt
} from 'react-icons/fa';
import { jobFormFields } from '../config/formFields';
import { jobValidationSchema, validateForm } from '../utils/validation';

const ClientJobs = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    draft: 0,
    applications: 0
  });
  const [newJob, setNewJob] = useState({
    job_title: '',
    job_description: '',
    job_type: 'full-time',
    employment_mode: 'on-site',
    experience_required: '0-2 years',
    education_required: 'Bachelor',
    salary_min: '',
    salary_max: '',
    vacancies: 1,
    expiry_date: '',
    category_id: 1,
    location_id: 1,
    is_active: true,
    job_status: 'draft'
  });

  // Bulk selection
  const {
    selectedItems,
    toggleItem,
    toggleAll,
    clearSelection,
    isSelected,
    isAllSelected,
    isIndeterminate
  } = useBulkSelection(filteredJobs);

  // Fetch jobs on component mount
  useEffect(() => {
    fetchJobs();
    fetchStats();
  }, [user.id]);

  // Filter jobs based on search and status
  useEffect(() => {
    let filtered = jobs;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(job => {
        if (statusFilter === 'expired') {
          return job.expiry_date && new Date(job.expiry_date) < new Date();
        }
        return job.job_status === statusFilter;
      });
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.job_description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredJobs(filtered);
  }, [jobs, statusFilter, searchTerm]);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const response = await jobService.getJobsByClient(user.id);
      setJobs(response.data || []);
    } catch (err) {
      error('Failed to fetch jobs');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await jobService.getJobStats(user.id);
      setStats(response.data || stats);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

 // In your handleCreateJob function in ClientJobs.jsx:
const handleCreateJob = async (formData) => {
  setIsLoading(true);
  try {
    const jobData = {
      ...formData,
      // Remove client_id from here - it will be set by backend from the user token
      salary_min: parseFloat(formData.salary_min) || 0,
      salary_max: parseFloat(formData.salary_max) || 0,
      vacancies: parseInt(formData.vacancies) || 1,
      job_status: formData.job_status || 'draft',
      expiry_date: formData.expiry_date || null,
      // Add default categories, locations, skills
      category_ids: [1], // Default category ID
      location_ids: [1], // Default location ID
      skill_ids: [] // Empty array for now
    };

    // Remove client_id from jobData if you're sending it
    delete jobData.client_id;

    const response = await jobService.createJob(jobData);
    
    setJobs(prev => [response.data, ...prev]);
    setShowCreateModal(false);
    success('Job created successfully!');
    fetchStats();
  } catch (err) {
    error(`Failed to create job: ${err.message}`);
  } finally {
    setIsLoading(false);
  }
};
const handleSaveJob = async (formData) => {
  // Validate form
  const errors = validateForm(formData, jobValidationSchema);
  
  if (Object.keys(errors).length > 0) {
    Object.keys(errors).forEach(fieldName => {
      error(errors[fieldName]);
    });
    return;
  }

  setIsLoading(true);
  try {
    const jobData = {
      ...formData,
      salary_min: parseFloat(formData.salary_min),
      salary_max: parseFloat(formData.salary_max),
      vacancies: parseInt(formData.vacancies) || 1,
      is_active: formData.job_status === 'active'
    };

    await jobService.updateJob(selectedJob.id, jobData);
    
    setJobs(prev => prev.map(job => 
      job.id === selectedJob.id 
        ? { ...job, ...jobData, updated_at: new Date().toISOString() }
        : job
    ));

    success('Job updated successfully!');
    setShowEditModal(false);
    setSelectedJob(null);
    fetchStats();
  } catch (err) {
    error(`Failed to update job: ${err.response?.data?.message || err.message}`);
  } finally {
    setIsLoading(false);
  }
};

  const handleEditJob = (job) => {
    setSelectedJob(job);
    setShowEditModal(true);
  };

 
  const handleToggleStatus = async (jobId) => {
    setIsLoading(true);
    try {
      const job = jobs.find(j => j.id === jobId);
      const newStatus = job.job_status === 'active' ? 'inactive' : 'active';
      const isActive = newStatus === 'active';
      
      await jobService.updateJob(jobId, { 
        job_status: newStatus,
        is_active: isActive
      });
      
      setJobs(prev => prev.map(job => 
        job.id === jobId 
          ? { 
              ...job, 
              job_status: newStatus, 
              is_active: isActive,
              updated_at: new Date().toISOString() 
            }
          : job
      ));

      success(`Job ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
      fetchStats(); // Refresh stats
    } catch (err) {
      error(`Failed to update job status: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    const job = jobs.find(j => j.id === jobId);
    setJobToDelete(job);
    setShowDeleteModal(true);
  };

  const confirmDeleteJob = async () => {
    if (!jobToDelete) return;

    setIsLoading(true);
    try {
      await jobService.deleteJob(jobToDelete.id);
      setJobs(prev => prev.filter(job => job.id !== jobToDelete.id));
      success('Job deleted successfully!');
      fetchStats(); // Refresh stats
    } catch (err) {
      error(`Failed to delete job: ${err.response?.data?.message || err.message}`);
      throw err;
    } finally {
      setIsLoading(false);
      setShowDeleteModal(false);
      setJobToDelete(null);
    }
  };

  const getJobDeleteAssociatedData = async (job) => {
    try {
      const response = await jobService.getJobApplicationsCount([job.id]);
      const applications = response.data?.[job.id] || 0;
      const associated = [];
      
      if (applications > 0) {
        associated.push(`${applications} job application(s)`);
      }
      
      return { associated, hasApplications: applications > 0 };
    } catch (err) {
      console.error('Error fetching associated data:', err);
      return { associated: [], hasApplications: false };
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-red-600 bg-red-100';
      case 'draft': return 'text-yellow-600 bg-yellow-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getJobTypeColor = (jobType) => {
    switch (jobType) {
      case 'full-time': return 'text-blue-600 bg-blue-100';
      case 'part-time': return 'text-purple-600 bg-purple-100';
      case 'contract': return 'text-orange-600 bg-orange-100';
      case 'internship': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Bulk operations handlers
  const handleBulkStatusChange = async (jobIds, newStatus) => {
    setIsLoading(true);
    try {
      const isActive = newStatus === 'active';
      await jobService.bulkUpdateJobs(jobIds, { 
        job_status: newStatus,
        is_active: isActive
      });
      
      setJobs(prev => prev.map(job => 
        jobIds.includes(job.id) 
          ? { 
              ...job, 
              job_status: newStatus, 
              is_active: isActive,
              updated_at: new Date().toISOString() 
            }
          : job
      ));

      success(`${jobIds.length} jobs ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
      clearSelection();
      fetchStats(); // Refresh stats
    } catch (err) {
      error(`Bulk status update failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkDelete = async (jobIds) => {
    setIsLoading(true);
    try {
      await jobService.bulkDeleteJobs(jobIds);
      
      setJobs(prev => prev.filter(job => !jobIds.includes(job.id)));
      success(`${jobIds.length} jobs deleted successfully`);
      
      clearSelection();
      fetchStats(); // Refresh stats
    } catch (err) {
      error(`Bulk delete failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate expired jobs
  const expiredJobs = jobs.filter(job => 
    job.expiry_date && new Date(job.expiry_date) < new Date()
  ).length;

  return (
    <DashboardLayout title="Job Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Job Postings</h2>
            <p className="text-slate-600">Manage your company's job listings</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <FaDownload />
              Export
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              <FaPlus />
              Post New Job
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search jobs by title or description..."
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
              <option value="all">All Jobs ({stats.total})</option>
              <option value="active">Active ({stats.active})</option>
              <option value="inactive">Inactive ({stats.inactive})</option>
              <option value="draft">Draft ({stats.draft})</option>
              <option value="expired">Expired ({expiredJobs})</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Jobs</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
                <FaBriefcase className="text-white text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Jobs</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FaToggleOn className="text-green-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Applications</p>
                <p className="text-2xl font-bold text-blue-600">{stats.applications}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaUsers className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Draft Jobs</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.draft}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <FaFileAlt className="text-yellow-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && jobs.length === 0 && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading jobs...</p>
          </div>
        )}

        {/* Jobs List */}
        {!isLoading && (
          <div className="space-y-4">
            {/* Bulk Selection Header */}
            {filteredJobs.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = isIndeterminate;
                    }}
                    onChange={toggleAll}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    {selectedItems.length > 0 
                      ? `${selectedItems.length} of ${filteredJobs.length} selected`
                      : `Select all ${filteredJobs.length} jobs`
                    }
                  </span>
                </div>
              </div>
            )}

            {filteredJobs.map((job) => {
              const isExpired = job.expiry_date && new Date(job.expiry_date) < new Date();
              
              return (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Checkbox */}
                      <div className="flex items-center pt-1">
                        <input
                          type="checkbox"
                          checked={isSelected(job.id)}
                          onChange={() => toggleItem(job.id)}
                          className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                        />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-xl font-semibold text-slate-900">{job.job_title}</h3>
                            <p className="text-sm text-slate-500">Job ID: #{job.id}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                              isExpired ? 'expired' : job.job_status
                            )}`}>
                              {isExpired ? 'Expired' : job.job_status.charAt(0).toUpperCase() + job.job_status.slice(1)}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getJobTypeColor(job.job_type)}`}>
                              {job.job_type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-slate-600 mb-4 line-clamp-2">{job.job_description}</p>
                        
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaDollarSign />
                            <span>${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaUsers />
                            <span>{job.vacancies} vacancy(s)</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaCalendar />
                            <span>Expires: {job.expiry_date ? new Date(job.expiry_date).toLocaleDateString() : 'No expiry'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaClock />
                            <span>Created: {new Date(job.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            onClick={() => handleEditJob(job)}
                            className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-800 border border-indigo-200 rounded-lg transition-colors"
                          >
                            <FaEdit />
                            Edit
                          </button>
                          
                          <button
                            onClick={() => handleToggleStatus(job.id)}
                            disabled={isLoading || isExpired}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
                              job.job_status === 'active' && !isExpired
                                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                          >
                            {job.job_status === 'active' && !isExpired ? <FaToggleOff /> : <FaToggleOn />}
                            {job.job_status === 'active' && !isExpired ? 'Deactivate' : 'Activate'}
                          </button>

                          <button
                            onClick={() => handleDeleteJob(job.id)}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <FaTrash />
                            Delete
                          </button>

                          <button
                            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                            onClick={() => {/* Navigate to applications */}}
                          >
                            <FaEye />
                            View Applications
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* No Results */}
        {!isLoading && filteredJobs.length === 0 && (
          <div className="text-center py-12">
            <FaBriefcase className="text-4xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No jobs found</h3>
            <p className="text-slate-600">
              {statusFilter === 'all' 
                ? 'No job postings available. Create your first job posting to get started.'
                : `No ${statusFilter} jobs found.`
              }
            </p>
          </div>
        )}

        {/* Create Job Modal */}
        {showCreateModal && (
          <EditModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSave={handleCreateJob}
            title="Post New Job"
            initialData={newJob}
            fields={jobFormFields}
            validationSchema={jobValidationSchema}
            isLoading={isLoading}
            size="lg"
          />
        )}

        {/* Edit Job Modal */}
        {showEditModal && selectedJob && (
          <EditModal
            isOpen={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setSelectedJob(null);
            }}
            onSave={handleSaveJob}
            title={`Edit "${selectedJob.job_title}"`}
            initialData={selectedJob}
            fields={jobFormFields}
            validationSchema={jobValidationSchema}
            isLoading={isLoading}
            size="lg"
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && jobToDelete && (
          <DeleteConfirmationModal
            isOpen={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
              setJobToDelete(null);
            }}
            onConfirm={confirmDeleteJob}
            title="Delete Job Posting"
            message={`Are you sure you want to permanently delete "${jobToDelete.job_title}"? This action cannot be undone.`}
            itemName={jobToDelete.job_title}
            itemType="job"
            isLoading={isLoading}
            dangerLevel="medium"
          />
        )}

        {/* Export Modal */}
        <ExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          exportType="jobs"
          title="Export Job Data"
          availableFilters={{ clientId: user.id }}
          onExport={(result) => {
            success(`Job data exported successfully: ${result.filename}`);
          }}
        />

        {/* Bulk Operations Bar */}
        <BulkOperationsBar
          selectedItems={selectedItems}
          onClearSelection={clearSelection}
          onBulkDelete={handleBulkDelete}
          onBulkStatusChange={handleBulkStatusChange}
          entityType="job"
          isLoading={isLoading}
        />
      </div>
    </DashboardLayout>
  );
};

export default ClientJobs;