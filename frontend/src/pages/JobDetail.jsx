import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaArrowLeft, FaMapMarkerAlt, FaClock, FaDollarSign, FaBuilding,
  FaUsers, FaCalendarAlt, FaHeart, FaRegHeart, FaShare, FaFlag,
  FaCheckCircle, FaExclamationTriangle, FaInfoCircle
} from 'react-icons/fa';
import { candidateAPI } from '../services/api';

const JobDetail = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [job, setJob] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        
        // Fetch specific job details
        const jobResponse = await candidateAPI.getJob(jobId);
        
        if (jobResponse.success) {
          const jobData = jobResponse.data;
          setJob(jobData);
          
          // Set application status if user has applied
          if (jobData.has_applied) {
            setHasApplied(true);
            setApplicationStatus(jobData.application_status || 'pending');
          }
          
          // Check if job is saved
          const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
          setIsSaved(savedJobs.includes(parseInt(jobId)));
        }
      } catch (err) {
        console.error('Error fetching job details:', err);
        error('Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchJobDetails();
    }
  }, [jobId, user, error]);

  const handleApply = async () => {
    if (!user) {
      error('Please login to apply for this job');
      navigate('/login');
      return;
    }

    if (hasApplied) {
      navigate('/candidate/applications');
      return;
    }

    try {
      setApplying(true);
      const response = await candidateAPI.applyForJob(jobId);
      
      if (response.success) {
        setHasApplied(true);
        setApplicationStatus('pending');
        success('Application submitted successfully!');
        
        // Update job data to reflect application
        setJob(prev => ({
          ...prev,
          has_applied: true,
          application_status: 'pending'
        }));
      } else {
        // Check if already applied
        if (response.message.includes('Already applied')) {
          setHasApplied(true);
          setApplicationStatus(response.data?.status || 'pending');
          setJob(prev => ({
            ...prev,
            has_applied: true,
            application_status: response.data?.status || 'pending'
          }));
          error('You have already applied for this job');
        } else {
          error(response.message || 'Failed to submit application');
        }
      }
    } catch (err) {
      console.error('Error applying for job:', err);
      error('Failed to submit application. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  const toggleSaveJob = async () => {
    try {
      const newSaved = !isSaved;
      setIsSaved(newSaved);
      
      // Update localStorage
      const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
      if (newSaved) {
        savedJobs.push(parseInt(jobId));
        success('Job saved to your favorites');
      } else {
        const index = savedJobs.indexOf(parseInt(jobId));
        if (index > -1) {
          savedJobs.splice(index, 1);
        }
        success('Job removed from saved jobs');
      }
      localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
    } catch (err) {
      error('Failed to update saved status');
      console.error('Error saving job:', err);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'shortlisted': return 'bg-purple-100 text-purple-800';
      case 'interview': return 'bg-blue-100 text-blue-800';
      case 'hired': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `From $${min.toLocaleString()}`;
    if (max) return `Up to $${max.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <DashboardLayout title="Job Details">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout title="Job Details">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Job not found</h3>
            <p className="text-slate-600 mb-4">The job you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate('/candidate/jobs')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Job Details">
      <div className="space-y-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/candidate/jobs')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
        >
          <FaArrowLeft />
          Back to Jobs
        </button>

        {/* Job Header */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              {/* Company Logo */}
              <div className="w-20 h-20 gradient-primary rounded-xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {job.company_name?.[0] || 'C'}
              </div>
              
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  {job.job_title || job.title}
                </h1>
                <p className="text-xl text-slate-600 mb-4">
                  {job.company_name || 'Company'}
                </p>
                
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaMapMarkerAlt />
                    <span>{job.location || 'Remote'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaClock />
                    <span>Posted {formatDate(job.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaDollarSign />
                    <span>{formatSalary(job.salary_min, job.salary_max)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaUsers />
                    <span>{job.total_applicants || 0} applicants</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getJobTypeColor(job.job_type)}`}>
                    {job.job_type?.replace('-', ' ').toUpperCase() || 'FULL-TIME'}
                  </span>
                  {hasApplied && (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(applicationStatus)}`}>
                      {applicationStatus?.toUpperCase() || 'APPLIED'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleSaveJob}
                className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                title={isSaved ? 'Remove from saved' : 'Save job'}
              >
                {isSaved ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  success('Link copied to clipboard');
                }}
                className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                title="Share job"
              >
                <FaShare />
              </button>
            </div>
          </div>

          {/* Apply Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {hasApplied ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${getStatusColor(applicationStatus)}`}>
                    <FaCheckCircle />
                    {applicationStatus ? applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1) : 'Applied'}
                  </span>
                  <button
                    onClick={() => navigate('/candidate/applications')}
                    className="px-6 py-2 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
                  >
                    View All Applications
                  </button>
                </div>
                <p className="text-sm text-slate-600">
                  You have already applied to this position. Click "View All Applications" to see your application status.
                </p>
              </div>
            ) : (
              <>
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="w-full sm:w-auto px-8 py-4 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold text-lg disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {applying ? 'Applying...' : 'Apply Now'}
                </button>
                <p className="text-sm text-slate-600">
                  One-click apply - No cover letter or resume upload required!
                </p>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Description */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Job Description</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                  {job.job_description || job.description || 'No description available'}
                </p>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Requirements</h2>
              <div className="prose prose-slate max-w-none">
                {job.requirements && (
                  <div className="mb-4">
                    <p className="text-slate-700 whitespace-pre-line">{job.requirements}</p>
                  </div>
                )}
                
                {job.responsibilities && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-slate-800 mb-2">Responsibilities:</h3>
                    <p className="text-slate-700 whitespace-pre-line">{job.responsibilities}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Job Summary</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-slate-500 mb-1">Job Type</div>
                  <div className="font-medium text-slate-900 capitalize">
                    {job.job_type?.replace('-', ' ') || 'Full-time'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Salary Range</div>
                  <div className="font-medium text-slate-900">
                    {formatSalary(job.salary_min, job.salary_max)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Location</div>
                  <div className="font-medium text-slate-900">
                    {job.location || 'Remote'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Experience Required</div>
                  <div className="font-medium text-slate-900">
                    {job.experience_required || 'Not specified'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Education Required</div>
                  <div className="font-medium text-slate-900">
                    {job.education_required || 'Not specified'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Vacancies</div>
                  <div className="font-medium text-slate-900">
                    {job.vacancies || 1} position(s)
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Application Deadline</div>
                  <div className="font-medium text-slate-900">
                    {job.expiry_date ? formatDate(job.expiry_date) : 'Not specified'}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Apply Info */}
            <div className="bg-green-50 rounded-xl border border-green-200 p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
                <FaCheckCircle />
                One-Click Apply
              </h3>
              <ul className="space-y-2 text-sm text-green-800">
                <li>• Click "Apply Now" to submit instantly</li>
                <li>• No cover letter required</li>
                <li>• No resume upload needed</li>
                <li>• Application sent directly to employer</li>
                <li>• Track status in your Applications</li>
              </ul>
            </div>

            {/* Company Info */}
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">About the Company</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-bold">
                  {job.company_name?.[0] || 'C'}
                </div>
                <div>
                  <h4 className="font-medium text-blue-900">{job.company_name || 'Company'}</h4>
                  <p className="text-sm text-blue-700">Hiring Company</p>
                </div>
              </div>
              <p className="text-sm text-blue-800">
                This company is actively hiring through our platform. Your application will be reviewed directly by their hiring team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default JobDetail;