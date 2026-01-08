import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import EditModal from '../components/forms/EditModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import BulkOperationsBar from '../components/ui/BulkOperationsBar';
import ExportModal from '../components/ui/ExportModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useCRUD } from '../hooks/useCRUD';
import { useBulkSelection } from '../hooks/useBulkSelection';
import { 
  FaBriefcase, FaPlus, FaEye, FaEdit, FaTrash, FaSearch,
  FaMapMarkerAlt, FaDollarSign, FaUsers, FaCalendar, FaToggleOn, FaToggleOff, FaDownload
} from 'react-icons/fa';
import { getJobsByClient, mockData } from '../data/mockData';
import { jobFormFields } from '../config/formFields';
import { jobValidationSchema } from '../utils/validation';

const ClientJobs = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const { create, update, remove, bulkUpdate, bulkDelete, isLoading } = useCRUD('job', user);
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
  const [newJob, setNewJob] = useState({
    title: '',
    description: '',
    requirements: '',
    salary_min: '',
    salary_max: '',
    job_type: 'full-time',
    location_id: 1,
    category_id: 1,
    status: 'active'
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

  useEffect(() => {
    const clientJobs = getJobsByClient(user.id);
    setJobs(clientJobs);
    setFilteredJobs(clientJobs);
  }, [user.id]);

  useEffect(() => {
    let filtered = jobs;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(job => job.status === statusFilter);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredJobs(filtered);
  }, [jobs, statusFilter, searchTerm]);

  const handleCreateJob = async (formData) => {
    try {
      const jobData = {
        ...formData,
        client_id: user.id,
        salary_min: parseInt(formData.salary_min),
        salary_max: parseInt(formData.salary_max),
        posted_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };
      
      const newJobRecord = await create(jobData);
      setJobs(prev => [newJobRecord, ...prev]);
      setShowCreateModal(false);
      setNewJob({
        title: '',
        description: '',
        requirements: '',
        salary_min: '',
        salary_max: '',
        job_type: 'full-time',
        location_id: 1,
        category_id: 1,
        status: 'active'
      });
      success('Job posted successfully!');
    } catch (err) {
      error(`Failed to create job: ${err.message}`);
      throw err;
    }
  };

  const handleEditJob = (job) => {
    setSelectedJob(job);
    setShowEditModal(true);
  };

  const handleSaveJob = async (formData) => {
    try {
      const jobData = {
        ...formData,
        salary_min: parseInt(formData.salary_min),
        salary_max: parseInt(formData.salary_max),
      };
      
      await update(selectedJob.id, jobData);
      
      setJobs(prev => prev.map(job => 
        job.id === selectedJob.id 
          ? { ...job, ...jobData, updated_at: new Date().toISOString() }
          : job
      ));

      success('Job updated successfully!');
      setShowEditModal(false);
      setSelectedJob(null);
    } catch (err) {
      error(`Failed to update job: ${err.message}`);
      throw err;
    }
  };

  const handleToggleStatus = async (jobId) => {
    try {
      const job = jobs.find(j => j.id === jobId);
      const newStatus = job.status === 'active' ? 'inactive' : 'active';
      
      await update(jobId, { status: newStatus });
      
      setJobs(prev => prev.map(job => 
        job.id === jobId 
          ? { ...job, status: newStatus, updated_at: new Date().toISOString() }
          : job
      ));

      success(`Job ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
    } catch (err) {
      error(`Failed to update job status: ${err.message}`);
    }
  };

  const handleDeleteJob = async (jobId) => {
    const job = jobs.find(j => j.id === jobId);
    setJobToDelete(job);
    setShowDeleteModal(true);
  };

  const confirmDeleteJob = async () => {
    if (!jobToDelete) return;

    try {
      await remove(jobToDelete.id);
      setJobs(prev => prev.filter(job => job.id !== jobToDelete.id));
      success('Job deleted successfully!');
    } catch (err) {
      error(`Failed to delete job: ${err.message}`);
      throw err;
    }
  };

  const getJobDeleteAssociatedData = (job) => {
    const applications = mockData.job_applications.filter(app => app.job_id === job.id);
    const associated = [];
    
    if (applications.length > 0) {
      associated.push(`${applications.length} job application(s)`);
    }
    
    return { associated, hasApplications: applications.length > 0 };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-red-600 bg-red-100';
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
    try {
      const result = await bulkUpdate(jobIds, { status: newStatus });
      
      setJobs(prev => prev.map(job => 
        jobIds.includes(job.id) 
          ? { ...job, status: newStatus, updated_at: new Date().toISOString() }
          : job
      ));

      success(`${result.summary} - Status updated to ${newStatus}`);
      clearSelection();
    } catch (err) {
      error(`Bulk status update failed: ${err.message}`);
    }
  };

  const handleBulkDelete = async (jobIds) => {
    try {
      const result = await bulkDelete(jobIds);
      
      setJobs(prev => prev.filter(job => !jobIds.includes(job.id)));
      
      if (result.failed.length > 0) {
        error(`${result.failed.length} jobs could not be deleted`);
      }
      
      if (result.successful.length > 0) {
        success(`${result.successful.length} jobs deleted successfully`);
      }
      
      clearSelection();
    } catch (err) {
      error(`Bulk delete failed: ${err.message}`);
    }
  };

  const statusCounts = {
    all: jobs.length,
    active: jobs.filter(j => j.status === 'active').length,
    inactive: jobs.filter(j => j.status === 'inactive').length,
    expired: jobs.filter(j => new Date(j.expires_at) < new Date()).length
  };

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
              <option value="all">All Jobs ({statusCounts.all})</option>
              <option value="active">Active ({statusCounts.active})</option>
              <option value="inactive">Inactive ({statusCounts.inactive})</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Jobs</p>
                <p className="text-2xl font-bold text-slate-900">{statusCounts.all}</p>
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
                <p className="text-2xl font-bold text-green-600">{statusCounts.active}</p>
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
                <p className="text-2xl font-bold text-blue-600">
                  {mockData.job_applications.filter(app => {
                    const job = mockData.jobs.find(j => j.id === app.job_id);
                    return job && job.client_id === user.id;
                  }).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaUsers className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">This Month</p>
                <p className="text-2xl font-bold text-purple-600">
                  {jobs.filter(j => new Date(j.created_at).getMonth() === new Date().getMonth()).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <FaCalendar className="text-purple-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Jobs List */}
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
            const location = mockData.locations.find(l => l.id === job.location_id);
            const category = mockData.job_categories.find(c => c.id === job.category_id);
            const applications = mockData.job_applications.filter(app => app.job_id === job.id);
            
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
                        <h3 className="text-xl font-semibold text-slate-900">{job.title}</h3>
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getJobTypeColor(job.job_type)}`}>
                            {job.job_type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-slate-600 mb-4 line-clamp-2">{job.description}</p>
                      
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaMapMarkerAlt />
                          <span>{location ? `${location.city}, ${location.state}` : 'Location TBD'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaDollarSign />
                          <span>${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaUsers />
                          <span>{applications.length} applications</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaCalendar />
                          <span>Posted {new Date(job.posted_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEditJob(job)}
                          className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-800 border border-indigo-200 rounded-lg transition-colors"
                        >
                          <FaEdit />
                          Edit
                        </button>
                        
                        <button
                          onClick={() => handleToggleStatus(job.id)}
                          disabled={isLoading}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
                            job.status === 'active' 
                              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {job.status === 'active' ? <FaToggleOff /> : <FaToggleOn />}
                          {job.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          onClick={() => handleDeleteJob(job.id)}
                          disabled={isLoading}
                          className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <FaTrash />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* No Results */}
        {filteredJobs.length === 0 && (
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
            title={`Edit "${selectedJob.title}"`}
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
            message={`Are you sure you want to permanently delete "${jobToDelete.title}"? This action cannot be undone.`}
            itemName={jobToDelete.title}
            itemType="job"
            associatedData={getJobDeleteAssociatedData(jobToDelete).associated}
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