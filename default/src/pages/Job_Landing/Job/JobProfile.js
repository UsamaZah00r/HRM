import React, { useState } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardHeader,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Badge,
  Progress,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
  TabContent,
  TabPane,
  Nav,
  NavItem,
  NavLink,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Alert,
  ListGroup,
  ListGroupItem,
  Table,
  UncontrolledDropdown,
  UncontrolledCollapse,
  Pagination,
  PaginationItem,
  PaginationLink
} from "reactstrap";
import classnames from 'classnames';
import {
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Link } from 'react-router-dom';
const JobProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('1');
  const [uploadModal, setUploadModal] = useState(false);
  const [activityModal, setActivityModal] = useState(false);
  const [notificationModal, setNotificationModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false);
  
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Application Update", message: "Your application for Senior Developer has been reviewed", time: "2 hours ago", read: false, type: "info" },
    { id: 2, title: "Interview Scheduled", message: "Interview scheduled for React Developer position", time: "1 day ago", read: true, type: "success" },
    { id: 3, title: "Profile Viewed", message: "Your profile was viewed by 3 recruiters", time: "2 days ago", read: false, type: "info" },
    { id: 4, title: "Skill Assessment", message: "Complete your skill assessment test", time: "3 days ago", read: true, type: "warning" }
  ]);
  
  const [certificates, setCertificates] = useState([
    { id: 1, name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", date: "2023-05-15", verified: true },
    { id: 2, name: "Google Cloud Professional", issuer: "Google", date: "2023-03-10", verified: true },
    { id: 3, name: "React Developer Certificate", issuer: "Meta", date: "2022-11-20", verified: true }
  ]);
  
  const [documents, setDocuments] = useState([
    { id: 1, name: "CNIC_Front.jpg", type: "Identification", size: "1.2 MB", uploadDate: "2023-01-16", icon: "ri-image-line", iconBackgroundClass: "danger" },
    { id: 2, name: "Degree_Certificate.pdf", type: "Education", size: "3.1 MB", uploadDate: "2023-01-20", icon: "ri-file-pdf-line", iconBackgroundClass: "danger" },
    { id: 3, name: "Experience_Letter.pdf", type: "Employment", size: "1.8 MB", uploadDate: "2023-02-01", icon: "ri-file-pdf-line", iconBackgroundClass: "danger" },
    { id: 4, name: "CV_Resume.pdf", type: "Resume", size: "0.8 MB", uploadDate: "2023-02-15", icon: "ri-file-pdf-line", iconBackgroundClass: "danger" }
  ]);

  const [activityLogs, setActivityLogs] = useState([
    { id: 1, action: "Profile Updated", description: "Updated personal information", time: "2 hours ago", icon: "ri-user-line" },
    { id: 2, action: "Application Submitted", description: "Applied for Senior Developer position", time: "1 day ago", icon: "ri-send-plane-line" },
    { id: 3, action: "Skill Added", description: "Added 'React Native' to skills", time: "2 days ago", icon: "ri-add-circle-line" },
    { id: 4, action: "Document Uploaded", description: "Uploaded degree certificate", time: "3 days ago", icon: "ri-file-upload-line" },
    { id: 5, action: "Login", description: "Logged in from new device", time: "1 week ago", icon: "ri-login-box-line" }
  ]);

  const applicationData = [
    { status: 'Applied', count: 5, color: '#0d6efd' },
    { status: 'Under Review', count: 3, color: '#6c757d' },
    { status: 'Interview', count: 2, color: '#198754' },
    { status: 'Rejected', count: 1, color: '#fd7e14' },
    { status: 'Accepted', count: 1, color: '#0dcaf0' }
  ];

  const skillDistributionData = [
    { name: 'Frontend', value: 35, color: '#0d6efd' },
    { name: 'Backend', value: 30, color: '#6c757d' },
    { name: 'Database', value: 20, color: '#198754' },
    { name: 'DevOps', value: 15, color: '#fd7e14' }
  ];

  const [candidate, setCandidate] = useState({
    id: 1,
    email: "ali.khan@example.com",
    first_name: "Muhammad",
    mid_name: "Ali",
    last_name: "Khan",
    phone: "+92 300 1234567",
    current_designation: "Senior Software Engineer",
    current_company: "Tech Solutions Ltd.",
    portfolio_url: "https://portfolio.alikhan.dev",
    linkedin_url: "https://linkedin.com/in/alikhan",
    photo: "",
    is_active: true,
    is_verified: true,
    status: "active",
    created_at: "2023-01-15",
    updated_at: "2023-12-01",
    
    personal_info: {
      date_of_birth: "1990-05-15",
      religion: "Islam",
      cnic_no: "38401-1234567-8",
      cnic_issue_date: "2015-06-15",
      cnic_expiry_date: "2030-06-15",
      home_town: "Sargodha",
      city: "Sargodha",
      country: "Pakistan",
      postal_code: "40100"
    },
    
    family_info: {
      father_name: "Abdul Khan",
      father_contact_no: "+92 300 7654321",
      father_occupation: "Business",
      father_cnic_no: "38401-7654321-8",
      mother_name: "Ayesha Khan",
      mother_contact_no: "+92 300 8765432",
      mother_occupation: "Teacher",
      mother_cnic_no: "38401-8765432-8"
    },
    
    bank_info: {
      account_title: "Muhammad Ali Khan",
      bank_name: "MCB Bank",
      bank_account_no: "1234567890123",
      branch_code: "00483",
      bank_address: "MCB Satellite Town Branch, Sargodha"
    },
    
    vehicle_info: {
      vehicle_type: "Sedan",
      vehicle_no: "SGD-1234",
      license_no: "PK-123456789"
    },
    
    education_info: [
      {
        id: 1,
        class: "MSc Computer Science",
        institute_name: "University of Sargodha",
        marks_obtained: 3.8,
        total_marks: 4.0,
        start_date: "2013-09-01",
        end_date: "2015-06-30"
      },
      {
        id: 2,
        class: "BSc Computer Science",
        institute_name: "University of Punjab",
        marks_obtained: 3.6,
        total_marks: 4.0,
        start_date: "2009-09-01",
        end_date: "2012-06-30"
      }
    ],
    
    experience_info: [
      {
        id: 1,
        job_title: "Senior Software Engineer",
        company_name: "Tech Solutions Ltd.",
        location: "Lahore, Pakistan",
        start_date: "2018-03-01",
        end_date: "2023-11-30",
        is_current_job: false,
        description: "Full stack development, Team coordination, Code reviews"
      },
      {
        id: 2,
        job_title: "Software Engineer",
        company_name: "Digital Innovations",
        location: "Islamabad, Pakistan",
        start_date: "2015-06-01",
        end_date: "2018-02-28",
        is_current_job: false,
        description: "Frontend development, Bug fixing, Documentation"
      }
    ],
    
    candidate_projects: [
      {
        id: 1,
        project_title: "E-commerce Platform",
        project_url: "https://github.com/alikhan/ecommerce",
        description: "Full-stack e-commerce solution with payment integration",
        start_date: "2022-01-15",
        end_date: "2022-06-30",
        cardBorderColor: "success"
      },
      {
        id: 2,
        project_title: "Hospital Management System",
        project_url: "https://github.com/alikhan/hospital-mgmt",
        description: "Patient management system with appointment scheduling",
        start_date: "2021-03-01",
        end_date: "2021-09-30",
        cardBorderColor: "danger"
      },
      {
        id: 3,
        project_title: "Mobile Banking App",
        project_url: "https://github.com/alikhan/banking-app",
        description: "Secure banking application with React Native",
        start_date: "2023-01-01",
        end_date: "2023-06-30",
        cardBorderColor: "info"
      }
    ],
    
    skills: ["React", "Node.js", "Python", "MongoDB", "AWS", "Docker", "Git", "REST APIs", "JavaScript", "TypeScript"],
    
    profile_completion: 85,
    application_stats: {
      total_applications: 12,
      active_applications: 3,
      interviews_scheduled: 2,
      offers_received: 1
    },
    
    job_search_metrics: {
      profile_views: 45,
      recruiter_contacts: 8,
      response_rate: 75,
      interview_rate: 25
    }
  });

  const [formData, setFormData] = useState(JSON.parse(JSON.stringify(candidate)));
  const [newSkill, setNewSkill] = useState("");
  const [newCertificate, setNewCertificate] = useState({ name: "", issuer: "", date: "", verified: false });
  const [newEducation, setNewEducation] = useState({ class: "", institute_name: "", marks_obtained: "", total_marks: "", start_date: "", end_date: "" });
  const [newExperience, setNewExperience] = useState({ job_title: "", company_name: "", location: "", start_date: "", end_date: "", is_current_job: false, description: "" });
  const [newDocument, setNewDocument] = useState({ name: "", type: "", file: null });

  const toggleTab = (tab) => {
    if (activeTab !== tab) setActiveTab(tab);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNestedInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleArrayInputChange = (section, index, field, value) => {
    setFormData(prev => {
      const newArray = [...prev[section]];
      newArray[index] = {
        ...newArray[index],
        [field]: value
      };
      return {
        ...prev,
        [section]: newArray
      };
    });
  };

  const handleSave = () => {
    setCandidate(JSON.parse(JSON.stringify(formData)));
    setIsEditing(false);
    
    const newActivity = {
      id: activityLogs.length + 1,
      action: "Profile Updated",
      description: "Updated profile information",
      time: "Just now",
      icon: "ri-save-line"
    };
    setActivityLogs([newActivity, ...activityLogs]);
    
    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    setFormData(JSON.parse(JSON.stringify(candidate)));
    setIsEditing(false);
  };

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const handleAddCertificate = () => {
    if (newCertificate.name.trim() && newCertificate.issuer.trim()) {
      const newCert = {
        id: certificates.length + 1,
        ...newCertificate
      };
      setCertificates([...certificates, newCert]);
      setNewCertificate({ name: "", issuer: "", date: "", verified: false });
    }
  };

  const handleRemoveCertificate = (id) => {
    setCertificates(certificates.filter(cert => cert.id !== id));
  };

  const handleAddEducation = () => {
    if (newEducation.class.trim() && newEducation.institute_name.trim()) {
      const newEdu = {
        id: formData.education_info.length + 1,
        ...newEducation,
        marks_obtained: parseFloat(newEducation.marks_obtained),
        total_marks: parseFloat(newEducation.total_marks)
      };
      setFormData(prev => ({
        ...prev,
        education_info: [...prev.education_info, newEdu]
      }));
      setNewEducation({ class: "", institute_name: "", marks_obtained: "", total_marks: "", start_date: "", end_date: "" });
    }
  };

  const handleRemoveEducation = (id) => {
    setFormData(prev => ({
      ...prev,
      education_info: prev.education_info.filter(edu => edu.id !== id)
    }));
  };

  const handleAddExperience = () => {
    if (newExperience.job_title.trim() && newExperience.company_name.trim()) {
      const newExp = {
        id: formData.experience_info.length + 1,
        ...newExperience,
        is_current_job: newExperience.is_current_job || false
      };
      setFormData(prev => ({
        ...prev,
        experience_info: [...prev.experience_info, newExp]
      }));
      setNewExperience({ job_title: "", company_name: "", location: "", start_date: "", end_date: "", is_current_job: false, description: "" });
    }
  };

  const handleRemoveExperience = (id) => {
    setFormData(prev => ({
      ...prev,
      experience_info: prev.experience_info.filter(exp => exp.id !== id)
    }));
  };

  const handleFileUpload = () => {
    if (selectedFile) {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const newDoc = {
              id: documents.length + 1,
              name: selectedFile.name,
              type: newDocument.type || "Other",
              size: `${(selectedFile.size / 1024 / 1024).toFixed(1)} MB`,
              uploadDate: new Date().toISOString().split('T')[0],
              icon: selectedFile.type.includes('image') ? 'ri-image-line' : 'ri-file-pdf-line',
              iconBackgroundClass: 'danger'
            };
            setDocuments([...documents, newDoc]);
            setSelectedFile(null);
            setNewDocument({ name: "", type: "", file: null });
            setUploadModal(false);
            setUploadProgress(0);
            alert('Document uploaded successfully!');
          }, 500);
        }
      }, 100);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setNewDocument({ ...newDocument, name: file.name });
    }
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({ ...notification, read: true })));
  };

  const getFullName = () => {
    return `${formData.first_name} ${formData.mid_name ? formData.mid_name + ' ' : ''}${formData.last_name}`;
  };

  const availableSkills = [
    "React", "Angular", "Vue.js", "Node.js", "Python", "Java", "C#", "PHP",
    "MongoDB", "MySQL", "PostgreSQL", "AWS", "Azure", "Docker", "Kubernetes",
    "Git", "CI/CD", "REST APIs", "GraphQL", "JavaScript", "TypeScript", "HTML/CSS",
    "React Native", "Flutter", "Swift", "Kotlin", "Machine Learning", "Data Analysis"
  ];

  const toggleSkillsDropdown = () => setSkillsDropdownOpen(prev => !prev);

  const addSkillFromDropdown = (skill) => {
    if (!formData.skills.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="page-content">
      <Container fluid>
        {/* Profile Header */}
        <div className="profile-foreground position-relative mx-n4 mt-n4">
          <div className="profile-wid-bg">
            <div style={{
              height: '200px',
              backgroundColor: '#405189',
              backgroundImage: 'linear-gradient(45deg, #405189, #0ab39c)'
            }}></div>
          </div>
        </div>
        
        <div className="pt-4 mb-4 mb-lg-3 pb-lg-4">
          <Row className="g-4">
            <Col xs="auto">
              <div className="avatar-lg">
                <div className="avatar-title bg-light rounded-circle" style={{
                  width: '120px',
                  height: '120px',
                  fontSize: '48px',
                  color: '#405189',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {formData.first_name.charAt(0)}
                </div>
              </div>
            </Col>
            
            <Col>
              <div className="p-2">
                <h3 className="text-white mb-1">{getFullName()}</h3>
                <p className="text-white-75">{formData.current_designation}</p>
                <div className="hstack text-white-50 gap-1">
                  <div className="me-2">
                    <i className="ri-map-pin-user-line me-1 text-white-75 fs-16 align-middle"></i>
                    {formData.personal_info.city}, {formData.personal_info.country}
                  </div>
                  <div>
                    <i className="ri-building-line me-1 text-white-75 fs-16 align-middle"></i>
                    {formData.current_company}
                  </div>
                </div>
              </div>
            </Col>
            
            <Col xs={12} className="col-lg-auto order-last order-lg-0">
              <Row className="text text-white-50 text-center">
                <Col lg={6} xs={4}>
                  <div className="p-2">
                    <h4 className="text-white mb-1">{formData.application_stats.total_applications}</h4>
                    <p className="fs-14 mb-0">Applications</p>
                  </div>
                </Col>
                <Col lg={6} xs={4}>
                  <div className="p-2">
                    <h4 className="text-white mb-1">{formData.job_search_metrics.profile_views}</h4>
                    <p className="fs-14 mb-0">Profile Views</p>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </div>

        <Row>
          <Col lg={12}>
            <div>
              <div className="d-flex">
                <Nav pills className="animation-nav profile-nav gap-2 gap-lg-3 flex-grow-1 cursor-pointer" role="tablist">
                  <NavItem>
                    <NavLink 
                      className={classnames({ active: activeTab === '1' })}
                      onClick={() => { toggleTab('1'); }}
                      
                    >
                      <i className="ri-airplay-fill d-inline-block d-md-none"></i>
                      <span className="d-none d-md-inline-block">Overview</span>
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '2' })}
                      onClick={() => { toggleTab('2'); }}
                    >
                      <i className="ri-graduation-cap-line d-inline-block d-md-none"></i>
                      <span className="d-none d-md-inline-block">Education & Experience</span>
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '3' })}
                      onClick={() => { toggleTab('3'); }}
                    >
                      <i className="ri-bank-line d-inline-block d-md-none"></i>
                      <span className="d-none d-md-inline-block">Financial & Family</span>
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '4' })}
                      onClick={() => { toggleTab('4'); }}
                    >
                      <i className="ri-folder-4-line d-inline-block d-md-none"></i>
                      <span className="d-none d-md-inline-block">Documents & Projects</span>
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '5' })}
                      onClick={() => { toggleTab('5'); }}
                    >
                      <i className="ri-bar-chart-line d-inline-block d-md-none"></i>
                      <span className="d-none d-md-inline-block">Job Search Stats</span>
                    </NavLink>
                  </NavItem>
                </Nav>
                <div className="flex-shrink-0">
                  <Button 
                    color={isEditing ? "warning" : "primary"}
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <i className="ri-edit-box-line align-bottom me-1"></i>
                    {isEditing ? 'Cancel Editing' : 'Edit Profile'}
                  </Button>
                </div>
              </div>

              <TabContent activeTab={activeTab} className="pt-4">
                {/* Tab 1: Overview */}
                <TabPane tabId="1">
                  <Row>
                    <Col xxl={3}>
                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-5">Complete Your Profile</h5>
                          <Progress 
                            value={formData.profile_completion} 
                            color={formData.profile_completion < 50 ? "danger" : formData.profile_completion < 80 ? "warning" : "success"}
                            className="animated-progress custom-progress progress-label"
                          >
                            <div className="label">{formData.profile_completion}%</div>
                          </Progress>
                        </CardBody>
                      </Card>

                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-3">Info</h5>
                          <div className="table-responsive">
                            <Table className="table-borderless mb-0">
                              <tbody>
                                <tr>
                                  <th className="ps-0" scope="row">Full Name :</th>
                                  <td className="text-muted">{getFullName()}</td>
                                </tr>
                                <tr>
                                  <th className="ps-0" scope="row">Email :</th>
                                  <td className="text-muted">{formData.email}</td>
                                </tr>
                                <tr>
                                  <th className="ps-0" scope="row">Mobile :</th>
                                  <td className="text-muted">{formData.phone}</td>
                                </tr>
                                <tr>
                                  <th className="ps-0" scope="row">Location :</th>
                                  <td className="text-muted">{formData.personal_info.city}, {formData.personal_info.country}</td>
                                </tr>
                                <tr>
                                  <th className="ps-0" scope="row">Member Since</th>
                                  <td className="text-muted">{formData.created_at}</td>
                                </tr>
                              </tbody>
                            </Table>
                          </div>
                        </CardBody>
                      </Card>

                      <Card>
                        <CardBody>
                          <div className="d-flex align-items-center mb-4">
                            <div className="flex-grow-1">
                              <h5 className="card-title mb-0">Application Stats</h5>
                            </div>
                          </div>
                          
                          <div className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="text-muted">Total Applications</span>
                              <span className="fw-semibold">{formData.application_stats.total_applications}</span>
                            </div>
                            <Progress value={(formData.application_stats.total_applications / 20) * 100} color="primary" />
                          </div>

                          <div className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="text-muted">Active Applications</span>
                              <span className="fw-semibold">{formData.application_stats.active_applications}</span>
                            </div>
                            <Progress value={(formData.application_stats.active_applications / 10) * 100} color="info" />
                          </div>

                          <div className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="text-muted">Interviews</span>
                              <span className="fw-semibold">{formData.application_stats.interviews_scheduled}</span>
                            </div>
                            <Progress value={(formData.application_stats.interviews_scheduled / 5) * 100} color="warning" />
                          </div>

                          <div className="mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span className="text-muted">Offers</span>
                              <span className="fw-semibold">{formData.application_stats.offers_received}</span>
                            </div>
                            <Progress value={(formData.application_stats.offers_received / 5) * 100} color="success" />
                          </div>
                        </CardBody>
                      </Card>

                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-4">Skills</h5>
                          <div className="d-flex flex-wrap gap-2 fs-15">
                            {formData.skills.map((skill, index) => (
                              <Badge key={index} className="badge badge-soft-primary">
                                {skill}
                                {isEditing && (
                                  <button
                                    onClick={() => handleRemoveSkill(index)}
                                    className="btn btn-link p-0 ms-1"
                                    style={{ fontSize: '10px' }}
                                  >
                                    ×
                                  </button>
                                )}
                              </Badge>
                            ))}
                          </div>
                          
                          {isEditing && (
                            <div className="mt-3">
                              <div className="d-flex gap-2 mb-2">
                                <Input
                                  type="text"
                                  value={newSkill}
                                  onChange={(e) => setNewSkill(e.target.value)}
                                  placeholder="Add new skill"
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddSkill();
                                    }
                                  }}
                                />
                                <Button color="primary" onClick={handleAddSkill}>
                                  Add
                                </Button>
                              </div>
                              <Dropdown isOpen={skillsDropdownOpen} toggle={toggleSkillsDropdown}>
                                <DropdownToggle color="light" className="w-100">
                                  Choose from Common Skills
                                </DropdownToggle>
                                <DropdownMenu style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                  {availableSkills.map((skill, index) => (
                                    <DropdownItem 
                                      key={index}
                                      onClick={() => addSkillFromDropdown(skill)}
                                      disabled={formData.skills.includes(skill)}
                                    >
                                      {skill}
                                    </DropdownItem>
                                  ))}
                                </DropdownMenu>
                              </Dropdown>
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    </Col>
                    
                    <Col xxl={9}>
                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-3">About</h5>
                          <p>
                            Senior Software Engineer with extensive experience in full-stack development, 
                            specializing in React, Node.js, and cloud technologies. Passionate about creating 
                            scalable and efficient solutions that solve real-world problems.
                          </p>
                          <p>
                            Currently working at Tech Solutions Ltd., leading a team of developers to deliver 
                            high-quality software products. Strong background in both frontend and backend 
                            development, with expertise in modern JavaScript frameworks, database design, 
                            and DevOps practices.
                          </p>
                          
                          <Row>
                            <Col xs={6} md={4}>
                              <div className="d-flex mt-4">
                                <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                  <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                    <i className="ri-briefcase-line"></i>
                                  </div>
                                </div>
                                <div className="flex-grow-1 overflow-hidden">
                                  <p className="mb-1">Current Role :</p>
                                  <h6 className="text-truncate mb-0">{formData.current_designation}</h6>
                                </div>
                              </div>
                            </Col>

                            <Col xs={6} md={4}>
                              <div className="d-flex mt-4">
                                <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                  <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                    <i className="ri-building-line"></i>
                                  </div>
                                </div>
                                <div className="flex-grow-1 overflow-hidden">
                                  <p className="mb-1">Company :</p>
                                  <h6 className="text-truncate mb-0">{formData.current_company}</h6>
                                </div>
                              </div>
                            </Col>

                            <Col xs={6} md={4}>
                              <div className="d-flex mt-4">
                                <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                  <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                    <i className="ri-global-line"></i>
                                  </div>
                                </div>
                                <div className="flex-grow-1 overflow-hidden">
                                  <p className="mb-1">Portfolio :</p>
                                  <a href={formData.portfolio_url} target="_blank" rel="noopener noreferrer" className="fw-semibold text-truncate d-block">
                                    {formData.portfolio_url}
                                  </a>
                                </div>
                              </div>
                            </Col>
                          </Row>
                        </CardBody>
                      </Card>

                      <Row>
                        <Col lg={12}>
                          <Card>
                            <CardHeader className="align-items-center d-flex">
                              <h4 className="card-title mb-0 me-2">Recent Activity</h4>
                              <div className="flex-shrink-0 ms-auto">
                                <Button color="light" size="sm" onClick={() => setActivityModal(true)}>
                                  View All
                                </Button>
                              </div>
                            </CardHeader>
                            <CardBody>
                              <div className="acitivity-timeline">
                                {activityLogs.slice(0, 5).map(activity => (
                                  <div key={activity.id} className="acitivity-item d-flex">
                                    <div className="flex-shrink-0">
                                      <div className="avatar-xs acitivity-avatar">
                                        <div className="avatar-title bg-soft-primary text-primary rounded-circle">
                                          <i className={activity.icon}></i>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex-grow-1 ms-3">
                                      <h6 className="mb-1">{activity.action}</h6>
                                      <p className="text-muted mb-2">{activity.description}</p>
                                      <small className="mb-0 text-muted">{activity.time}</small>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardBody>
                          </Card>
                        </Col>
                      </Row>

                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-4">Certifications</h5>
                          <Row>
                            {certificates.map(cert => (
                              <Col xxl={4} sm={6} key={cert.id}>
                                <Card className="profile-project-card shadow-none profile-project-success mb-0">
                                  <CardBody className="p-4">
                                    <div className="d-flex">
                                      <div className="flex-grow-1 text-muted overflow-hidden">
                                        <h5 className="fs-14 text-truncate mb-1">
                                          <span className="text-dark">{cert.name}</span>
                                        </h5>
                                        <p className="text-muted text-truncate mb-0">
                                          {cert.issuer}
                                        </p>
                                        <p className="text-muted mb-0">
                                          Issued: {cert.date}
                                        </p>
                                      </div>
                                      <div className="flex-shrink-0 ms-2">
                                        {cert.verified ? (
                                          <Badge color="success" className="fs-10">Verified</Badge>
                                        ) : (
                                          <Badge color="warning" className="fs-10">Pending</Badge>
                                        )}
                                      </div>
                                    </div>
                                  </CardBody>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                          
                          {isEditing && (
                            <div className="mt-4">
                              <h6 className="fw-bold mb-3">Add New Certificate</h6>
                              <Row className="g-2 mb-3">
                                <Col md={6}>
                                  <Input
                                    type="text"
                                    placeholder="Certificate Name"
                                    value={newCertificate.name}
                                    onChange={(e) => setNewCertificate({ ...newCertificate, name: e.target.value })}
                                  />
                                </Col>
                                <Col md={6}>
                                  <Input
                                    type="text"
                                    placeholder="Issuing Organization"
                                    value={newCertificate.issuer}
                                    onChange={(e) => setNewCertificate({ ...newCertificate, issuer: e.target.value })}
                                  />
                                </Col>
                              </Row>
                              <Row className="g-2 mb-3">
                                <Col md={6}>
                                  <Input
                                    type="date"
                                    value={newCertificate.date}
                                    onChange={(e) => setNewCertificate({ ...newCertificate, date: e.target.value })}
                                  />
                                </Col>
                                <Col md={6}>
                                  <FormGroup check>
                                    <Input
                                      type="checkbox"
                                      checked={newCertificate.verified}
                                      onChange={(e) => setNewCertificate({ ...newCertificate, verified: e.target.checked })}
                                    />
                                    <Label check>Verified</Label>
                                  </FormGroup>
                                </Col>
                              </Row>
                              <Button color="primary" onClick={handleAddCertificate}>
                                Add Certificate
                              </Button>
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>
                </TabPane>

                {/* Tab 2: Education & Experience */}
                <TabPane tabId="2">
                  <Card>
                    <CardBody>
                      <h5 className="card-title mb-4">Education</h5>
                      <div className="accordion accordion-flush" id="educationAccordion">
                        {formData.education_info.map((edu, index) => (
                          <div key={edu.id} className="accordion-item border-0">
                            <div className="accordion-header">
                              <button className="accordion-button p-2 shadow-none" type="button" id={`educationHeading${index}`}>
                                <div className="d-flex w-100">
                                  <div className="flex-shrink-0">
                                    <div className="avatar-xs">
                                      <div className="avatar-title bg-light text-primary rounded-circle">
                                        <i className="ri-graduation-cap-line"></i>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex-grow-1 ms-3">
                                    <h6 className="fs-14 mb-1">{edu.class}</h6>
                                    <small className="text-muted">{edu.institute_name}</small>
                                  </div>
                                  <div className="flex-shrink-0">
                                    <small className="text-muted">{edu.start_date} - {edu.end_date}</small>
                                  </div>
                                </div>
                              </button>
                            </div>
                            <UncontrolledCollapse toggler={`#educationHeading${index}`} defaultOpen={index === 0}>
                              <div className="accordion-body ms-2 ps-5">
                                <div className="d-flex justify-content-between">
                                  <div>
                                    <p className="mb-1">
                                      <strong>Grade:</strong> {edu.marks_obtained}/{edu.total_marks} 
                                      ({((edu.marks_obtained / edu.total_marks) * 100).toFixed(1)}%)
                                    </p>
                                  </div>
                                  {isEditing && (
                                    <Button
                                      size="sm"
                                      color="danger"
                                      onClick={() => handleRemoveEducation(edu.id)}
                                    >
                                      Remove
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </UncontrolledCollapse>
                          </div>
                        ))}
                      </div>
                      
                      {isEditing && (
                        <div className="mt-4">
                          <h6 className="fw-bold mb-3">Add New Education</h6>
                          <Row className="g-2 mb-3">
                            <Col md={6}>
                              <Input
                                type="text"
                                placeholder="Degree/Class"
                                value={newEducation.class}
                                onChange={(e) => setNewEducation({ ...newEducation, class: e.target.value })}
                              />
                            </Col>
                            <Col md={6}>
                              <Input
                                type="text"
                                placeholder="Institution Name"
                                value={newEducation.institute_name}
                                onChange={(e) => setNewEducation({ ...newEducation, institute_name: e.target.value })}
                              />
                            </Col>
                          </Row>
                          <Row className="g-2 mb-3">
                            <Col md={3}>
                              <Input
                                type="number"
                                placeholder="Marks Obtained"
                                value={newEducation.marks_obtained}
                                onChange={(e) => setNewEducation({ ...newEducation, marks_obtained: e.target.value })}
                              />
                            </Col>
                            <Col md={3}>
                              <Input
                                type="number"
                                placeholder="Total Marks"
                                value={newEducation.total_marks}
                                onChange={(e) => setNewEducation({ ...newEducation, total_marks: e.target.value })}
                              />
                            </Col>
                            <Col md={3}>
                              <Input
                                type="date"
                                placeholder="Start Date"
                                value={newEducation.start_date}
                                onChange={(e) => setNewEducation({ ...newEducation, start_date: e.target.value })}
                              />
                            </Col>
                            <Col md={3}>
                              <Input
                                type="date"
                                placeholder="End Date"
                                value={newEducation.end_date}
                                onChange={(e) => setNewEducation({ ...newEducation, end_date: e.target.value })}
                              />
                            </Col>
                          </Row>
                          <Button color="primary" onClick={handleAddEducation}>
                            Add Education
                          </Button>
                        </div>
                      )}
                    </CardBody>
                  </Card>

                  <Card className="mt-4">
                    <CardBody>
                      <h5 className="card-title mb-4">Work Experience</h5>
                      <div className="accordion accordion-flush" id="experienceAccordion">
                        {formData.experience_info.map((exp, index) => (
                          <div key={exp.id} className="accordion-item border-0">
                            <div className="accordion-header">
                              <button className="accordion-button p-2 shadow-none" type="button" id={`experienceHeading${index}`}>
                                <div className="d-flex w-100">
                                  <div className="flex-shrink-0">
                                    <div className="avatar-xs">
                                      <div className="avatar-title bg-light text-primary rounded-circle">
                                        <i className="ri-briefcase-line"></i>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex-grow-1 ms-3">
                                    <h6 className="fs-14 mb-1">{exp.job_title}</h6>
                                    <small className="text-muted">{exp.company_name}</small>
                                  </div>
                                  <div className="flex-shrink-0">
                                    <small className="text-muted">
                                      {exp.start_date} - {exp.is_current_job ? 'Present' : exp.end_date}
                                    </small>
                                    {exp.is_current_job && (
                                      <Badge color="success" className="ms-2">Current</Badge>
                                    )}
                                  </div>
                                </div>
                              </button>
                            </div>
                            <UncontrolledCollapse toggler={`#experienceHeading${index}`} defaultOpen={index === 0}>
                              <div className="accordion-body ms-2 ps-5">
                                <div className="d-flex justify-content-between mb-2">
                                  <div>
                                    <p className="mb-1">
                                      <strong>Location:</strong> {exp.location}
                                    </p>
                                    <p className="mb-3">
                                      {exp.description}
                                    </p>
                                  </div>
                                  {isEditing && (
                                    <Button
                                      size="sm"
                                      color="danger"
                                      onClick={() => handleRemoveExperience(exp.id)}
                                    >
                                      Remove
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </UncontrolledCollapse>
                          </div>
                        ))}
                      </div>
                      
                      {isEditing && (
                        <div className="mt-4">
                          <h6 className="fw-bold mb-3">Add New Experience</h6>
                          <Row className="g-2 mb-3">
                            <Col md={6}>
                              <Input
                                type="text"
                                placeholder="Job Title"
                                value={newExperience.job_title}
                                onChange={(e) => setNewExperience({ ...newExperience, job_title: e.target.value })}
                              />
                            </Col>
                            <Col md={6}>
                              <Input
                                type="text"
                                placeholder="Company Name"
                                value={newExperience.company_name}
                                onChange={(e) => setNewExperience({ ...newExperience, company_name: e.target.value })}
                              />
                            </Col>
                          </Row>
                          <Row className="g-2 mb-3">
                            <Col md={6}>
                              <Input
                                type="text"
                                placeholder="Location"
                                value={newExperience.location}
                                onChange={(e) => setNewExperience({ ...newExperience, location: e.target.value })}
                              />
                            </Col>
                            <Col md={3}>
                              <Input
                                type="date"
                                placeholder="Start Date"
                                value={newExperience.start_date}
                                onChange={(e) => setNewExperience({ ...newExperience, start_date: e.target.value })}
                              />
                            </Col>
                            <Col md={3}>
                              <Input
                                type="date"
                                placeholder="End Date"
                                value={newExperience.end_date}
                                onChange={(e) => setNewExperience({ ...newExperience, end_date: e.target.value })}
                              />
                            </Col>
                          </Row>
                          <Row className="g-2 mb-3">
                            <Col md={12}>
                              <Input
                                type="textarea"
                                placeholder="Job Description"
                                value={newExperience.description}
                                onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                                rows="3"
                              />
                            </Col>
                          </Row>
                          <FormGroup check className="mb-3">
                            <Input
                              type="checkbox"
                              checked={newExperience.is_current_job}
                              onChange={(e) => setNewExperience({ ...newExperience, is_current_job: e.target.checked })}
                            />
                            <Label check>This is my current job</Label>
                          </FormGroup>
                          <Button color="primary" onClick={handleAddExperience}>
                            Add Experience
                          </Button>
                        </div>
                      )}
                    </CardBody>
                  </Card>
                </TabPane>

                {/* Tab 3: Financial & Family */}
                <TabPane tabId="3">
                  <Row>
                    <Col lg={8}>
                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-4">Family Information</h5>
                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Father's Name</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.father_name}
                                    onChange={(e) => handleNestedInputChange('family_info', 'father_name', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.father_name}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Father's Occupation</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.father_occupation}
                                    onChange={(e) => handleNestedInputChange('family_info', 'father_occupation', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.father_occupation}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>

                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Father's Contact</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.father_contact_no}
                                    onChange={(e) => handleNestedInputChange('family_info', 'father_contact_no', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.father_contact_no}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Father's CNIC</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.father_cnic_no}
                                    onChange={(e) => handleNestedInputChange('family_info', 'father_cnic_no', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.father_cnic_no}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>

                          <hr className="my-4" />

                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Mother's Name</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.mother_name}
                                    onChange={(e) => handleNestedInputChange('family_info', 'mother_name', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.mother_name}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Mother's Occupation</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.mother_occupation}
                                    onChange={(e) => handleNestedInputChange('family_info', 'mother_occupation', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.mother_occupation}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>

                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Mother's Contact</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.mother_contact_no}
                                    onChange={(e) => handleNestedInputChange('family_info', 'mother_contact_no', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.mother_contact_no}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Mother's CNIC</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.family_info.mother_cnic_no}
                                    onChange={(e) => handleNestedInputChange('family_info', 'mother_cnic_no', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.family_info.mother_cnic_no}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>
                        </CardBody>
                      </Card>

                      <Card className="mt-4">
                        <CardBody>
                          <h5 className="card-title mb-4">Bank Information</h5>
                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Account Title</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.bank_info.account_title}
                                    onChange={(e) => handleNestedInputChange('bank_info', 'account_title', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.bank_info.account_title}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Bank Name</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.bank_info.bank_name}
                                    onChange={(e) => handleNestedInputChange('bank_info', 'bank_name', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.bank_info.bank_name}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>

                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Account Number</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.bank_info.bank_account_no}
                                    onChange={(e) => handleNestedInputChange('bank_info', 'bank_account_no', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.bank_info.bank_account_no}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Branch Code</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.bank_info.branch_code}
                                    onChange={(e) => handleNestedInputChange('bank_info', 'branch_code', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.bank_info.branch_code}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>

                          <FormGroup className="mb-3">
                            <Label>Bank Address</Label>
                            {isEditing ? (
                              <Input
                                type="textarea"
                                rows="2"
                                value={formData.bank_info.bank_address}
                                onChange={(e) => handleNestedInputChange('bank_info', 'bank_address', e.target.value)}
                              />
                            ) : (
                              <div className="form-control-plaintext">
                                {formData.bank_info.bank_address}
                              </div>
                            )}
                          </FormGroup>
                        </CardBody>
                      </Card>

                      <Card className="mt-4">
                        <CardBody>
                          <h5 className="card-title mb-4">Vehicle Information</h5>
                          <Row>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Vehicle Type</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.vehicle_info.vehicle_type}
                                    onChange={(e) => handleNestedInputChange('vehicle_info', 'vehicle_type', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.vehicle_info.vehicle_type}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                            <Col md={6}>
                              <FormGroup className="mb-3">
                                <Label>Vehicle Number</Label>
                                {isEditing ? (
                                  <Input
                                    type="text"
                                    value={formData.vehicle_info.vehicle_no}
                                    onChange={(e) => handleNestedInputChange('vehicle_info', 'vehicle_no', e.target.value)}
                                  />
                                ) : (
                                  <div className="form-control-plaintext">
                                    {formData.vehicle_info.vehicle_no}
                                  </div>
                                )}
                              </FormGroup>
                            </Col>
                          </Row>

                          <FormGroup className="mb-3">
                            <Label>License Number</Label>
                            {isEditing ? (
                              <Input
                                type="text"
                                value={formData.vehicle_info.license_no}
                                onChange={(e) => handleNestedInputChange('vehicle_info', 'license_no', e.target.value)}
                              />
                            ) : (
                              <div className="form-control-plaintext">
                                {formData.vehicle_info.license_no}
                              </div>
                            )}
                          </FormGroup>
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>
                </TabPane>

                {/* Tab 4: Documents & Projects */}
                <TabPane tabId="4">
                  <Card>
                    <CardBody>
                      <div className="d-flex align-items-center mb-4">
                        <h5 className="card-title flex-grow-1 mb-0">Documents</h5>
                        <div className="flex-shrink-0">
                          <Button color="danger" onClick={() => setUploadModal(true)}>
                            <i className="ri-upload-2-fill me-1 align-bottom"></i> Upload File
                          </Button>
                        </div>
                      </div>
                      
                      <div className="table-responsive">
                        <Table className="table-borderless align-middle mb-0">
                          <thead className="table-light">
                            <tr>
                              <th scope="col">File Name</th>
                              <th scope="col">Type</th>
                              <th scope="col">Size</th>
                              <th scope="col">Upload Date</th>
                              <th scope="col">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {documents.map(doc => (
                              <tr key={doc.id}>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <div className="avatar-sm">
                                      <div className={`avatar-title bg-soft-${doc.iconBackgroundClass} text-${doc.iconBackgroundClass} rounded fs-20`}>
                                        <i className={doc.icon}></i>
                                      </div>
                                    </div>
                                    <div className="ms-3 flex-grow-1">
                                      <h6 className="fs-15 mb-0">{doc.name}</h6>
                                    </div>
                                  </div>
                                </td>
                                <td>{doc.type}</td>
                                <td>{doc.size}</td>
                                <td>{doc.uploadDate}</td>
                                <td>
                                  <UncontrolledDropdown direction='start'>
                                    <DropdownToggle tag="a" className="btn btn-light btn-icon">
                                      <i className="ri-equalizer-fill"></i>
                                    </DropdownToggle>
                                    <DropdownMenu>
                                      <DropdownItem><i className="ri-eye-fill me-2 align-middle text-muted" />View</DropdownItem>
                                      <DropdownItem><i className="ri-download-2-fill me-2 align-middle text-muted" />Download</DropdownItem>
                                      <DropdownItem divider />
                                      <DropdownItem><i className="ri-delete-bin-5-line me-2 align-middle text-muted" />Delete</DropdownItem>
                                    </DropdownMenu>
                                  </UncontrolledDropdown>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </CardBody>
                  </Card>

                  <Card className="mt-4">
                    <CardBody>
                      <h5 className="card-title mb-4">Projects</h5>
                      <Row>
                        {formData.candidate_projects.map(project => (
                          <Col xxl={4} sm={6} key={project.id}>
                            <Card className={`profile-project-card shadow-none profile-project-${project.cardBorderColor} mb-0`}>
                              <CardBody className="p-4">
                                <div className="d-flex">
                                  <div className="flex-grow-1 text-muted overflow-hidden">
                                    <h5 className="fs-14 text-truncate mb-1">
                                      <span className="text-dark">{project.project_title}</span>
                                    </h5>
                                    <p className="text-muted text-truncate mb-2">
                                      {project.project_url ? (
                                        <a href={project.project_url} target="_blank" rel="noopener noreferrer" className="text-primary">
                                          {project.project_url}
                                        </a>
                                      ) : 'No URL provided'}
                                    </p>
                                    <p className="text-muted mb-0">
                                      {project.start_date} - {project.end_date}
                                    </p>
                                  </div>
                                </div>
                                <div className="mt-3">
                                  <p className="text-muted mb-0" style={{ fontSize: '13px' }}>
                                    {project.description}
                                  </p>
                                </div>
                              </CardBody>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                      
                      <div className="text-center mt-4">
                        <Link to="#" className="text-success">
                          <i className="mdi mdi-loading mdi-spin fs-20 align-middle me-2"></i>
                          Load more
                        </Link>
                      </div>
                    </CardBody>
                  </Card>
                </TabPane>

                {/* Tab 5: Job Search Stats */}
                <TabPane tabId="5">
                  <Row>
                    <Col lg={8}>
                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-4">Application Status Distribution</h5>
                          <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={applicationData}
                                  cx="50%"
                                  cy="50%"
                                  labelLine={false}
                                  label={(entry) => `${entry.status}: ${entry.count}`}
                                  outerRadius={80}
                                  fill="#8884d8"
                                  dataKey="count"
                                >
                                  {applicationData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                        </CardBody>
                      </Card>

                      <Card className="mt-4">
                        <CardBody>
                          <h5 className="card-title mb-4">Skill Distribution</h5>
                          <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={skillDistributionData}
                                  cx="50%"
                                  cy="50%"
                                  labelLine={false}
                                  label={(entry) => `${entry.name}: ${entry.value}%`}
                                  outerRadius={80}
                                  fill="#8884d8"
                                  dataKey="value"
                                >
                                  {skillDistributionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                        </CardBody>
                      </Card>

                      <Card className="mt-4">
                        <CardBody>
                          <h5 className="card-title mb-4">Job Search Performance</h5>
                          <Row>
                            <Col md={6}>
                              <Card className="border-0 shadow-sm mb-3">
                                <CardBody>
                                  <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                      <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                        <i className="ri-eye-line"></i>
                                      </div>
                                    </div>
                                    <div className="flex-grow-1 overflow-hidden">
                                      <p className="mb-1">Profile Views</p>
                                      <h5 className="text-truncate mb-0">{formData.job_search_metrics.profile_views}</h5>
                                    </div>
                                  </div>
                                </CardBody>
                              </Card>
                            </Col>
                            <Col md={6}>
                              <Card className="border-0 shadow-sm mb-3">
                                <CardBody>
                                  <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                      <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                        <i className="ri-message-2-line"></i>
                                      </div>
                                    </div>
                                    <div className="flex-grow-1 overflow-hidden">
                                      <p className="mb-1">Recruiter Contacts</p>
                                      <h5 className="text-truncate mb-0">{formData.job_search_metrics.recruiter_contacts}</h5>
                                    </div>
                                  </div>
                                </CardBody>
                              </Card>
                            </Col>
                          </Row>
                          <Row>
                            <Col md={6}>
                              <Card className="border-0 shadow-sm mb-3">
                                <CardBody>
                                  <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                      <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                        <i className="ri-reply-line"></i>
                                      </div>
                                    </div>
                                    <div className="flex-grow-1 overflow-hidden">
                                      <p className="mb-1">Response Rate</p>
                                      <h5 className="text-truncate mb-0">{formData.job_search_metrics.response_rate}%</h5>
                                    </div>
                                  </div>
                                </CardBody>
                              </Card>
                            </Col>
                            <Col md={6}>
                              <Card className="border-0 shadow-sm mb-3">
                                <CardBody>
                                  <div className="d-flex align-items-center">
                                    <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                      <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                        <i className="ri-calendar-schedule-line"></i>
                                      </div>
                                    </div>
                                    <div className="flex-grow-1 overflow-hidden">
                                      <p className="mb-1">Interview Rate</p>
                                      <h5 className="text-truncate mb-0">{formData.job_search_metrics.interview_rate}%</h5>
                                    </div>
                                  </div>
                                </CardBody>
                              </Card>
                            </Col>
                          </Row>
                        </CardBody>
                      </Card>
                    </Col>

                    <Col lg={4}>
                      <Card>
                        <CardBody>
                          <h5 className="card-title mb-4">Job Search Tips</h5>
                          <div className="mb-3">
                            <div className="d-flex align-items-start mb-3">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                  <i className="ri-check-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Complete Your Profile</h6>
                                <p className="text-muted mb-0">Profiles with 90%+ completion get 3x more views</p>
                              </div>
                            </div>

                            <div className="d-flex align-items-start mb-3">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                  <i className="ri-check-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Add Projects & Certificates</h6>
                                <p className="text-muted mb-0">Showcase your practical experience</p>
                              </div>
                            </div>

                            <div className="d-flex align-items-start mb-3">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                  <i className="ri-check-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Customize Applications</h6>
                                <p className="text-muted mb-0">Tailor your applications for each job</p>
                              </div>
                            </div>

                            <div className="d-flex align-items-start">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                  <i className="ri-check-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Follow Up</h6>
                                <p className="text-muted mb-0">Follow up on applications after 5-7 days</p>
                              </div>
                            </div>
                          </div>

                          <Button color="primary" className="w-100 mt-3">
                            <i className="ri-search-line me-2"></i> Browse Jobs
                          </Button>
                        </CardBody>
                      </Card>

                      <Card className="mt-4">
                        <CardBody>
                          <h5 className="card-title mb-4">Recent Applications</h5>
                          <div className="mb-3">
                            <div className="d-flex align-items-start mb-3">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                                  <i className="ri-briefcase-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Senior React Developer</h6>
                                <p className="text-muted mb-1">TechCorp Inc.</p>
                                <Badge color="info" pill>Under Review</Badge>
                              </div>
                            </div>

                            <div className="d-flex align-items-start mb-3">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-success">
                                  <i className="ri-briefcase-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Full Stack Developer</h6>
                                <p className="text-muted mb-1">Digital Innovations</p>
                                <Badge color="success" pill>Interview Scheduled</Badge>
                              </div>
                            </div>

                            <div className="d-flex align-items-start">
                              <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                                <div className="avatar-title bg-light rounded-circle fs-16 text-warning">
                                  <i className="ri-briefcase-line"></i>
                                </div>
                              </div>
                              <div className="flex-grow-1 overflow-hidden">
                                <h6 className="fs-14 text-truncate mb-1">Node.js Backend Engineer</h6>
                                <p className="text-muted mb-1">StartupXYZ</p>
                                <Badge color="warning" pill>Applied</Badge>
                              </div>
                            </div>
                          </div>

                          <Button color="light" className="w-100 mt-3">
                            <i className="ri-eye-line me-2"></i> View All Applications
                          </Button>
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>
                </TabPane>
              </TabContent>
            </div>
          </Col>
        </Row>

        {/* Action Buttons */}
        {isEditing && (
          <Row className="mt-4">
            <Col>
              <Card>
                <CardBody className="d-flex justify-content-end gap-3">
                  <Button color="light" onClick={handleCancel}>
                    Cancel
                  </Button>
                  <Button color="primary" onClick={handleSave}>
                    Save All Changes
                  </Button>
                </CardBody>
              </Card>
            </Col>
          </Row>
        )}
      </Container>

      {/* Upload Document Modal */}
      <Modal isOpen={uploadModal} toggle={() => setUploadModal(false)} centered>
        <ModalHeader toggle={() => setUploadModal(false)}>
          Upload Document
        </ModalHeader>
        <ModalBody>
          <Form>
            <FormGroup>
              <Label for="documentType">Document Type</Label>
              <Input
                type="select"
                id="documentType"
                value={newDocument.type}
                onChange={(e) => setNewDocument({ ...newDocument, type: e.target.value })}
              >
                <option value="">Select Type</option>
                <option>CNIC</option>
                <option>Degree Certificate</option>
                <option>Experience Letter</option>
                <option>Resume/CV</option>
                <option>Other</option>
              </Input>
            </FormGroup>

            <FormGroup>
              <Label for="fileUpload">Choose File</Label>
              <Input
                type="file"
                id="fileUpload"
                onChange={handleFileSelect}
              />
              {selectedFile && (
                <div className="mt-2">
                  <Badge color="info">
                    <i className="ri-file-line me-1"></i>
                    {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </Badge>
                </div>
              )}
            </FormGroup>

            {uploadProgress > 0 && (
              <FormGroup>
                <Label>Upload Progress</Label>
                <Progress value={uploadProgress} color="primary" />
                <small className="text-muted">{uploadProgress}% complete</small>
              </FormGroup>
            )}
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="light" onClick={() => setUploadModal(false)}>
            Cancel
          </Button>
          <Button
            color="primary"
            onClick={handleFileUpload}
            disabled={!selectedFile || uploadProgress > 0}
          >
            {uploadProgress > 0 ? 'Uploading...' : 'Upload Document'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Activity Log Modal */}
      <Modal isOpen={activityModal} toggle={() => setActivityModal(false)} centered size="lg">
        <ModalHeader toggle={() => setActivityModal(false)}>
          Recent Activity
        </ModalHeader>
        <ModalBody>
          <ListGroup flush>
            {activityLogs.map(activity => (
              <ListGroupItem key={activity.id} className="border-0">
                <div className="d-flex align-items-start">
                  <div className="flex-shrink-0 avatar-xs align-self-center me-3">
                    <div className="avatar-title bg-light rounded-circle fs-16 text-primary">
                      <i className={activity.icon}></i>
                    </div>
                  </div>
                  <div className="flex-grow-1 overflow-hidden">
                    <h6 className="fs-14 text-truncate mb-1">{activity.action}</h6>
                    <p className="text-muted mb-1">{activity.description}</p>
                    <small className="text-muted">{activity.time}</small>
                  </div>
                </div>
              </ListGroupItem>
            ))}
          </ListGroup>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={() => setActivityModal(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      {/* Notifications Modal */}
      <Modal isOpen={notificationModal} toggle={() => setNotificationModal(false)} centered size="lg">
        <ModalHeader toggle={() => setNotificationModal(false)}>
          Notifications
          {unreadNotifications > 0 && (
            <Badge color="danger" className="ms-2">{unreadNotifications} new</Badge>
          )}
        </ModalHeader>
        <ModalBody>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted">Recent notifications</span>
            {unreadNotifications > 0 && (
              <Button
                size="sm"
                color="light"
                onClick={markAllAsRead}
              >
                Mark all as read
              </Button>
            )}
          </div>
          
          <ListGroup flush>
            {notifications.map(notification => (
              <ListGroupItem 
                key={notification.id} 
                className="border-0"
                style={{ 
                  backgroundColor: !notification.read ? 'rgba(13, 110, 253, 0.05)' : 'transparent'
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center mb-2">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: notification.type === 'success' ? '#198754' : 
                                        notification.type === 'warning' ? '#fd7e14' : 
                                        notification.type === 'danger' ? '#dc3545' : '#0dcaf0',
                        borderRadius: '50%',
                        marginRight: '10px'
                      }}></div>
                      <h6 className="fs-14 mb-0">{notification.title}</h6>
                      {!notification.read && (
                        <Badge color="danger" className="ms-2">New</Badge>
                      )}
                    </div>
                    <p className="text-muted mb-1">{notification.message}</p>
                    <small className="text-muted">{notification.time}</small>
                  </div>
                  {!notification.read && (
                    <Button
                      size="sm"
                      color="light"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </ListGroupItem>
            ))}
          </ListGroup>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={() => setNotificationModal(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default JobProfile;