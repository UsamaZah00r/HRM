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
import { candidateAPI } from '../services/api'; // Import the API

const JobDetail = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resume: null
  });

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        
        // You'll need to implement a public job detail endpoint
        // For now, we'll fetch all jobs and find the specific one
        const jobsResponse = await candidateAPI.getJobs({});
        
        if (jobsResponse.success) {
          const foundJob = jobsResponse.data.find(j => j.id === parseInt(jobId));
          
          if (foundJob) {
            setJob(foundJob);
            
            // Check if user has already applied
            if (user?.id) {
              const applicationsResponse = await candidateAPI.getApplications();
              if (applicationsResponse.success) {
                const existingApplication = applicationsResponse.data?.find(app => 
                  app.job_id === parseInt(jobId)
                );
                
                if (existingApplication) {
                  setHasApplied(true);
                  setApplicationStatus(existingApplication.status);
                }
              }
            }
            
            // Check if job is saved
            const savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
            setIsSaved(savedJobs.includes(parseInt(jobId)));
          }
        }
      } catch (err) {
        error('Failed to load job details. Please try again.');
        console.error('Error fetching job details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [jobId, user, error]);

  const handleApply = () => {
    if (!user) {
      error('Please login to apply for this job');
      navigate('/login');
      return;
    }

    if (hasApplied) {
      navigate('/candidate/applications');
      return;
    }
    
    setShowApplicationModal(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    
    try {
      const response = await candidateAPI.applyForJob(jobId, {
        cover_letter: applicationData.coverLetter,
        // You'll need to handle file upload separately
      });
      
      if (response.success) {
        setHasApplied(true);
        setApplicationStatus('applied');
        success('Application submitted successfully!');
        setShowApplicationModal(false);
        navigate('/candidate/applications');
      } else {
        error(response.message || 'Failed to submit application');
      }
    } catch (err) {
      error('Failed to submit application. Please try again.');
      console.error('Error submitting application:', err);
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
        // await candidateAPI.saveJob(jobId); // You'll need to implement this
        success('Job saved to your favorites');
      } else {
        const index = savedJobs.indexOf(parseInt(jobId));
        if (index > -1) {
          savedJobs.splice(index, 1);
        }
        // await candidateAPI.unsaveJob(jobId); // You'll need to implement this
        success('Job removed from saved jobs');
      }
      localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
    } catch (err) {
      error('Failed to update saved status');
      console.error('Error saving job:', err);
    }
  };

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

  const getJobTypeColor = (type) => {
    switch (type) {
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

  const formatLocation = (job) => {
    if (job.location) return job.location;
    if (job.location_name) return job.location_name;
    if (job.locations?.[0]) {
      const loc = job.locations[0];
      if (typeof loc === 'string') return loc;
      if (loc.city_name && loc.country_name) return `${loc.city_name}, ${loc.country_name}`;
      if (loc.city_name) return loc.city_name;
      if (loc.country_name) return loc.country_name;
    }
    return 'Remote';
  };

  const formatCategory = (job) => {
    if (job.category_name) return job.category_name;
    if (job.categories?.[0]) {
      const cat = job.categories[0];
      if (typeof cat === 'string') return cat;
      if (cat.category_name) return cat.category_name;
    }
    return 'General';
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
                    <span>{formatLocation(job)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaClock />
                    <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaDollarSign />
                    <span>{formatSalary(job.salary_min, job.salary_max)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getJobTypeColor(job.job_type)}`}>
                    {job.job_type?.replace('-', ' ').toUpperCase() || 'FULL-TIME'}
                  </span>
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
                    {formatCategory(job)}
                  </span>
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
          {hasApplied ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${getStatusColor(applicationStatus)}`}>
                  <FaCheckCircle />
                  Application {applicationStatus?.charAt(0).toUpperCase() + applicationStatus?.slice(1)}
                </span>
                <button
                  onClick={() => navigate('/candidate/applications')}
                  className="px-6 py-2 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
                >
                  View Application
                </button>
              </div>
              <p className="text-sm text-slate-600">
                You have already applied to this position. Click "View Application" to see your application status.
              </p>
            </div>
          ) : (
            <button
              onClick={handleApply}
              className="w-full sm:w-auto px-8 py-4 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold text-lg"
            >
              Apply for this Job
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Description */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Job Description</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed mb-4">
                  {job.job_description || job.description || 'No description available'}
                </p>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Requirements</h2>
              <div className="prose prose-slate max-w-none">
                {job.experience_required && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-slate-800 mb-2">Experience Required:</h3>
                    <p className="text-slate-700">{job.experience_required}</p>
                  </div>
                )}
                
                {job.education_required && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-slate-800 mb-2">Education Required:</h3>
                    <p className="text-slate-700">{job.education_required}</p>
                  </div>
                )}
                
                {(job.skills && job.skills.length > 0) && (
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-2">Skills:</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {job.skills.map((skill, index) => (
                        <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {typeof skill === 'string' ? skill : skill.skill_name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Benefits */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Benefits & Perks</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {job.employment_mode && (
                  <div className="flex items-center gap-3">
                    <FaCheckCircle className="text-green-500" />
                    <span className="text-slate-700 capitalize">{job.employment_mode.replace('-', ' ')} work</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Competitive Salary</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Professional Development</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Health Benefits</span>
                </div>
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
                    {formatLocation(job)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Category</div>
                  <div className="font-medium text-slate-900">
                    {formatCategory(job)}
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
                    {job.expiry_date ? new Date(job.expiry_date).toLocaleDateString() : 'Not specified'}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Apply Info */}
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <FaInfoCircle />
                Quick Apply Info
              </h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>• This job accepts quick applications</li>
                <li>• Resume upload is optional but recommended</li>
                <li>• You'll hear back within 5-7 business days</li>
                <li>• You can track your application status</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Application Modal */}
        {showApplicationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Apply for {job.job_title || job.title}</h2>
              
              <form onSubmit={handleSubmitApplication} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Cover Letter</label>
                  <textarea
                    value={applicationData.coverLetter}
                    onChange={(e) => setApplicationData(prev => ({ ...prev, coverLetter: e.target.value }))}
                    rows={6}
                    placeholder="Write a compelling cover letter explaining why you're the perfect fit for this role..."
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Resume (Optional)</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setApplicationData(prev => ({ ...prev, resume: e.target.files[0] }))}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer">
                      <div className="text-slate-500 mb-2">Click to upload your resume</div>
                      <div className="text-sm text-slate-400">PDF, DOC, or DOCX (Max 5MB)</div>
                    </label>
                  </div>
                  {applicationData.resume && (
                    <p className="mt-2 text-sm text-green-600">
                      Selected: {applicationData.resume.name}
                    </p>
                  )}
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <FaExclamationTriangle className="text-yellow-600 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <strong>Important:</strong> Your application will be sent directly to the hiring manager. Make sure your information is accurate and complete.
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
                  >
                    Submit Application
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowApplicationModal(false)}
                    className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default JobDetail;