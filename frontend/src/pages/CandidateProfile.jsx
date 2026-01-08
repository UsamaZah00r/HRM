import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import EditModal from '../components/forms/EditModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useCRUD } from '../hooks/useCRUD';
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
  getCandidateSkills,
  mockData
} from '../data/mockData';
import { 
  candidatePersonalFields, 
  experienceFormFields, 
  educationFormFields, 
  projectFormFields 
} from '../config/formFields';
import { 
  candidateValidationSchema, 
  experienceValidationSchema 
} from '../utils/validation';

const CandidateProfile = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const { update, create, remove, isLoading } = useCRUD('candidate', user);
  const [activeTab, setActiveTab] = useState('personal');
  const [editMode, setEditMode] = useState({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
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
  const [formData, setFormData] = useState({
    personal: {},
    family: {},
    bank: {},
    vehicle: {}
  });

  useEffect(() => {
    if (user?.id) {
      // Load all profile data
      const personal = getCandidatePersonalInfo(user.id);
      const family = getCandidateFamilyInfo(user.id);
      const bank = getCandidateBankInfo(user.id);
      const vehicle = getCandidateVehicleInfo(user.id);
      
      setProfileData({
        personal,
        family,
        bank,
        vehicle,
        education: getCandidateEducation(user.id),
        experience: getCandidateExperiences(user.id),
        projects: getCandidateProjects(user.id),
        skills: getCandidateSkills(user.id)
      });

      // Initialize form data
      setFormData({
        personal: { ...user, ...personal },
        family: family || {},
        bank: bank || {},
        vehicle: vehicle || {}
      });
    }
  }, [user]);

  // Edit functionality methods
  const handleEditPersonalInfo = () => {
    const personalData = {
      ...user,
      ...profileData.personal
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
      if (editingType === 'personal') {
        // Update main candidate record
        await update(user.id, formData);
        
        // Update personal info if exists, otherwise create
        if (profileData.personal) {
          mockData.candidate_personal_info = mockData.candidate_personal_info.map(info =>
            info.candidate_id === user.id ? { ...info, ...formData } : info
          );
        } else {
          mockData.candidate_personal_info.push({
            id: Date.now(),
            candidate_id: user.id,
            ...formData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
        
        setProfileData(prev => ({
          ...prev,
          personal: { ...prev.personal, ...formData }
        }));
        
        success('Personal information updated successfully');
      } else if (editingType === 'experience') {
        if (editingItem.id) {
          // Update existing experience
          mockData.candidate_experiences = mockData.candidate_experiences.map(exp =>
            exp.id === editingItem.id ? { ...exp, ...formData, updated_at: new Date().toISOString() } : exp
          );
          
          setProfileData(prev => ({
            ...prev,
            experience: prev.experience.map(exp => 
              exp.id === editingItem.id ? { ...exp, ...formData } : exp
            )
          }));
        } else {
          // Add new experience
          const newExperience = {
            id: Date.now(),
            candidate_id: user.id,
            ...formData,
            created_at: new Date().toISOString()
          };
          
          mockData.candidate_experiences.push(newExperience);
          setProfileData(prev => ({
            ...prev,
            experience: [...prev.experience, newExperience]
          }));
        }
        
        success('Work experience saved successfully');
      } else if (editingType === 'education') {
        if (editingItem.id) {
          // Update existing education
          mockData.candidate_education = mockData.candidate_education.map(edu =>
            edu.id === editingItem.id ? { ...edu, ...formData, updated_at: new Date().toISOString() } : edu
          );
          
          setProfileData(prev => ({
            ...prev,
            education: prev.education.map(edu => 
              edu.id === editingItem.id ? { ...edu, ...formData } : edu
            )
          }));
        } else {
          // Add new education
          const newEducation = {
            id: Date.now(),
            candidate_id: user.id,
            ...formData,
            created_at: new Date().toISOString()
          };
          
          mockData.candidate_education.push(newEducation);
          setProfileData(prev => ({
            ...prev,
            education: [...prev.education, newEducation]
          }));
        }
        
        success('Education information saved successfully');
      } else if (editingType === 'project') {
        if (editingItem.id) {
          // Update existing project
          mockData.candidate_projects = mockData.candidate_projects.map(proj =>
            proj.id === editingItem.id ? { ...proj, ...formData, updated_at: new Date().toISOString() } : proj
          );
          
          setProfileData(prev => ({
            ...prev,
            projects: prev.projects.map(proj => 
              proj.id === editingItem.id ? { ...proj, ...formData } : proj
            )
          }));
        } else {
          // Add new project
          const newProject = {
            id: Date.now(),
            candidate_id: user.id,
            ...formData,
            created_at: new Date().toISOString()
          };
          
          mockData.candidate_projects.push(newProject);
          setProfileData(prev => ({
            ...prev,
            projects: [...prev.projects, newProject]
          }));
        }
        
        success('Project information saved successfully');
      }
      
      setShowEditModal(false);
      setEditingItem(null);
      setEditingType(null);
    } catch (err) {
      error(`Failed to save: ${err.message}`);
      throw err;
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
      if (deleteType === 'experience') {
        mockData.candidate_experiences = mockData.candidate_experiences.filter(exp => exp.id !== itemToDelete.id);
        setProfileData(prev => ({
          ...prev,
          experience: prev.experience.filter(exp => exp.id !== itemToDelete.id)
        }));
        success('Work experience deleted successfully');
      } else if (deleteType === 'education') {
        mockData.candidate_education = mockData.candidate_education.filter(edu => edu.id !== itemToDelete.id);
        setProfileData(prev => ({
          ...prev,
          education: prev.education.filter(edu => edu.id !== itemToDelete.id)
        }));
        success('Education record deleted successfully');
      } else if (deleteType === 'projects') {
        mockData.candidate_projects = mockData.candidate_projects.filter(proj => proj.id !== itemToDelete.id);
        setProfileData(prev => ({
          ...prev,
          projects: prev.projects.filter(proj => proj.id !== itemToDelete.id)
        }));
        success('Project deleted successfully');
      }
    } catch (err) {
      error(`Failed to delete: ${err.message}`);
      throw err;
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
          validationSchema: {}
        };
      case 'project':
        return {
          title: editingItem?.id ? 'Edit Project' : 'Add Project',
          fields: projectFormFields,
          validationSchema: {}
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
          personal: { ...user, ...profileData.personal }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [section]: profileData[section] || {}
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
      const dataToSave = formData[section];
      
      if (section === 'personal') {
        // Update main candidate record
        await update(user.id, dataToSave);
        
        // Update or create personal info
        if (profileData.personal) {
          mockData.candidate_personal_info = mockData.candidate_personal_info.map(info =>
            info.candidate_id === user.id ? { ...info, ...dataToSave, updated_at: new Date().toISOString() } : info
          );
        } else {
          mockData.candidate_personal_info.push({
            id: Date.now(),
            candidate_id: user.id,
            ...dataToSave,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
        
        setProfileData(prev => ({
          ...prev,
          personal: { ...prev.personal, ...dataToSave }
        }));
      } else if (section === 'family') {
        if (profileData.family) {
          mockData.candidate_family_info = mockData.candidate_family_info.map(info =>
            info.candidate_id === user.id ? { ...info, ...dataToSave, updated_at: new Date().toISOString() } : info
          );
        } else {
          mockData.candidate_family_info.push({
            id: Date.now(),
            candidate_id: user.id,
            ...dataToSave,
            created_at: new Date().toISOString()
          });
        }
        
        setProfileData(prev => ({
          ...prev,
          family: { ...prev.family, ...dataToSave }
        }));
      } else if (section === 'bank') {
        if (profileData.bank) {
          mockData.candidate_bank_info = mockData.candidate_bank_info.map(info =>
            info.candidate_id === user.id ? { ...info, ...dataToSave, updated_at: new Date().toISOString() } : info
          );
        } else {
          mockData.candidate_bank_info.push({
            id: Date.now(),
            candidate_id: user.id,
            ...dataToSave,
            created_at: new Date().toISOString()
          });
        }
        
        setProfileData(prev => ({
          ...prev,
          bank: { ...prev.bank, ...dataToSave }
        }));
      } else if (section === 'vehicle') {
        if (profileData.vehicle) {
          mockData.candidate_vehicle_info = mockData.candidate_vehicle_info.map(info =>
            info.candidate_id === user.id ? { ...info, ...dataToSave, updated_at: new Date().toISOString() } : info
          );
        } else {
          mockData.candidate_vehicle_info.push({
            id: Date.now(),
            candidate_id: user.id,
            ...dataToSave,
            created_at: new Date().toISOString()
          });
        }
        
        setProfileData(prev => ({
          ...prev,
          vehicle: { ...prev.vehicle, ...dataToSave }
        }));
      }
      
      setEditMode(prev => ({ ...prev, [section]: false }));
      success(`${section.charAt(0).toUpperCase() + section.slice(1)} information updated successfully`);
    } catch (err) {
      error(`Failed to update ${section} information: ${err.message}`);
    }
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
            value={editMode.personal ? (formData.personal?.first_name || '') : (user?.first_name || '')}
            onChange={(e) => handleInputChange('personal', 'first_name', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.last_name || '') : (user?.last_name || '')}
            onChange={(e) => handleInputChange('personal', 'last_name', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
          <input
            type="email"
            value={editMode.personal ? (formData.personal?.email || '') : (user?.email || '')}
            onChange={(e) => handleInputChange('personal', 'email', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
          <input
            type="tel"
            value={editMode.personal ? (formData.personal?.phone || '') : (user?.phone || '')}
            onChange={(e) => handleInputChange('personal', 'phone', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Date of Birth</label>
          <input
            type="date"
            value={editMode.personal ? (formData.personal?.date_of_birth || '') : (profileData.personal?.date_of_birth || '')}
            onChange={(e) => handleInputChange('personal', 'date_of_birth', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">CNIC Number</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.cnic_no || '') : (profileData.personal?.cnic_no || '')}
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
            value={editMode.personal ? (formData.personal?.city || '') : (profileData.personal?.city || '')}
            onChange={(e) => handleInputChange('personal', 'city', e.target.value)}
            disabled={!editMode.personal}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Country</label>
          <input
            type="text"
            value={editMode.personal ? (formData.personal?.country || '') : (profileData.personal?.country || '')}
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
                value={editMode.family ? (formData.family?.father_name || '') : (profileData.family?.father_name || '')}
                onChange={(e) => handleInputChange('family', 'father_name', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Contact</label>
              <input
                type="tel"
                value={editMode.family ? (formData.family?.father_contact_no || '') : (profileData.family?.father_contact_no || '')}
                onChange={(e) => handleInputChange('family', 'father_contact_no', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's Occupation</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.father_occupation || '') : (profileData.family?.father_occupation || '')}
                onChange={(e) => handleInputChange('family', 'father_occupation', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Father's CNIC</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.father_cnic_no || '') : (profileData.family?.father_cnic_no || '')}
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
                value={editMode.family ? (formData.family?.mother_name || '') : (profileData.family?.mother_name || '')}
                onChange={(e) => handleInputChange('family', 'mother_name', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Contact</label>
              <input
                type="tel"
                value={editMode.family ? (formData.family?.mother_contact_no || '') : (profileData.family?.mother_contact_no || '')}
                onChange={(e) => handleInputChange('family', 'mother_contact_no', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's Occupation</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.mother_occupation || '') : (profileData.family?.mother_occupation || '')}
                onChange={(e) => handleInputChange('family', 'mother_occupation', e.target.value)}
                disabled={!editMode.family}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mother's CNIC</label>
              <input
                type="text"
                value={editMode.family ? (formData.family?.mother_cnic_no || '') : (profileData.family?.mother_cnic_no || '')}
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
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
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
                <button 
                  onClick={() => handleEditEducation(edu)}
                  className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <FaEdit />
                </button>
                <button 
                  onClick={() => handleDeleteItem('education', edu.id)}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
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
        <button 
          onClick={handleAddExperience}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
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
                <button 
                  onClick={() => handleEditExperience(exp)}
                  className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <FaEdit />
                </button>
                <button 
                  onClick={() => handleDeleteItem('experience', exp.id)}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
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
        <button 
          onClick={handleAddProject}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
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
                <button 
                  onClick={() => handleEditProject(project)}
                  className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <FaEdit />
                </button>
                <button 
                  onClick={() => handleDeleteItem('projects', project.id)}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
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
            value={editMode.bank ? (formData.bank?.account_title || '') : (profileData.bank?.account_title || '')}
            onChange={(e) => handleInputChange('bank', 'account_title', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Bank Name</label>
          <input
            type="text"
            value={editMode.bank ? (formData.bank?.bank_name || '') : (profileData.bank?.bank_name || '')}
            onChange={(e) => handleInputChange('bank', 'bank_name', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Account Number</label>
          <input
            type="text"
            value={editMode.bank ? (formData.bank?.bank_account_no || '') : (profileData.bank?.bank_account_no || '')}
            onChange={(e) => handleInputChange('bank', 'bank_account_no', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Branch Code</label>
          <input
            type="text"
            value={editMode.bank ? (formData.bank?.branch_code || '') : (profileData.bank?.branch_code || '')}
            onChange={(e) => handleInputChange('bank', 'branch_code', e.target.value)}
            disabled={!editMode.bank}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">Bank Address</label>
          <textarea
            value={editMode.bank ? (formData.bank?.bank_address || '') : (profileData.bank?.bank_address || '')}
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
            value={editMode.vehicle ? (formData.vehicle?.vehicle_type || '') : (profileData.vehicle?.vehicle_type || '')}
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
            value={editMode.vehicle ? (formData.vehicle?.vehicle_no || '') : (profileData.vehicle?.vehicle_no || '')}
            onChange={(e) => handleInputChange('vehicle', 'vehicle_no', e.target.value)}
            disabled={!editMode.vehicle}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">License Number</label>
          <input
            type="text"
            value={editMode.vehicle ? (formData.vehicle?.license_no || '') : (profileData.vehicle?.license_no || '')}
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
    </DashboardLayout>
  );
};

export default CandidateProfile;