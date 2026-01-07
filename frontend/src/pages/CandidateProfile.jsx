import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { 
  FaUser, FaEdit, FaSave, FaTimes, FaPlus, FaTrash, 
  FaGraduationCap, FaBriefcase, FaProjectDiagram, FaUsers,
  FaCreditCard, FaCar, FaCheck, FaExclamationTriangle
} from 'react-icons/fa';
import {
  getCandidatePersonalInfo,
  getCandidateFamilyInfo,
  getCandidateBankInfo,
  getCandidateVehicleInfo,
  getCandidateEducation,
  getCandidateExperiences,
  getCandidateProjects,
  getCandidateSkills
} from '../data/mockData';

const CandidateProfile = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [editMode, setEditMode] = useState({});
  const [profileData, setProfileData] = useState({
    personal: null,
    family: null,
    bank: null,
    vehicle: null,
    education: [],
    experience: [],
    projects: [],
    skills: []
  });

  useEffect(() => {
    if (user?.id) {
      // Load all profile data
      setProfileData({
        personal: getCandidatePersonalInfo(user.id),
        family: getCandidateFamilyInfo(user.id),
        bank: getCandidateBankInfo(user.id),
        vehicle: getCandidateVehicleInfo(user.id),
        education: getCandidateEducation(user.id),
        experience: getCandidateExperiences(user.id),
        projects: getCandidateProjects(user.id),
        skills: getCandidateSkills(user.id)
      });
    }
  }, [user]);

  const toggleEditMode = (section) => {
    setEditMode(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const calculateProfileCompletion = () => {
    let completed = 0;
    let total = 8;

    if (user?.first_name && user?.last_name && user?.email && user?.phone) completed++;
    if (profileData.personal) completed++;
    if (profileData.family) completed++;
    if (profileData.bank) completed++;
    if (profileData.vehicle) completed++;
    if (profileData.education.length > 0) completed++;
    if (profileData.experience.length > 0) completed++;
    if (profileData.projects.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: FaUser },
    { id: 'family', label: 'Family Info', icon: FaUsers },
    { id: 'education', label: 'Education', icon: FaGraduationCap },
    { id: 'experience', label: 'Experience', icon: FaBriefcase },
    { id: 'projects', label: 'Projects', icon: FaProjectDiagram },
    { id: 'bank', label: 'Bank Info', icon: FaCreditCard },
    { id: 'vehicle', label: 'Vehicle Info', icon: FaCar }
  ];

  const renderPersonalInfo = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Personal Information</h3>
        <button
          onClick={() => toggleEditMode('personal')}
          className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {editMode.personal ? <FaTimes /> : <FaEdit />}
          {editMode.personal ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">First Name</label>
          <input
            type="text"
            value={user?.first_name || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
          <input
            type="text"
            value={user?.last_name || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
          <input
            type="tel"
            value={user?.phone || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Date of Birth</label>
          <input
            type="date"
            value={profileData.personal?.date_of_birth || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">CNIC Number</label>
          <input
            type="text"
            value={profileData.personal?.cnic_no || ''}
            disabled={!editMode.personal}
            placeholder="12345-6789012-3"
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
          <input
            type="text"
            value={profileData.personal?.city || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Country</label>
          <input
            type="text"
            value={profileData.personal?.country || ''}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      </div>

      {editMode.personal && (
        <div className="mt-6 flex gap-3">
          <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <FaSave />
            Save Changes
          </button>
          <button
            onClick={() => toggleEditMode('personal')}
            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );

  const renderFamilyInfo = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Family Information</h3>
        <button
          onClick={() => toggleEditMode('family')}
          className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {editMode.family ? <FaTimes /> : <FaEdit />}
          {editMode.family ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <h4 className="font-semibold text-slate-900 mb-4">Father's Information</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Name</label>
              <input
                type="text"
                value={profileData.family?.father_name || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Contact</label>
              <input
                type="tel"
                value={profileData.family?.father_contact_no || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Occupation</label>
              <input
                type="text"
                value={profileData.family?.father_occupation || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's CNIC</label>
              <input
                type="text"
                value={profileData.family?.father_cnic_no || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-slate-900 mb-4">Mother's Information</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Name</label>
              <input
                type="text"
                value={profileData.family?.mother_name || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Contact</label>
              <input
                type="tel"
                value={profileData.family?.mother_contact_no || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Occupation</label>
              <input
                type="text"
                value={profileData.family?.mother_occupation || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's CNIC</label>
              <input
                type="text"
                value={profileData.family?.mother_cnic_no || ''}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
          </div>
        </div>
      </div>

      {editMode.family && (
        <div className="mt-6 flex gap-3">
          <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <FaSave />
            Save Changes
          </button>
          <button
            onClick={() => toggleEditMode('family')}
            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );

  const renderEducation = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Education</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          <FaPlus />
          Add Education
        </button>
      </div>

      <div className="space-y-4">
        {profileData.education.map((edu, index) => (
          <div key={edu.id} className="p-4 border border-slate-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-slate-900">{edu.class}</h4>
                <p className="text-slate-600">{edu.institute_name}</p>
                <p className="text-sm text-slate-500">
                  {new Date(edu.start_date).getFullYear()} - {new Date(edu.end_date).getFullYear()}
                </p>
                <p className="text-sm text-slate-500">
                  Marks: {edu.marks_obtained}/{edu.total_marks}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <FaEdit />
                </button>
                <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                  <FaTrash />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderExperience = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Work Experience</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          <FaPlus />
          Add Experience
        </button>
      </div>

      <div className="space-y-4">
        {profileData.experience.map((exp, index) => (
          <div key={exp.id} className="p-4 border border-slate-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-slate-900">{exp.job_title}</h4>
                <p className="text-slate-600">{exp.company_name}</p>
                <p className="text-sm text-slate-500">{exp.location}</p>
                <p className="text-sm text-slate-500">
                  {new Date(exp.start_date).toLocaleDateString()} - 
                  {exp.is_current_job ? ' Present' : ` ${new Date(exp.end_date).toLocaleDateString()}`}
                </p>
                <p className="text-sm text-slate-600 mt-2">{exp.description}</p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <FaEdit />
                </button>
                <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                  <FaTrash />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProjects = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Projects</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          <FaPlus />
          Add Project
        </button>
      </div>

      <div className="space-y-4">
        {profileData.projects.map((project, index) => (
          <div key={project.id} className="p-4 border border-slate-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-slate-900">{project.project_title}</h4>
                {project.project_url && (
                  <a href={project.project_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-sm">
                    View Project →
                  </a>
                )}
                <p className="text-sm text-slate-500 mt-1">
                  {new Date(project.start_date).toLocaleDateString()} - {new Date(project.end_date).toLocaleDateString()}
                </p>
                <p className="text-sm text-slate-600 mt-2">{project.description}</p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <FaEdit />
                </button>
                <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                  <FaTrash />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBankInfo = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Bank Information</h3>
        <button
          onClick={() => toggleEditMode('bank')}
          className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {editMode.bank ? <FaTimes /> : <FaEdit />}
          {editMode.bank ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Account Title</label>
          <input
            type="text"
            value={profileData.bank?.account_title || ''}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Bank Name</label>
          <input
            type="text"
            value={profileData.bank?.bank_name || ''}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Account Number</label>
          <input
            type="text"
            value={profileData.bank?.bank_account_no || ''}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Branch Code</label>
          <input
            type="text"
            value={profileData.bank?.branch_code || ''}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">Bank Address</label>
          <textarea
            value={profileData.bank?.bank_address || ''}
            disabled={!editMode.bank}
            rows={3}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      </div>

      {editMode.bank && (
        <div className="mt-6 flex gap-3">
          <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <FaSave />
            Save Changes
          </button>
          <button
            onClick={() => toggleEditMode('bank')}
            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );

  const renderVehicleInfo = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Vehicle Information</h3>
        <button
          onClick={() => toggleEditMode('vehicle')}
          className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {editMode.vehicle ? <FaTimes /> : <FaEdit />}
          {editMode.vehicle ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Vehicle Type</label>
          <select
            value={profileData.vehicle?.vehicle_type || ''}
            disabled={!editMode.vehicle}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          >
            <option value="">Select Vehicle Type</option>
            <option value="Car">Car</option>
            <option value="Motorcycle">Motorcycle</option>
            <option value="Bicycle">Bicycle</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Vehicle Number</label>
          <input
            type="text"
            value={profileData.vehicle?.vehicle_no || ''}
            disabled={!editMode.vehicle}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">License Number</label>
          <input
            type="text"
            value={profileData.vehicle?.license_no || ''}
            disabled={!editMode.vehicle}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      </div>

      {editMode.vehicle && (
        <div className="mt-6 flex gap-3">
          <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <FaSave />
            Save Changes
          </button>
          <button
            onClick={() => toggleEditMode('vehicle')}
            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'personal':
        return renderPersonalInfo();
      case 'family':
        return renderFamilyInfo();
      case 'education':
        return renderEducation();
      case 'experience':
        return renderExperience();
      case 'projects':
        return renderProjects();
      case 'bank':
        return renderBankInfo();
      case 'vehicle':
        return renderVehicleInfo();
      default:
        return renderPersonalInfo();
    }
  };

  const completionPercentage = calculateProfileCompletion();

  return (
    <DashboardLayout title="My Profile">
      <div className="space-y-6">
        {/* Profile Completion Banner */}
        <div className="gradient-primary rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Profile Completion</h2>
              <p className="opacity-90">Complete your profile to get better job matches</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{completionPercentage}%</div>
              <div className="text-sm opacity-90">Complete</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-white/20 rounded-full h-3">
              <div 
                className="bg-white h-3 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="border-b border-slate-200">
            <nav className="flex overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Icon />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    </DashboardLayout>
  );
};

export default CandidateProfile;