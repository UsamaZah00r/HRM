import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import EditModal from '../components/forms/EditModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { candidateAPI } from '../services/api';
import { 
  FaUser, FaEdit, FaSave, FaTimes, FaPlus, FaTrash, 
  FaGraduationCap, FaBriefcase, FaProjectDiagram, FaUsers,
  FaCreditCard, FaCar, FaCheck, FaExclamationTriangle,
  FaFilePdf, FaUpload, FaDownload
} from 'react-icons/fa';
import { 
  candidatePersonalFields, 
  experienceFormFields, 
  educationFormFields, 
  projectFormFields 
} from '../config/formFields';
import { 
  candidateValidationSchema, 
  experienceValidationSchema,
  educationValidationSchema,
  projectValidationSchema
} from '../utils/validation';

const CandidateProfile = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [activeTab, setActiveTab] = useState('personal');
  const [editMode, setEditMode] = useState({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cvFile, setCvFile] = useState(null);
  const [cvInfo, setCvInfo] = useState(null);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [profileData, setProfileData] = useState({
    basicInfo: null,
    personalInfo: null,
    familyInfo: null,
    bankInfo: null,
    vehicleInfo: null,
    education: [],
    experience: [],
    projects: [],
    skills: []
  });
  const [formData, setFormData] = useState({
    personal: {},
    family: {},
    bank: {},
    vehicle: {}
  });

  // Helper function to format date for HTML date input (YYYY-MM-DD)
  const formatDateForInput = (dateString) => {
    if (!dateString || dateString === 'null' || dateString === 'undefined') {
      return '';
    }
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return '';
      }
      
      // Format as YYYY-MM-DD for HTML date input
      return date.toISOString().split('T')[0];
    } catch (error) {
      console.warn('Error formatting date:', error);
      return '';
    }
  };

  // Load CV info
  const loadCVInfo = async () => {
    try {
      const response = await candidateAPI.getCVInfo();
      if (response.success) {
        setCvInfo(response.data);
      }
    } catch (err) {
      console.error('Load CV info error:', err);
      // Don't show error to user for this
    }
  };

  // Handle CV upload
  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      error('Only PDF and Word documents are allowed');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      error('File size must be less than 10MB');
      return;
    }

    setUploadingCV(true);
    try {
      const response = await candidateAPI.uploadCV(file);
      if (response.success) {
        success('CV uploaded successfully');
        await loadCVInfo(); // Reload CV info
      } else {
        error(response.message || 'Failed to upload CV');
      }
    } catch (err) {
      console.error('CV upload error:', err);
      error(err.response?.data?.message || 'Failed to upload CV');
    } finally {
      setUploadingCV(false);
      setCvFile(null);
    }
  };

  // Handle CV download
  const handleDownloadCV = async () => {
    try {
      const blob = await candidateAPI.downloadCV();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = cvInfo?.cv_original_name || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      success('Download started');
    } catch (err) {
      console.error('Download CV error:', err);
      error('Failed to download CV');
    }
  };

  // Handle CV delete
  const handleDeleteCV = async () => {
    if (!window.confirm('Are you sure you want to delete your CV? This action cannot be undone.')) return;
    
    try {
      const response = await candidateAPI.deleteCV();
      if (response.success) {
        success('CV deleted successfully');
        await loadCVInfo(); // Reload CV info
      } else {
        error(response.message || 'Failed to delete CV');
      }
    } catch (err) {
      console.error('Delete CV error:', err);
      error('Failed to delete CV');
    }
  };

  // Load complete profile data
  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      
      // Try to get complete profile first
      try {
        const response = await candidateAPI.getCompleteProfile();
        
        if (response.success) {
          setProfileData(response.data);
          
          // Initialize form data
          setFormData({
            personal: { 
              ...response.data.basicInfo, 
              ...response.data.personalInfo 
            },
            family: response.data.familyInfo || {},
            bank: response.data.bankInfo || {},
            vehicle: response.data.vehicleInfo || {}
          });
          return; // Success, exit early
        }
      } catch (completeProfileError) {
        console.warn('Complete profile failed, trying basic profile:', completeProfileError.message);
        
        // If complete profile fails, fall back to basic profile
        try {
          const basicResponse = await candidateAPI.getProfile();
          
          if (basicResponse.success) {
            // Map the basic response to our expected structure
            const basicData = basicResponse.data;
            setProfileData({
              basicInfo: basicData.basicInfo || user,
              personalInfo: basicData.personalInfo || null,
              familyInfo: null,
              bankInfo: null,
              vehicleInfo: null,
              education: basicData.education || [],
              experience: basicData.experience || [],
              projects: [],
              skills: basicData.skills || []
            });
            
            // Initialize form data
            setFormData({
              personal: { 
                ...user, 
                ...basicData.personalInfo 
              },
              family: {},
              bank: {},
              vehicle: {}
            });
            return;
          }
        } catch (basicProfileError) {
          console.error('Basic profile also failed:', basicProfileError.message);
          throw basicProfileError;
        }
      }
      
    } catch (err) {
      console.error('Error loading profile:', err);
      
      // Show user-friendly error message
      if (err.message.includes('timeout') || err.message.includes('DATABASE_TIMEOUT')) {
        error('Database connection timeout. Please check your internet connection and try again.');
      } else {
        error('Failed to load profile data. Please try again.');
      }
      
      // Set default empty state
      setProfileData({
        basicInfo: user || null,
        personalInfo: null,
        familyInfo: null,
        bankInfo: null,
        vehicleInfo: null,
        education: [],
        experience: [],
        projects: [],
        skills: []
      });
      
      setFormData({
        personal: user || {},
        family: {},
        bank: {},
        vehicle: {}
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadProfileData();
      loadCVInfo();
    }
  }, [user]);

  // Edit functionality methods (keep existing ones)
  const handleEditPersonalInfo = () => {
    const personalData = {
      ...profileData.basicInfo,
      ...profileData.personalInfo
    };
    setEditingItem(personalData);
    setEditingType('personal');
    setShowEditModal(true);
  };

  const handleAddExperience = () => {
    setEditingItem({
      job_title: '',
      company_name: '',
      location: '',
      start_date: '',
      end_date: '',
      is_current_job: false,
      description: ''
    });
    setEditingType('experience');
    setShowEditModal(true);
  };

  const handleEditExperience = (experience) => {
    setEditingItem(experience);
    setEditingType('experience');
    setShowEditModal(true);
  };

  const handleAddEducation = () => {
    setEditingItem({
      class: '',
      institute_name: '',
      start_date: '',
      end_date: '',
      marks_obtained: '',
      total_marks: ''
    });
    setEditingType('education');
    setShowEditModal(true);
  };

  const handleEditEducation = (education) => {
    setEditingItem(education);
    setEditingType('education');
    setShowEditModal(true);
  };

  const handleAddProject = () => {
    setEditingItem({
      project_title: '',
      project_url: '',
      start_date: '',
      end_date: '',
      description: ''
    });
    setEditingType('project');
    setShowEditModal(true);
  };

  const handleEditProject = (project) => {
    setEditingItem(project);
    setEditingType('project');
    setShowEditModal(true);
  };

  const handleSaveItem = async (formData) => {
    try {
      setIsLoading(true);
      
      if (editingType === 'personal') {
        // Update basic info - filter out undefined values
        const basicProfileData = {
          firstName: formData.firstName || formData.first_name,
          lastName: formData.lastName || formData.last_name,
          phone: formData.phone,
          currentDesignation: formData.currentDesignation || formData.current_designation,
          currentCompany: formData.currentCompany || formData.current_company,
          portfolioUrl: formData.portfolioUrl || formData.portfolio_url || '',
          linkedinUrl: formData.linkedinUrl || formData.linkedin_url || ''
        };
        
        // Remove undefined values
        Object.keys(basicProfileData).forEach(key => {
          if (basicProfileData[key] === undefined) {
            delete basicProfileData[key];
          }
        });
        
        await candidateAPI.updateBasicProfile(basicProfileData);
        
        // Update personal info - filter out undefined values and handle dates
        const personalInfoData = {
          dateOfBirth: formData.dateOfBirth || formData.date_of_birth || '',
          religion: formData.religion || '',
          cnicNo: formData.cnicNo || formData.cnic_no || '',
          cnicIssueDate: formData.cnicIssueDate || formData.cnic_issue_date || '',
          cnicExpiryDate: formData.cnicExpiryDate || formData.cnic_expiry_date || '',
          homeTown: formData.homeTown || formData.home_town || '',
          city: formData.city || '',
          country: formData.country || '',
          postalCode: formData.postalCode || formData.postal_code || ''
        };
        
        // Convert empty strings to null for date fields
        ['dateOfBirth', 'cnicIssueDate', 'cnicExpiryDate'].forEach(field => {
          if (personalInfoData[field] === '' || personalInfoData[field] === 'null' || personalInfoData[field] === 'undefined') {
            personalInfoData[field] = null;
          }
        });
        
        // Remove undefined values
        Object.keys(personalInfoData).forEach(key => {
          if (personalInfoData[key] === undefined) {
            delete personalInfoData[key];
          }
        });
        
        await candidateAPI.updatePersonalInfo(personalInfoData);
        
        success('Personal information updated successfully');
      } else if (editingType === 'experience') {
        // Handle date fields for experience
        const experienceData = { ...formData };
        ['start_date', 'end_date'].forEach(field => {
          if (experienceData[field] === '' || experienceData[field] === 'null' || experienceData[field] === 'undefined') {
            experienceData[field] = null;
          }
        });
        
        if (editingItem.id) {
          await candidateAPI.updateExperience(editingItem.id, experienceData);
        } else {
          await candidateAPI.addExperience(experienceData);
        }
        success('Work experience saved successfully');
      } else if (editingType === 'education') {
        // Handle date fields for education
        const educationData = { ...formData };
        ['start_date', 'end_date'].forEach(field => {
          if (educationData[field] === '' || educationData[field] === 'null' || educationData[field] === 'undefined') {
            educationData[field] = null;
          }
        });
        
        if (editingItem.id) {
          await candidateAPI.updateEducation(editingItem.id, educationData);
        } else {
          await candidateAPI.addEducation(educationData);
        }
        success('Education information saved successfully');
      } else if (editingType === 'project') {
        // Handle date fields for projects
        const projectData = { ...formData };
        ['start_date', 'end_date'].forEach(field => {
          if (projectData[field] === '' || projectData[field] === 'null' || projectData[field] === 'undefined') {
            projectData[field] = null;
          }
        });
        
        if (editingItem.id) {
          await candidateAPI.updateProject(editingItem.id, projectData);
        } else {
          await candidateAPI.addProject(projectData);
        }
        success('Project information saved successfully');
      }
      
      // Reload profile data
      await loadProfileData();
      
      setShowEditModal(false);
      setEditingItem(null);
      setEditingType(null);
    } catch (err) {
      console.error('Save error:', err);
      
      // Handle specific error types
      if (err.message.includes('Database connection error') || err.message.includes('Authentication failed due to database')) {
        error('Database connection issue. Please check your internet connection and try again in a moment.');
      } else if (err.message.includes('timeout')) {
        error('Request timed out. Please try again.');
      } else if (err.status === 401) {
        error('Authentication expired. Please refresh the page and try again.');
      } else {
        error(`Failed to save: ${err.message}`);
      }
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteItem = async (type, id) => {
    const item = profileData[type].find(item => item.id === id);
    setItemToDelete(item);
    setDeleteType(type);
    setShowDeleteModal(true);
  };

  const confirmDeleteItem = async () => {
    if (!itemToDelete || !deleteType) return;

    try {
      setIsLoading(true);
      
      if (deleteType === 'experience') {
        await candidateAPI.deleteExperience(itemToDelete.id);
        success('Work experience deleted successfully');
      } else if (deleteType === 'education') {
        await candidateAPI.deleteEducation(itemToDelete.id);
        success('Education record deleted successfully');
      } else if (deleteType === 'projects') {
        await candidateAPI.deleteProject(itemToDelete.id);
        success('Project deleted successfully');
      }
      
      // Reload profile data
      await loadProfileData();
      
      setShowDeleteModal(false);
      setItemToDelete(null);
      setDeleteType(null);
    } catch (err) {
      error(`Failed to delete: ${err.message}`);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const getDeleteItemName = () => {
    if (!itemToDelete || !deleteType) return '';
    
    switch (deleteType) {
      case 'experience':
        return `${itemToDelete.job_title} at ${itemToDelete.company_name}`;
      case 'education':
        return `${itemToDelete.class} from ${itemToDelete.institute_name}`;
      case 'projects':
        return itemToDelete.project_title;
      default:
        return 'this item';
    }
  };

  const getModalConfig = () => {
    switch (editingType) {
      case 'personal':
        return {
          title: 'Edit Personal Information',
          fields: candidatePersonalFields,
          validationSchema: candidateValidationSchema
        };
      case 'experience':
        return {
          title: editingItem?.id ? 'Edit Work Experience' : 'Add Work Experience',
          fields: experienceFormFields,
          validationSchema: experienceValidationSchema
        };
      case 'education':
        return {
          title: editingItem?.id ? 'Edit Education' : 'Add Education',
          fields: educationFormFields,
          validationSchema: educationValidationSchema
        };
      case 'project':
        return {
          title: editingItem?.id ? 'Edit Project' : 'Add Project',
          fields: projectFormFields,
          validationSchema: projectValidationSchema
        };
      default:
        return { title: '', fields: [], validationSchema: {} };
    }
  };

  const toggleEditMode = (section) => {
    setEditMode(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
    
    // Reset form data when canceling edit
    if (editMode[section]) {
      if (section === 'personal') {
        setFormData(prev => ({
          ...prev,
          personal: { 
            ...profileData.basicInfo, 
            ...profileData.personalInfo 
          }
        }));
      } else if (section === 'family') {
        setFormData(prev => ({
          ...prev,
          family: profileData.familyInfo || {}
        }));
      } else if (section === 'bank') {
        setFormData(prev => ({
          ...prev,
          bank: profileData.bankInfo || {}
        }));
      } else if (section === 'vehicle') {
        setFormData(prev => ({
          ...prev,
          vehicle: profileData.vehicleInfo || {}
        }));
      }
    }
  };

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSaveInlineEdit = async (section) => {
    try {
      setIsLoading(true);
      const dataToSave = formData[section];
      
      if (section === 'personal') {
        // Update basic info - filter out undefined values
        const basicProfileData = {
          firstName: dataToSave.first_name,
          lastName: dataToSave.last_name,
          phone: dataToSave.phone,
          currentDesignation: dataToSave.current_designation,
          currentCompany: dataToSave.current_company,
          portfolioUrl: dataToSave.portfolio_url || '',
          linkedinUrl: dataToSave.linkedin_url || ''
        };
        
        // Remove undefined values
        Object.keys(basicProfileData).forEach(key => {
          if (basicProfileData[key] === undefined) {
            delete basicProfileData[key];
          }
        });
        
        await candidateAPI.updateBasicProfile(basicProfileData);
        
        // Update personal info - filter out undefined values and handle dates
        const personalInfoData = {
          dateOfBirth: dataToSave.date_of_birth || '',
          religion: dataToSave.religion || '',
          cnicNo: dataToSave.cnic_no || '',
          cnicIssueDate: dataToSave.cnic_issue_date || '',
          cnicExpiryDate: dataToSave.cnic_expiry_date || '',
          homeTown: dataToSave.home_town || '',
          city: dataToSave.city || '',
          country: dataToSave.country || '',
          postalCode: dataToSave.postal_code || ''
        };
        
        // Convert empty strings to null for date fields
        ['dateOfBirth', 'cnicIssueDate', 'cnicExpiryDate'].forEach(field => {
          if (personalInfoData[field] === '' || personalInfoData[field] === 'null' || personalInfoData[field] === 'undefined') {
            personalInfoData[field] = null;
          }
        });
        
        // Remove undefined values
        Object.keys(personalInfoData).forEach(key => {
          if (personalInfoData[key] === undefined) {
            delete personalInfoData[key];
          }
        });
        
        await candidateAPI.updatePersonalInfo(personalInfoData);
      } else if (section === 'family') {
        await candidateAPI.updateFamilyInfo({
          fatherName: dataToSave.father_name,
          fatherContactNo: dataToSave.father_contact_no,
          fatherOccupation: dataToSave.father_occupation,
          fatherCnicNo: dataToSave.father_cnic_no,
          motherName: dataToSave.mother_name,
          motherContactNo: dataToSave.mother_contact_no,
          motherOccupation: dataToSave.mother_occupation,
          motherCnicNo: dataToSave.mother_cnic_no
        });
      } else if (section === 'bank') {
        await candidateAPI.updateBankInfo({
          accountTitle: dataToSave.account_title,
          bankName: dataToSave.bank_name,
          bankAccountNo: dataToSave.bank_account_no,
          branchCode: dataToSave.branch_code,
          bankAddress: dataToSave.bank_address
        });
      } else if (section === 'vehicle') {
        await candidateAPI.updateVehicleInfo({
          vehicleType: dataToSave.vehicle_type,
          vehicleNo: dataToSave.vehicle_no,
          licenseNo: dataToSave.license_no
        });
      }
      
      // Reload profile data
      await loadProfileData();
      
      setEditMode(prev => ({ ...prev, [section]: false }));
      success(`${section.charAt(0).toUpperCase() + section.slice(1)} information updated successfully`);
    } catch (err) {
      error(`Failed to update ${section} information: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateProfileCompletion = () => {
    let completed = 0;
    let total = 9; // Increased total to include CV section

    if (profileData.basicInfo?.first_name && profileData.basicInfo?.last_name && 
        profileData.basicInfo?.email && profileData.basicInfo?.phone) completed++;
    if (profileData.personalInfo) completed++;
    if (profileData.familyInfo) completed++;
    if (profileData.bankInfo) completed++;
    if (profileData.vehicleInfo) completed++;
    if (profileData.education.length > 0) completed++;
    if (profileData.experience.length > 0) completed++;
    if (profileData.projects.length > 0) completed++;
    if (cvInfo?.cv_url) completed++; // Check if CV is uploaded

    return Math.round((completed / total) * 100);
  };

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: FaUser },
    { id: 'family', label: 'Family Info', icon: FaUsers },
    { id: 'education', label: 'Education', icon: FaGraduationCap },
    { id: 'experience', label: 'Experience', icon: FaBriefcase },
    { id: 'projects', label: 'Projects', icon: FaProjectDiagram },
    { id: 'bank', label: 'Bank Info', icon: FaCreditCard },
    { id: 'vehicle', label: 'Vehicle Info', icon: FaCar },
    { id: 'cv', label: 'Resume/CV', icon: FaFilePdf }
  ];

  // Render CV Section
  const renderCVSection = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Resume/CV</h3>
        {cvInfo?.cv_url && (
          <div className="flex gap-2">
            <button
              onClick={handleDownloadCV}
              className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <FaDownload />
              Download
            </button>
            <button
              onClick={handleDeleteCV}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <FaTrash />
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {cvInfo?.cv_url ? (
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-3">
              <FaFilePdf className="text-2xl text-red-500" />
              <div>
                <p className="font-medium text-slate-900">{cvInfo.cv_original_name || 'Resume/CV'}</p>
                {cvInfo.cv_uploaded_at && (
                  <p className="text-sm text-slate-500">
                    Uploaded on {new Date(cvInfo.cv_uploaded_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDownloadCV}
                className="px-3 py-1 text-sm text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
              >
                Download
              </button>
              <button
                onClick={handleDeleteCV}
                className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <FaFilePdf className="mx-auto h-12 w-12 text-slate-300 mb-4" />
            <p className="text-slate-500 mb-4">No CV uploaded yet</p>
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors">
              <FaUpload />
              <span>Upload CV</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleCVUpload}
                disabled={uploadingCV}
                className="hidden"
              />
            </label>
            {uploadingCV && (
              <div className="mt-4">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="text-sm text-slate-500 mt-2">Uploading...</p>
              </div>
            )}
          </div>
        )}
        
        <div className="text-sm text-slate-500 border-t pt-4">
          <p>Accepted formats: PDF, DOC, DOCX</p>
          <p>Maximum file size: 10MB</p>
          <p className="mt-2 text-indigo-600">Your CV will be shared with employers when you apply for jobs</p>
        </div>
      </div>
    </div>
  );

  // Keep all your existing render functions (renderPersonalInfo, renderFamilyInfo, etc.)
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
            value={editMode.personal ? (formData.personal?.first_name || '') : (profileData.basicInfo?.first_name || '')}
            onChange={(e) => handleInputChange('personal', 'first_name', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.last_name || '') : (profileData.basicInfo?.last_name || '')}
            onChange={(e) => handleInputChange('personal', 'last_name', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
          <input
            type="email"
            value={editMode.personal ? (formData.personal?.email || '') : (profileData.basicInfo?.email || '')}
            onChange={(e) => handleInputChange('personal', 'email', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
          <input
            type="tel"
            value={editMode.personal ? (formData.personal?.phone || '') : (profileData.basicInfo?.phone || '')}
            onChange={(e) => handleInputChange('personal', 'phone', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Date of Birth</label>
          <input
            type="date"
            value={editMode.personal ? formatDateForInput(formData.personal?.date_of_birth) : formatDateForInput(profileData.personalInfo?.date_of_birth)}
            onChange={(e) => handleInputChange('personal', 'date_of_birth', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">CNIC Number</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.cnic_no || '') : (profileData.personalInfo?.cnic_no || '')}
            onChange={(e) => handleInputChange('personal', 'cnic_no', e.target.value)}
            disabled={!editMode.personal}
            placeholder="12345-6789012-3"
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.city || '') : (profileData.personalInfo?.city || '')}
            onChange={(e) => handleInputChange('personal', 'city', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Country</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.country || '') : (profileData.personalInfo?.country || '')}
            onChange={(e) => handleInputChange('personal', 'country', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      </div>

      {editMode.personal && (
        <div className="mt-6 flex gap-3">
          <button 
            onClick={() => handleSaveInlineEdit('personal')}
            disabled={isLoading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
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
                value={editMode.family ? (formData.family?.father_name || '') : (profileData.familyInfo?.father_name || '')}
                onChange={(e) => handleInputChange('family', 'father_name', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Contact</label>
              <input
                type="tel"
                value={editMode.family ? (formData.family?.father_contact_no || '') : (profileData.familyInfo?.father_contact_no || '')}
                onChange={(e) => handleInputChange('family', 'father_contact_no', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Occupation</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.father_occupation || '') : (profileData.familyInfo?.father_occupation || '')}
                onChange={(e) => handleInputChange('family', 'father_occupation', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's CNIC</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.father_cnic_no || '') : (profileData.familyInfo?.father_cnic_no || '')}
                onChange={(e) => handleInputChange('family', 'father_cnic_no', e.target.value)}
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
                value={editMode.family ? (formData.family?.mother_name || '') : (profileData.familyInfo?.mother_name || '')}
                onChange={(e) => handleInputChange('family', 'mother_name', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Contact</label>
              <input
                type="tel"
                value={editMode.family ? (formData.family?.mother_contact_no || '') : (profileData.familyInfo?.mother_contact_no || '')}
                onChange={(e) => handleInputChange('family', 'mother_contact_no', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Occupation</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.mother_occupation || '') : (profileData.familyInfo?.mother_occupation || '')}
                onChange={(e) => handleInputChange('family', 'mother_occupation', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's CNIC</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.mother_cnic_no || '') : (profileData.familyInfo?.mother_cnic_no || '')}
                onChange={(e) => handleInputChange('family', 'mother_cnic_no', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
          </div>
        </div>
      </div>

      {editMode.family && (
        <div className="mt-6 flex gap-3">
          <button 
            onClick={() => handleSaveInlineEdit('family')}
            disabled={isLoading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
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
        <button 
          onClick={handleAddEducation}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          <FaPlus />
          Add Education
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="ml-2 text-slate-600">Loading education...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {profileData.education.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <FaGraduationCap className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <p>No education records found. Add your first education record!</p>
            </div>
          ) : (
            profileData.education.map((edu, index) => (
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
                    <button 
                      onClick={() => handleEditEducation(edu)}
                      disabled={isLoading}
                      className="p-2 text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-50"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => handleDeleteItem('education', edu.id)}
                      disabled={isLoading}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  const renderExperience = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Work Experience</h3>
        <button 
          onClick={handleAddExperience}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          <FaPlus />
          Add Experience
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="ml-2 text-slate-600">Loading experience...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {profileData.experience.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <FaBriefcase className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <p>No work experience found. Add your first work experience!</p>
            </div>
          ) : (
            profileData.experience.map((exp, index) => (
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
                    <button 
                      onClick={() => handleEditExperience(exp)}
                      disabled={isLoading}
                      className="p-2 text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-50"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => handleDeleteItem('experience', exp.id)}
                      disabled={isLoading}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  const renderProjects = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Projects</h3>
        <button 
          onClick={handleAddProject}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          <FaPlus />
          Add Project
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="ml-2 text-slate-600">Loading projects...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {profileData.projects.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <FaProjectDiagram className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <p>No projects found. Add your first project!</p>
            </div>
          ) : (
            profileData.projects.map((project, index) => (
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
                    <button 
                      onClick={() => handleEditProject(project)}
                      disabled={isLoading}
                      className="p-2 text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-50"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => handleDeleteItem('projects', project.id)}
                      disabled={isLoading}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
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
            value={editMode.bank ? (formData.bank?.account_title || '') : (profileData.bankInfo?.account_title || '')}
            onChange={(e) => handleInputChange('bank', 'account_title', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Bank Name</label>
          <input
            type="text"
            value={editMode.bank ? (formData.bank?.bank_name || '') : (profileData.bankInfo?.bank_name || '')}
            onChange={(e) => handleInputChange('bank', 'bank_name', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Account Number</label>
          <input
            type="text"
            value={editMode.bank ? (formData.bank?.bank_account_no || '') : (profileData.bankInfo?.bank_account_no || '')}
            onChange={(e) => handleInputChange('bank', 'bank_account_no', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Branch Code</label>
          <input
            type="text"
            value={editMode.bank ? (formData.bank?.branch_code || '') : (profileData.bankInfo?.branch_code || '')}
            onChange={(e) => handleInputChange('bank', 'branch_code', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">Bank Address</label>
          <textarea
            value={editMode.bank ? (formData.bank?.bank_address || '') : (profileData.bankInfo?.bank_address || '')}
            onChange={(e) => handleInputChange('bank', 'bank_address', e.target.value)}
            disabled={!editMode.bank}
            rows={3}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      </div>

      {editMode.bank && (
        <div className="mt-6 flex gap-3">
          <button 
            onClick={() => handleSaveInlineEdit('bank')}
            disabled={isLoading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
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
            value={editMode.vehicle ? (formData.vehicle?.vehicle_type || '') : (profileData.vehicleInfo?.vehicle_type || '')}
            onChange={(e) => handleInputChange('vehicle', 'vehicle_type', e.target.value)}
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
            value={editMode.vehicle ? (formData.vehicle?.vehicle_no || '') : (profileData.vehicleInfo?.vehicle_no || '')}
            onChange={(e) => handleInputChange('vehicle', 'vehicle_no', e.target.value)}
            disabled={!editMode.vehicle}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">License Number</label>
          <input
            type="text"
            value={editMode.vehicle ? (formData.vehicle?.license_no || '') : (profileData.vehicleInfo?.license_no || '')}
            onChange={(e) => handleInputChange('vehicle', 'license_no', e.target.value)}
            disabled={!editMode.vehicle}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      </div>

      {editMode.vehicle && (
        <div className="mt-6 flex gap-3">
          <button 
            onClick={() => handleSaveInlineEdit('vehicle')}
            disabled={isLoading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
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
      case 'cv':
        return renderCVSection();
      default:
        return renderPersonalInfo();
    }
  };

  const completionPercentage = calculateProfileCompletion();

  return (
    <DashboardLayout title="My Profile">
      {isLoading && !profileData.basicInfo ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading your profile...</p>
          </div>
        </div>
      ) : (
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

          {/* Edit Modal */}
          {showEditModal && editingItem && (
            <EditModal
              isOpen={showEditModal}
              onClose={() => {
                setShowEditModal(false);
                setEditingItem(null);
                setEditingType(null);
              }}
              onSave={handleSaveItem}
              title={getModalConfig().title}
              initialData={editingItem}
              fields={getModalConfig().fields}
              validationSchema={getModalConfig().validationSchema}
              isLoading={isLoading}
              size="lg"
            />
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteModal && itemToDelete && (
            <DeleteConfirmationModal
              isOpen={showDeleteModal}
              onClose={() => {
                setShowDeleteModal(false);
                setItemToDelete(null);
                setDeleteType(null);
              }}
              onConfirm={confirmDeleteItem}
              title={`Delete ${deleteType === 'experience' ? 'Work Experience' : deleteType === 'education' ? 'Education' : 'Project'}`}
              message={`Are you sure you want to delete "${getDeleteItemName()}"?`}
              itemName={getDeleteItemName()}
              itemType={deleteType}
              isLoading={isLoading}
              dangerLevel="low"
            />
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default CandidateProfile;