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
import { mockData } from '../data/mockData';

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
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resume: null
  });

  useEffect(() => {
    // Find the job by ID
    const foundJob = mockData.jobs.find(j => j.id === parseInt(jobId));
    if (foundJob) {
      // Enhance job with additional data
      const category = mockData.job_categories.find(cat => cat.id === foundJob.category_id);
      const location = mockData.locations.find(loc => loc.id === foundJob.location_id);
      const client = mockData.clients.find(client => client.id === foundJob.client_id);
      
      const enhancedJob = {
        ...foundJob,
        category_name: category?.name || 'General',
        location_name: location ? `${location.city}, ${location.state}` : 'Remote',
        company_name: client?.company_name || 'Company'
      };
      
      setJob(enhancedJob);
      setCompany(client);

      // Check if user has already applied
      if (user?.id) {
        const existingApplication = mockData.job_applications.find(app => 
          app.job_id === parseInt(jobId) && app.candidate_id === user.id
        );
        
        if (existingApplication) {
          setHasApplied(true);
          setApplicationStatus(existingApplication.status);
        }
      }
    }
  }, [jobId, user]);

  const handleApply = () => {
    if (hasApplied) {
      // Navigate to applications page to view application
      navigate('/candidate/applications');
      return;
    }
    setShowApplicationModal(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    
    try {
      // Check if already applied
      const existingApplication = mockData.job_applications.find(app => 
        app.job_id === parseInt(jobId) && app.candidate_id === user.id
      );
      
      if (existingApplication) {
        error('You have already applied to this job');
        setShowApplicationModal(false);
        return;
      }

      // Create new application
      const newApplication = {
        id: Date.now(),
        job_id: parseInt(jobId),
        candidate_id: user.id,
        status: 'applied',
        cover_letter: applicationData.coverLetter,
        applied_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Add to mock data
      mockData.job_applications.push(newApplication);
      
      // Update local state
      setHasApplied(true);
      setApplicationStatus('applied');
      
      success('Application submitted successfully!');
      setShowApplicationModal(false);
      navigate('/candidate/applications');
    } catch (err) {
      error('Failed to submit application. Please try again.');
    }
  };

  const toggleSaveJob = () => {
    setIsSaved(!isSaved);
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
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
                {job.company_name[0]}
              </div>
              
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{job.title}</h1>
                <p className="text-xl text-slate-600 mb-4">{job.company_name}</p>
                
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaMapMarkerAlt />
                    <span>{job.location_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaClock />
                    <span>Posted {new Date(job.posted_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <FaDollarSign />
                    <span>${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getJobTypeColor(job.job_type)}`}>
                    {job.job_type.replace('-', ' ').toUpperCase()}
                  </span>
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
                    {job.category_name}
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
              <button className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <FaShare />
              </button>
              <button className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <FaFlag />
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
                <p className="text-slate-700 leading-relaxed mb-4">{job.description}</p>
                <p className="text-slate-700 leading-relaxed">
                  We are looking for a talented professional to join our growing team. This role offers excellent 
                  opportunities for career growth and the chance to work with cutting-edge technologies in a 
                  collaborative environment.
                </p>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Requirements</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed mb-4">{job.requirements}</p>
                <ul className="list-disc list-inside space-y-2 text-slate-700">
                  <li>Strong communication and teamwork skills</li>
                  <li>Ability to work in a fast-paced environment</li>
                  <li>Problem-solving mindset and attention to detail</li>
                  <li>Willingness to learn and adapt to new technologies</li>
                </ul>
              </div>
            </div>

            {/* Benefits */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Benefits & Perks</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Health Insurance</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Flexible Working Hours</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Remote Work Options</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Professional Development</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Paid Time Off</span>
                </div>
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-slate-700">Performance Bonuses</span>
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
                  <div className="font-medium text-slate-900 capitalize">{job.job_type.replace('-', ' ')}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Salary Range</div>
                  <div className="font-medium text-slate-900">${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Location</div>
                  <div className="font-medium text-slate-900">{job.location_name}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Category</div>
                  <div className="font-medium text-slate-900">{job.category_name}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Vacancies</div>
                  <div className="font-medium text-slate-900">{job.vacancies || 1} position(s)</div>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">Application Deadline</div>
                  <div className="font-medium text-slate-900">{new Date(job.expiry_date).toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            {/* Company Info */}
            {company && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">About Company</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
                      {company.company_name[0]}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{company.company_name}</div>
                      <div className="text-sm text-slate-500">{company.business_type}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-500 mb-1">Company Size</div>
                    <div className="font-medium text-slate-900">{company.employees_count} employees</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-500 mb-1">Location</div>
                    <div className="font-medium text-slate-900">{company.address}</div>
                  </div>
                  {company.is_verified && (
                    <div className="flex items-center gap-2 text-green-600">
                      <FaCheckCircle />
                      <span className="text-sm font-medium">Verified Company</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Application Tips */}
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <FaInfoCircle />
                Application Tips
              </h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>• Tailor your resume to match the job requirements</li>
                <li>• Write a compelling cover letter</li>
                <li>• Highlight relevant experience and skills</li>
                <li>• Research the company before applying</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Application Modal */}
        {showApplicationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Apply for {job.title}</h2>
              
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
                  <label className="block text-sm font-medium text-slate-700 mb-2">Resume</label>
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
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <FaExclamationTriangle className="text-yellow-600 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <strong>Note:</strong> This is a demo application. In a real system, your application would be submitted to the company's HR team.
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