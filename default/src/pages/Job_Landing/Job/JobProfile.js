import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Badge,
  Progress,
  Collapse,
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
  ListGroupItem
} from "reactstrap";
import classnames from 'classnames';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const JobProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('1');
  const [uploadModal, setUploadModal] = useState(false);
  const [activityModal, setActivityModal] = useState(false);
  const [notificationModal, setNotificationModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Performance Review", message: "Your quarterly review is scheduled for next week", time: "2 hours ago", read: false, type: "info" },
    { id: 2, title: "Salary Updated", message: "Your salary has been updated for this month", time: "1 day ago", read: true, type: "success" },
    { id: 3, title: "Training Opportunity", message: "New training program available for advanced React", time: "2 days ago", read: false, type: "warning" },
    { id: 4, title: "Leave Approved", message: "Your leave request for 15-20 Jan has been approved", time: "3 days ago", read: true, type: "success" }
  ]);
  
  const [certificates, setCertificates] = useState([
    { id: 1, name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", date: "2023-05-15", verified: true },
    { id: 2, name: "Google Cloud Professional", issuer: "Google", date: "2023-03-10", verified: true },
    { id: 3, name: "Project Management Professional", issuer: "PMI", date: "2022-11-20", verified: true }
  ]);
  
  const [projects, setProjects] = useState([
    { id: 1, name: "E-commerce Platform", client: "TechMart Inc.", role: "Lead Developer", status: "Completed", progress: 100 },
    { id: 2, name: "Hospital Management System", client: "City Hospital", role: "Full Stack Developer", status: "In Progress", progress: 75 },
    { id: 3, name: "Mobile Banking App", client: "National Bank", role: "Backend Developer", status: "Completed", progress: 100 }
  ]);

  const [documents, setDocuments] = useState([
    { id: 1, name: "Employment Contract.pdf", type: "Contract", size: "2.4 MB", uploadDate: "2023-01-15" },
    { id: 2, name: "CNIC Front.jpg", type: "Identification", size: "1.2 MB", uploadDate: "2023-01-16" },
    { id: 3, name: "Degree Certificate.pdf", type: "Education", size: "3.1 MB", uploadDate: "2023-01-20" },
    { id: 4, name: "Experience Letter.pdf", type: "Employment", size: "1.8 MB", uploadDate: "2023-02-01" }
  ]);

  const [activityLogs, setActivityLogs] = useState([
    { id: 1, action: "Profile Updated", description: "Updated personal information", time: "2 hours ago", icon: "ri-user-line" },
    { id: 2, action: "Document Uploaded", description: "Uploaded degree certificate", time: "1 day ago", icon: "ri-file-upload-line" },
    { id: 3, action: "Skill Added", description: "Added 'React Native' to skills", time: "2 days ago", icon: "ri-add-circle-line" },
    { id: 4, action: "Login", description: "Logged in from new device", time: "3 days ago", icon: "ri-login-box-line" },
    { id: 5, action: "Password Changed", description: "Changed account password", time: "1 week ago", icon: "ri-lock-password-line" }
  ]);

  // Performance data for charts
  const performanceData = [
    { month: 'Jan', productivity: 85, attendance: 95, quality: 88 },
    { month: 'Feb', productivity: 82, attendance: 96, quality: 90 },
    { month: 'Mar', productivity: 88, attendance: 94, quality: 87 },
    { month: 'Apr', productivity: 90, attendance: 97, quality: 92 },
    { month: 'May', productivity: 87, attendance: 95, quality: 89 },
    { month: 'Jun', productivity: 92, attendance: 98, quality: 93 }
  ];

  const skillDistributionData = [
    { name: 'Frontend', value: 35, color: '#0F4C97' },
    { name: 'Backend', value: 30, color: '#6FC1F7' },
    { name: 'Database', value: 20, color: '#38A169' },
    { name: 'DevOps', value: 15, color: '#DD6B20' }
  ];

  // Employee data structure for HRM/Job Portal
  const [employee, setEmployee] = useState({
    // Basic Information
    fullName: "Muhammad Ali Khan",
    email: "ali.khan@maazhrm.com",
    phone: "+92 300 1234567",
    employeeId: "EMP-2023-001",
    designation: "Senior Software Engineer",
    department: "Technology",
    dateOfJoining: "2023-01-15",
    employmentType: "Full-time",
    employmentStatus: "Active",
    reportingManager: "Sarah Johnson",
    workLocation: "Karachi Office",
    
    // Personal Information
    personalInfo: {
      dateOfBirth: "1990-05-15",
      gender: "Male",
      maritalStatus: "Married",
      nationality: "Pakistani",
      cnic: "38401-1234567-8",
      cnicIssueDate: "2015-06-15",
      cnicExpDate: "2030-06-15",
      religion: "Islam",
      bloodGroup: "B+",
      emergencyContact: "+92 300 7654321",
      emergencyContactName: "Ahmed Khan"
    },
    
    // Address Information
    addressInfo: {
      currentAddress: "House No. 123, Block A, Satellite Town, Sargodha",
      permanentAddress: "House No. 456, Main Bazar, Lahore",
      city: "Sargodha",
      province: "Punjab",
      postalCode: "40100",
      country: "Pakistan"
    },
    
    // Educational Information
    educationInfo: [
      {
        degree: "MSc Computer Science",
        institution: "University of Sargodha",
        year: "2015",
        grade: "3.8/4.0"
      },
      {
        degree: "BSc Computer Science",
        institution: "University of Punjab",
        year: "2012",
        grade: "3.6/4.0"
      }
    ],
    
    // Work Experience
    experienceInfo: [
      {
        company: "Tech Solutions Ltd.",
        position: "Software Engineer",
        duration: "2018-2022",
        responsibilities: "Full stack development, Team coordination, Code reviews"
      },
      {
        company: "Digital Innovations",
        position: "Junior Developer",
        duration: "2015-2018",
        responsibilities: "Frontend development, Bug fixing, Documentation"
      }
    ],
    
    // Bank Information
    bankInfo: {
      accountTitle: "Muhammad Ali Khan",
      bankName: "MCB Bank",
      accountNo: "1234567890123",
      branchCode: "00483",
      branchName: "MCB Satellite Town Branch, Sargodha",
      iban: "PK36MCBL1234567890123456"
    },
    
    // Salary Information
    salaryInfo: {
      basicSalary: "150,000",
      houseRentAllowance: "30,000",
      medicalAllowance: "10,000",
      transportAllowance: "8,000",
      totalSalary: "198,000",
      bankAccount: "MCB-1234567890",
      paymentMethod: "Bank Transfer",
      lastIncrement: "15%",
      nextReview: "2024-01-15"
    },

    // Leave Information
    leaveInfo: {
      annualLeaves: 20,
      casualLeaves: 10,
      sickLeaves: 14,
      usedAnnual: 8,
      usedCasual: 4,
      usedSick: 2,
      pendingRequests: 1
    },

    // Performance Metrics
    performanceMetrics: {
      overallRating: 4.5,
      productivity: 92,
      attendance: 98,
      qualityOfWork: 90,
      teamCollaboration: 88
    },
    
    // Skills
    skills: ["React", "Node.js", "Python", "MongoDB", "AWS", "Docker", "Git", "REST APIs", "Agile Methodologies"],
    profileCompletion: 85
  });

  const [formData, setFormData] = useState(JSON.parse(JSON.stringify(employee)));
  const [newSkill, setNewSkill] = useState("");
  const [newCertificate, setNewCertificate] = useState({ name: "", issuer: "", date: "", verified: false });
  const [newProject, setNewProject] = useState({ name: "", client: "", role: "", status: "In Progress", progress: 0 });
  const [newDocument, setNewDocument] = useState({ name: "", type: "", file: null });

  // Maaz HRM Colors
  const maazColors = {
    primary: '#0F4C97',
    accent: '#6FC1F7',
    dark: '#2D3748',
    light: '#718096',
    background: '#F7FAFC',
    white: '#FFFFFF',
    success: '#38A169',
    warning: '#DD6B20',
    danger: '#E53E3E',
    info: '#3182CE'
  };

  // Calculate remaining leaves
  const calculateRemainingLeaves = () => {
    const remainingAnnual = formData.leaveInfo.annualLeaves - formData.leaveInfo.usedAnnual;
    const remainingCasual = formData.leaveInfo.casualLeaves - formData.leaveInfo.usedCasual;
    const remainingSick = formData.leaveInfo.sickLeaves - formData.leaveInfo.usedSick;
    return { remainingAnnual, remainingCasual, remainingSick };
  };

  const remainingLeaves = calculateRemainingLeaves();

  // Toggle tabs
  const toggleTab = (tab) => {
    if (activeTab !== tab) setActiveTab(tab);
  };

  // Handle input change for main level properties
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle input change for nested objects
  const handleNestedInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Handle save function
  const handleSave = () => {
    setEmployee(JSON.parse(JSON.stringify(formData)));
    setIsEditing(false);
    
    // Add activity log
    const newActivity = {
      id: activityLogs.length + 1,
      action: "Profile Updated",
      description: "Updated profile information",
      time: "Just now",
      icon: "ri-save-line"
    };
    setActivityLogs([newActivity, ...activityLogs]);
    
    // Show success message
    alert('Profile updated successfully!');
  };

  // Handle cancel function
  const handleCancel = () => {
    setFormData(JSON.parse(JSON.stringify(employee)));
    setIsEditing(false);
  };

  // Toggle section
  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  // Add new skill
  const handleAddSkill = () => {
    if (newSkill.trim()) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill("");
    }
  };

  // Remove skill
  const handleRemoveSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  // Add new certificate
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

  // Remove certificate
  const handleRemoveCertificate = (id) => {
    setCertificates(certificates.filter(cert => cert.id !== id));
  };

  // Add new project
  const handleAddProject = () => {
    if (newProject.name.trim() && newProject.client.trim()) {
      const newProj = {
        id: projects.length + 1,
        ...newProject
      };
      setProjects([...projects, newProj]);
      setNewProject({ name: "", client: "", role: "", status: "In Progress", progress: 0 });
    }
  };

  // Remove project
  const handleRemoveProject = (id) => {
    setProjects(projects.filter(project => project.id !== id));
  };

  // Handle file upload
  const handleFileUpload = () => {
    if (selectedFile) {
      // Simulate upload progress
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
              uploadDate: new Date().toISOString().split('T')[0]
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

  // Handle file selection
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setNewDocument({ ...newDocument, name: file.name });
    }
  };

  // Mark notification as read
  const markAsRead = (id) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({ ...notification, read: true })));
  };

  // Handle download profile
  const handleDownloadProfile = () => {
    const profileData = {
      ...formData,
      certificates,
      projects,
      documents
    };
    
    const profileString = JSON.stringify(profileData, null, 2);
    const blob = new Blob([profileString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee-profile.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Profile downloaded successfully!');
  };

  // Available skills for dropdown
  const availableSkills = [
    "React", "Angular", "Vue.js", "Node.js", "Python", "Java", "C#", "PHP",
    "MongoDB", "MySQL", "PostgreSQL", "AWS", "Azure", "Docker", "Kubernetes",
    "Git", "CI/CD", "REST APIs", "GraphQL", "Agile", "Scrum", "Project Management",
    "UI/UX Design", "Machine Learning", "Data Analysis", "DevOps", "Security"
  ];

  // Toggle skills dropdown
  const toggleSkillsDropdown = () => setSkillsDropdownOpen(prev => !prev);

  // Add skill from dropdown
  const addSkillFromDropdown = (skill) => {
    if (!formData.skills.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
    }
  };

  // Get notification badge color
  const getNotificationBadgeColor = (type) => {
    switch(type) {
      case 'success': return maazColors.success;
      case 'warning': return maazColors.warning;
      case 'danger': return maazColors.danger;
      default: return maazColors.info;
    }
  };

  // Get unread notifications count
  const unreadNotifications = notifications.filter(n => !n.read).length;

  // Render section
  const renderSection = (title, subtitle, icon, sectionName, children) => (
    <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
      <CardBody>
        <div 
          className="d-flex align-items-center justify-content-between mb-3 cursor-pointer"
          onClick={() => toggleSection(sectionName)}
          style={{ cursor: 'pointer' }}
        >
          <div className="d-flex align-items-center">
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: `${maazColors.primary}15`,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '15px'
            }}>
              <i className={icon} style={{ color: maazColors.primary, fontSize: '20px' }}></i>
            </div>
            <div>
              <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                {title}
              </h5>
              <small className="text-muted">{subtitle}</small>
            </div>
          </div>
          <i className={`ri-arrow-down-s-line ${activeSection === sectionName ? 'rotate-180' : ''}`} 
             style={{ fontSize: '24px', color: maazColors.primary, transition: 'transform 0.3s' }}></i>
        </div>

        <Collapse isOpen={activeSection === sectionName}>
          {children}
        </Collapse>
      </CardBody>
    </Card>
  );

  return (
    <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
      <Container>
        {/* Header Section */}
        <Row className="mb-5">
          <Col>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h1 className="fw-bold mb-2" style={{ color: maazColors.dark }}>
                  Employee Profile
                </h1>
                <p className="text-muted mb-0">
                  Manage your professional profile and information
                </p>
              </div>
              <div className="d-flex gap-2">
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  style={{
                    backgroundColor: isEditing ? maazColors.warning : maazColors.primary,
                    borderColor: isEditing ? maazColors.warning : maazColors.primary,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '10px 24px'
                  }}
                >
                  {isEditing ? 'Cancel Editing' : 'Edit Profile'}
                </Button>
                <Button
                  onClick={handleDownloadProfile}
                  style={{
                    backgroundColor: maazColors.success,
                    borderColor: maazColors.success,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '10px 24px'
                  }}
                >
                  <i className="ri-download-line me-2"></i> Download
                </Button>
                <Button
                  onClick={() => setNotificationModal(true)}
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px solid ${maazColors.primary}`,
                    color: maazColors.primary,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '10px 16px',
                    position: 'relative'
                  }}
                >
                  <i className="ri-notification-3-line me-2"></i>
                  {unreadNotifications > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      backgroundColor: maazColors.danger,
                      color: 'white',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {unreadNotifications}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </Col>
        </Row>

        {/* Profile Stats Row */}
        <Row className="mb-4">
          <Col md={3}>
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody className="d-flex align-items-center">
                <div style={{
                  width: '50px',
                  height: '50px',
                  backgroundColor: `${maazColors.primary}15`,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '15px'
                }}>
                  <i className="ri-user-line" style={{ color: maazColors.primary, fontSize: '24px' }}></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>Profile Score</h6>
                  <div className="d-flex align-items-center">
                    <h3 className="fw-bold mb-0 me-2" style={{ color: maazColors.primary }}>
                      {formData.profileCompletion}%
                    </h3>
                    <Progress value={formData.profileCompletion} style={{ width: '60px', height: '6px' }} />
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
          
          <Col md={3}>
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody className="d-flex align-items-center">
                <div style={{
                  width: '50px',
                  height: '50px',
                  backgroundColor: `${maazColors.success}15`,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '15px'
                }}>
                  <i className="ri-star-line" style={{ color: maazColors.success, fontSize: '24px' }}></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>Performance</h6>
                  <h3 className="fw-bold mb-0" style={{ color: maazColors.success }}>
                    {formData.performanceMetrics.overallRating}/5
                  </h3>
                </div>
              </CardBody>
            </Card>
          </Col>
          
          <Col md={3}>
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody className="d-flex align-items-center">
                <div style={{
                  width: '50px',
                  height: '50px',
                  backgroundColor: `${maazColors.info}15`,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '15px'
                }}>
                  <i className="ri-calendar-line" style={{ color: maazColors.info, fontSize: '24px' }}></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>Leaves Remaining</h6>
                  <h3 className="fw-bold mb-0" style={{ color: maazColors.info }}>
                    {remainingLeaves.remainingAnnual + remainingLeaves.remainingCasual + remainingLeaves.remainingSick}
                  </h3>
                </div>
              </CardBody>
            </Card>
          </Col>
          
          <Col md={3}>
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody className="d-flex align-items-center">
                <div style={{
                  width: '50px',
                  height: '50px',
                  backgroundColor: `${maazColors.warning}15`,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '15px'
                }}>
                  <i className="ri-award-line" style={{ color: maazColors.warning, fontSize: '24px' }}></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>Certificates</h6>
                  <h3 className="fw-bold mb-0" style={{ color: maazColors.warning }}>
                    {certificates.length}
                  </h3>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Tabs Navigation */}
        <Row className="mb-4">
          <Col>
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody className="p-0">
                <Nav tabs className="px-3 pt-3">
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '1' })}
                      onClick={() => { toggleTab('1'); }}
                      style={{ 
                        cursor: 'pointer',
                        border: 'none',
                        borderBottom: activeTab === '1' ? `2px solid ${maazColors.primary}` : 'none',
                        color: activeTab === '1' ? maazColors.primary : maazColors.dark,
                        fontWeight: activeTab === '1' ? '600' : '500'
                      }}
                    >
                      <i className="ri-user-line me-2"></i> Basic Information
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '2' })}
                      onClick={() => { toggleTab('2'); }}
                      style={{ 
                        cursor: 'pointer',
                        border: 'none',
                        borderBottom: activeTab === '2' ? `2px solid ${maazColors.primary}` : 'none',
                        color: activeTab === '2' ? maazColors.primary : maazColors.dark,
                        fontWeight: activeTab === '2' ? '600' : '500'
                      }}
                    >
                      <i className="ri-briefcase-line me-2"></i> Professional
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '3' })}
                      onClick={() => { toggleTab('3'); }}
                      style={{ 
                        cursor: 'pointer',
                        border: 'none',
                        borderBottom: activeTab === '3' ? `2px solid ${maazColors.primary}` : 'none',
                        color: activeTab === '3' ? maazColors.primary : maazColors.dark,
                        fontWeight: activeTab === '3' ? '600' : '500'
                      }}
                    >
                      <i className="ri-bank-line me-2"></i> Financial
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '4' })}
                      onClick={() => { toggleTab('4'); }}
                      style={{ 
                        cursor: 'pointer',
                        border: 'none',
                        borderBottom: activeTab === '4' ? `2px solid ${maazColors.primary}` : 'none',
                        color: activeTab === '4' ? maazColors.primary : maazColors.dark,
                        fontWeight: activeTab === '4' ? '600' : '500'
                      }}
                    >
                      <i className="ri-folder-line me-2"></i> Documents
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === '5' })}
                      onClick={() => { toggleTab('5'); }}
                      style={{ 
                        cursor: 'pointer',
                        border: 'none',
                        borderBottom: activeTab === '5' ? `2px solid ${maazColors.primary}` : 'none',
                        color: activeTab === '5' ? maazColors.primary : maazColors.dark,
                        fontWeight: activeTab === '5' ? '600' : '500'
                      }}
                    >
                      <i className="ri-bar-chart-line me-2"></i> Performance
                    </NavLink>
                  </NavItem>
                </Nav>

                <TabContent activeTab={activeTab} className="p-4">
                  {/* Tab 1: Basic Information */}
                  <TabPane tabId="1">
                    <Row>
                      <Col lg={8}>
                        {renderSection("Personal Information", "Basic details and contact information", "ri-user-line", "personal",
                          <Form>
                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Full Name *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="fullName"
                                      value={formData.fullName}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.fullName}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Employee ID *
                                  </Label>
                                  <div style={{
                                    padding: '10px 14px',
                                    backgroundColor: maazColors.background,
                                    borderRadius: '8px',
                                    color: maazColors.primary,
                                    fontWeight: '600'
                                  }}>
                                    {formData.employeeId}
                                  </div>
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Email *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="email"
                                      name="email"
                                      value={formData.email}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.email}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Contact Number *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="phone"
                                      value={formData.phone}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.phone}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Date of Birth
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="date"
                                      value={formData.personalInfo.dateOfBirth}
                                      onChange={(e) => handleNestedInputChange('personalInfo', 'dateOfBirth', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.personalInfo.dateOfBirth}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    CNIC Number
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.personalInfo.cnic}
                                      onChange={(e) => handleNestedInputChange('personalInfo', 'cnic', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.personalInfo.cnic}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Reporting Manager
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="reportingManager"
                                      value={formData.reportingManager}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.reportingManager}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Work Location
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="workLocation"
                                      value={formData.workLocation}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.workLocation}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <FormGroup className="mb-3">
                              <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                Current Address
                              </Label>
                              {isEditing ? (
                                <Input
                                  type="textarea"
                                  rows="2"
                                  value={formData.addressInfo.currentAddress}
                                  onChange={(e) => handleNestedInputChange('addressInfo', 'currentAddress', e.target.value)}
                                  style={{
                                    borderRadius: '8px',
                                    border: `1px solid #E2E8F0`,
                                    padding: '10px 14px'
                                  }}
                                />
                              ) : (
                                <div style={{
                                  padding: '10px 14px',
                                  backgroundColor: maazColors.background,
                                  borderRadius: '8px',
                                  color: maazColors.dark,
                                  lineHeight: '1.6'
                                }}>
                                  {formData.addressInfo.currentAddress}
                                </div>
                              )}
                            </FormGroup>

                            <div className="mb-3">
                              <Label className="fw-medium mb-3 d-block" style={{ color: maazColors.dark }}>
                                Emergency Contact Information
                              </Label>
                              <Row>
                                <Col md={6}>
                                  <FormGroup className="mb-3">
                                    <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>
                                      Emergency Contact Name
                                    </Label>
                                    {isEditing ? (
                                      <Input
                                        type="text"
                                        value={formData.personalInfo.emergencyContactName}
                                        onChange={(e) => handleNestedInputChange('personalInfo', 'emergencyContactName', e.target.value)}
                                        style={{
                                          borderRadius: '8px',
                                          border: `1px solid #E2E8F0`,
                                          padding: '10px 14px'
                                        }}
                                      />
                                    ) : (
                                      <div style={{
                                        padding: '10px 14px',
                                        backgroundColor: maazColors.background,
                                        borderRadius: '8px',
                                        color: maazColors.dark,
                                        fontWeight: '500'
                                      }}>
                                        {formData.personalInfo.emergencyContactName}
                                      </div>
                                    )}
                                  </FormGroup>
                                </Col>
                                <Col md={6}>
                                  <FormGroup className="mb-3">
                                    <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>
                                      Emergency Contact Number
                                    </Label>
                                    {isEditing ? (
                                      <Input
                                        type="text"
                                        value={formData.personalInfo.emergencyContact}
                                        onChange={(e) => handleNestedInputChange('personalInfo', 'emergencyContact', e.target.value)}
                                        style={{
                                          borderRadius: '8px',
                                          border: `1px solid #E2E8F0`,
                                          padding: '10px 14px'
                                        }}
                                      />
                                    ) : (
                                      <div style={{
                                        padding: '10px 14px',
                                        backgroundColor: maazColors.background,
                                        borderRadius: '8px',
                                        color: maazColors.dark,
                                        fontWeight: '500'
                                      }}>
                                        {formData.personalInfo.emergencyContact}
                                      </div>
                                    )}
                                  </FormGroup>
                                </Col>
                              </Row>
                            </div>
                          </Form>
                        )}

                        {renderSection("Educational Background", "Academic qualifications and degrees", "ri-graduation-cap-line", "education",
                          <div>
                            {formData.educationInfo.map((edu, index) => (
                              <div key={index} className="mb-4 p-3 border rounded" style={{ backgroundColor: maazColors.background }}>
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                  <div>
                                    <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>{edu.degree}</h6>
                                    <p className="mb-1" style={{ color: maazColors.light }}>{edu.institution}</p>
                                    <div className="d-flex gap-3">
                                      <small style={{ color: maazColors.dark }}>Year: {edu.year}</small>
                                      <small style={{ color: maazColors.dark }}>Grade: {edu.grade}</small>
                                    </div>
                                  </div>
                                  {isEditing && (
                                    <Button
                                      size="sm"
                                      style={{
                                        backgroundColor: maazColors.danger,
                                        borderColor: maazColors.danger,
                                        borderRadius: '6px'
                                      }}
                                      onClick={() => {
                                        const newEducation = [...formData.educationInfo];
                                        newEducation.splice(index, 1);
                                        setFormData(prev => ({ ...prev, educationInfo: newEducation }));
                                      }}
                                    >
                                      Remove
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ))}
                            
                            {isEditing && (
                              <div className="mt-3">
                                <Button
                                  onClick={() => {
                                    const newEducation = [...formData.educationInfo, {
                                      degree: "",
                                      institution: "",
                                      year: "",
                                      grade: ""
                                    }];
                                    setFormData(prev => ({ ...prev, educationInfo: newEducation }));
                                  }}
                                  style={{
                                    backgroundColor: 'transparent',
                                    border: `1px dashed ${maazColors.primary}`,
                                    color: maazColors.primary,
                                    borderRadius: '8px',
                                    width: '100%'
                                  }}
                                >
                                  <i className="ri-add-line me-2"></i> Add Education
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </Col>

                      <Col lg={4}>
                        {/* Profile Summary Card */}
                        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                          <CardBody className="text-center">
                            <div className="mb-4">
                              <div style={{
                                width: '120px',
                                height: '120px',
                                backgroundColor: `${maazColors.primary}10`,
                                borderRadius: '50%',
                                margin: '0 auto',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '48px',
                                color: maazColors.primary,
                                fontWeight: 'bold',
                                marginBottom: '20px'
                              }}>
                                {formData.fullName.charAt(0)}
                              </div>
                              <h4 className="fw-bold mb-1" style={{ color: maazColors.dark }}>
                                {formData.fullName}
                              </h4>
                              <p className="text-muted mb-2">{formData.designation}</p>
                              <Badge style={{
                                backgroundColor: `${maazColors.success}15`,
                                color: maazColors.success,
                                padding: '6px 16px',
                                borderRadius: '20px',
                                fontWeight: '600'
                              }}>
                                {formData.employmentStatus}
                              </Badge>
                            </div>

                            <div className="text-start mb-4">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark, fontSize: '14px' }}>Employee ID:</span>
                                <span style={{ color: maazColors.primary, fontWeight: '600' }}>{formData.employeeId}</span>
                              </div>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark, fontSize: '14px' }}>Department:</span>
                                <span style={{ color: maazColors.dark, fontWeight: '500' }}>{formData.department}</span>
                              </div>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark, fontSize: '14px' }}>Date of Joining:</span>
                                <span style={{ color: maazColors.dark, fontWeight: '500' }}>{formData.dateOfJoining}</span>
                              </div>
                              <div className="d-flex justify-content-between align-items-center">
                                <span style={{ color: maazColors.dark, fontSize: '14px' }}>Employment Type:</span>
                                <span style={{ color: maazColors.dark, fontWeight: '500' }}>{formData.employmentType}</span>
                              </div>
                            </div>

                            <div className="d-flex justify-content-center gap-2">
                              <Button
                                className="flex-grow-1"
                                onClick={() => setActivityModal(true)}
                                style={{
                                  backgroundColor: maazColors.primary,
                                  borderColor: maazColors.primary,
                                  borderRadius: '8px',
                                  fontWeight: '600'
                                }}
                              >
                                <i className="ri-history-line me-2"></i> Activity
                              </Button>
                              <Button
                                className="flex-grow-1"
                                onClick={() => setUploadModal(true)}
                                style={{
                                  backgroundColor: 'transparent',
                                  border: `1px solid ${maazColors.primary}`,
                                  color: maazColors.primary,
                                  borderRadius: '8px',
                                  fontWeight: '600'
                                }}
                              >
                                <i className="ri-upload-line me-2"></i> Upload
                              </Button>
                            </div>
                          </CardBody>
                        </Card>

                        {/* Leave Balance Card */}
                        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                              Leave Balance
                            </h5>
                            
                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Annual Leaves</span>
                                <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                  {remainingLeaves.remainingAnnual}/{formData.leaveInfo.annualLeaves}
                                </span>
                              </div>
                              <Progress value={(remainingLeaves.remainingAnnual / formData.leaveInfo.annualLeaves) * 100} color="success" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Casual Leaves</span>
                                <span style={{ color: maazColors.warning, fontWeight: '600' }}>
                                  {remainingLeaves.remainingCasual}/{formData.leaveInfo.casualLeaves}
                                </span>
                              </div>
                              <Progress value={(remainingLeaves.remainingCasual / formData.leaveInfo.casualLeaves) * 100} color="warning" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Sick Leaves</span>
                                <span style={{ color: maazColors.info, fontWeight: '600' }}>
                                  {remainingLeaves.remainingSick}/{formData.leaveInfo.sickLeaves}
                                </span>
                              </div>
                              <Progress value={(remainingLeaves.remainingSick / formData.leaveInfo.sickLeaves) * 100} color="info" />
                            </div>

                            <div className="mt-4">
                              <Button
                                className="w-100"
                                style={{
                                  backgroundColor: maazColors.primary,
                                  borderColor: maazColors.primary,
                                  borderRadius: '8px',
                                  fontWeight: '600'
                                }}
                              >
                                <i className="ri-calendar-line me-2"></i> Apply for Leave
                              </Button>
                            </div>
                          </CardBody>
                        </Card>

                        {/* Skills Card */}
                        <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                              Skills & Expertise
                            </h5>
                            
                            <div className="d-flex flex-wrap gap-2 mb-3">
                              {formData.skills.map((skill, index) => (
                                <Badge 
                                  key={index}
                                  style={{
                                    backgroundColor: `${maazColors.primary}15`,
                                    color: maazColors.primary,
                                    padding: '6px 12px',
                                    borderRadius: '20px',
                                    fontWeight: '500',
                                    fontSize: '13px'
                                  }}
                                >
                                  {skill}
                                  {isEditing && (
                                    <button
                                      onClick={() => handleRemoveSkill(index)}
                                      style={{
                                        background: 'none',
                                        border: 'none',
                                        color: maazColors.danger,
                                        marginLeft: '6px',
                                        cursor: 'pointer',
                                        fontSize: '16px'
                                      }}
                                    >
                                      ×
                                    </button>
                                  )}
                                </Badge>
                              ))}
                            </div>

                            {isEditing && (
                              <div>
                                <div className="d-flex gap-2 mb-3">
                                  <Input
                                    type="text"
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    placeholder="Add new skill"
                                    style={{
                                      borderRadius: '8px',
                                      border: `1px solid #E2E8F0`,
                                      padding: '8px 12px',
                                      flex: '1'
                                    }}
                                    onKeyPress={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddSkill();
                                      }
                                    }}
                                  />
                                  <Button
                                    onClick={handleAddSkill}
                                    style={{
                                      backgroundColor: maazColors.primary,
                                      borderColor: maazColors.primary,
                                      borderRadius: '8px',
                                      fontWeight: '600',
                                      padding: '8px 16px'
                                    }}
                                  >
                                    Add
                                  </Button>
                                </div>
                                <Dropdown isOpen={skillsDropdownOpen} toggle={toggleSkillsDropdown} className="w-100">
                                  <DropdownToggle
                                    caret
                                    style={{
                                      backgroundColor: 'transparent',
                                      border: `1px solid ${maazColors.primary}`,
                                      color: maazColors.primary,
                                      borderRadius: '8px',
                                      fontWeight: '600',
                                      width: '100%'
                                    }}
                                  >
                                    Choose from Common Skills
                                  </DropdownToggle>
                                  <DropdownMenu style={{ width: '100%', maxHeight: '200px', overflowY: 'auto' }}>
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
                    </Row>
                  </TabPane>

                  {/* Tab 2: Professional Details */}
                  <TabPane tabId="2">
                    <Row>
                      <Col lg={8}>
                        {renderSection("Professional Information", "Job details and responsibilities", "ri-briefcase-line", "professional",
                          <Form>
                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Designation *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="designation"
                                      value={formData.designation}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.designation}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Department *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="department"
                                      value={formData.department}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.department}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Date of Joining *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="date"
                                      name="dateOfJoining"
                                      value={formData.dateOfJoining}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.dateOfJoining}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Employment Type *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="select"
                                      name="employmentType"
                                      value={formData.employmentType}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    >
                                      <option>Full-time</option>
                                      <option>Part-time</option>
                                      <option>Contract</option>
                                      <option>Internship</option>
                                      <option>Freelance</option>
                                    </Input>
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.employmentType}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Reporting Manager
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="reportingManager"
                                      value={formData.reportingManager}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.reportingManager}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Work Location
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      name="workLocation"
                                      value={formData.workLocation}
                                      onChange={handleInputChange}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.workLocation}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <FormGroup className="mb-3">
                              <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                Employment Status *
                              </Label>
                              {isEditing ? (
                                <Input
                                  type="select"
                                  name="employmentStatus"
                                  value={formData.employmentStatus}
                                  onChange={handleInputChange}
                                  style={{
                                    borderRadius: '8px',
                                    border: `1px solid #E2E8F0`,
                                    padding: '10px 14px'
                                  }}
                                >
                                  <option>Active</option>
                                  <option>On Leave</option>
                                  <option>Terminated</option>
                                  <option>Resigned</option>
                                </Input>
                              ) : (
                                <div style={{
                                  padding: '10px 14px',
                                  backgroundColor: maazColors.background,
                                  borderRadius: '8px',
                                  color: maazColors.dark,
                                  fontWeight: '500'
                                }}>
                                  {formData.employmentStatus}
                                </div>
                              )}
                            </FormGroup>
                          </Form>
                        )}

                        {renderSection("Work Experience", "Previous work history", "ri-history-line", "experience",
                          <div>
                            {formData.experienceInfo.map((exp, index) => (
                              <div key={index} className="mb-4 p-3 border rounded" style={{ backgroundColor: maazColors.background }}>
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                  <div>
                                    <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>{exp.position}</h6>
                                    <p className="mb-1" style={{ color: maazColors.primary, fontWeight: '500' }}>{exp.company}</p>
                                    <small style={{ color: maazColors.light }}>{exp.duration}</small>
                                    <p className="mt-2 mb-0" style={{ color: maazColors.dark, fontSize: '14px' }}>
                                      {exp.responsibilities}
                                    </p>
                                  </div>
                                  {isEditing && (
                                    <Button
                                      size="sm"
                                      style={{
                                        backgroundColor: maazColors.danger,
                                        borderColor: maazColors.danger,
                                        borderRadius: '6px'
                                      }}
                                      onClick={() => {
                                        const newExperience = [...formData.experienceInfo];
                                        newExperience.splice(index, 1);
                                        setFormData(prev => ({ ...prev, experienceInfo: newExperience }));
                                      }}
                                    >
                                      Remove
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ))}
                            
                            {isEditing && (
                              <div className="mt-3">
                                <Button
                                  onClick={() => {
                                    const newExperience = [...formData.experienceInfo, {
                                      company: "",
                                      position: "",
                                      duration: "",
                                      responsibilities: ""
                                    }];
                                    setFormData(prev => ({ ...prev, experienceInfo: newExperience }));
                                  }}
                                  style={{
                                    backgroundColor: 'transparent',
                                    border: `1px dashed ${maazColors.primary}`,
                                    color: maazColors.primary,
                                    borderRadius: '8px',
                                    width: '100%'
                                  }}
                                >
                                  <i className="ri-add-line me-2"></i> Add Experience
                                </Button>
                              </div>
                            )}
                          </div>
                        )}

                        {renderSection("Projects", "Current and completed projects", "ri-projector-line", "projects",
                          <div>
                            <div className="table-responsive">
                              <table className="table table-hover">
                                <thead>
                                  <tr>
                                    <th>Project Name</th>
                                    <th>Client</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Progress</th>
                                    {isEditing && <th>Actions</th>}
                                  </tr>
                                </thead>
                                <tbody>
                                  {projects.map(project => (
                                    <tr key={project.id}>
                                      <td>{project.name}</td>
                                      <td>{project.client}</td>
                                      <td>{project.role}</td>
                                      <td>
                                        <Badge color={
                                          project.status === 'Completed' ? 'success' :
                                          project.status === 'In Progress' ? 'warning' : 'info'
                                        }>
                                          {project.status}
                                        </Badge>
                                      </td>
                                      <td>
                                        <div className="d-flex align-items-center">
                                          <Progress value={project.progress} style={{ width: '60px', marginRight: '10px' }} />
                                          <span>{project.progress}%</span>
                                        </div>
                                      </td>
                                      {isEditing && (
                                        <td>
                                          <button
                                            className="btn btn-link p-0"
                                            onClick={() => handleRemoveProject(project.id)}
                                            style={{ color: maazColors.danger }}
                                          >
                                            <i className="ri-close-line"></i>
                                          </button>
                                        </td>
                                      )}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {isEditing && (
                              <div className="mt-4">
                                <h6 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Add New Project</h6>
                                <Row className="g-2 mb-3">
                                  <Col md={3}>
                                    <Input
                                      type="text"
                                      placeholder="Project Name"
                                      value={newProject.name}
                                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                                    />
                                  </Col>
                                  <Col md={3}>
                                    <Input
                                      type="text"
                                      placeholder="Client"
                                      value={newProject.client}
                                      onChange={(e) => setNewProject({ ...newProject, client: e.target.value })}
                                    />
                                  </Col>
                                  <Col md={2}>
                                    <Input
                                      type="text"
                                      placeholder="Your Role"
                                      value={newProject.role}
                                      onChange={(e) => setNewProject({ ...newProject, role: e.target.value })}
                                    />
                                  </Col>
                                  <Col md={2}>
                                    <Input
                                      type="select"
                                      value={newProject.status}
                                      onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                                    >
                                      <option>In Progress</option>
                                      <option>Completed</option>
                                      <option>On Hold</option>
                                      <option>Cancelled</option>
                                    </Input>
                                  </Col>
                                  <Col md={2}>
                                    <Input
                                      type="number"
                                      placeholder="Progress %"
                                      value={newProject.progress}
                                      onChange={(e) => setNewProject({ ...newProject, progress: parseInt(e.target.value) || 0 })}
                                    />
                                  </Col>
                                </Row>
                                <Button
                                  onClick={handleAddProject}
                                  style={{
                                    backgroundColor: maazColors.primary,
                                    borderColor: maazColors.primary
                                  }}
                                >
                                  Add Project
                                </Button>
                              </div>
                            )}
                          </div>
                        )}

                        {renderSection("Certifications", "Professional certifications and awards", "ri-award-line", "certifications",
                          <div>
                            <div className="row">
                              {certificates.map(cert => (
                                <Col md={6} key={cert.id} className="mb-3">
                                  <Card className="border h-100">
                                    <CardBody>
                                      <div className="d-flex justify-content-between align-items-start mb-2">
                                        <div>
                                          <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>{cert.name}</h6>
                                          <p className="mb-1 text-muted">{cert.issuer}</p>
                                          <div className="d-flex align-items-center gap-2">
                                            <small className="text-muted">Issued: {cert.date}</small>
                                            {cert.verified && (
                                              <Badge color="success" pill>Verified</Badge>
                                            )}
                                          </div>
                                        </div>
                                        <button
                                          className="btn btn-link p-0"
                                          onClick={() => handleRemoveCertificate(cert.id)}
                                          style={{ color: maazColors.danger }}
                                        >
                                          <i className="ri-close-line"></i>
                                        </button>
                                      </div>
                                    </CardBody>
                                  </Card>
                                </Col>
                              ))}
                            </div>

                            {isEditing && (
                              <div className="mt-4">
                                <h6 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Add New Certificate</h6>
                                <Row className="g-2 mb-3">
                                  <Col md={5}>
                                    <Input
                                      type="text"
                                      placeholder="Certificate Name"
                                      value={newCertificate.name}
                                      onChange={(e) => setNewCertificate({ ...newCertificate, name: e.target.value })}
                                    />
                                  </Col>
                                  <Col md={4}>
                                    <Input
                                      type="text"
                                      placeholder="Issuing Organization"
                                      value={newCertificate.issuer}
                                      onChange={(e) => setNewCertificate({ ...newCertificate, issuer: e.target.value })}
                                    />
                                  </Col>
                                  <Col md={3}>
                                    <Input
                                      type="date"
                                      value={newCertificate.date}
                                      onChange={(e) => setNewCertificate({ ...newCertificate, date: e.target.value })}
                                    />
                                  </Col>
                                </Row>
                                <FormGroup check className="mb-3">
                                  <Input
                                    type="checkbox"
                                    checked={newCertificate.verified}
                                    onChange={(e) => setNewCertificate({ ...newCertificate, verified: e.target.checked })}
                                  />
                                  <Label check>Verified by HR</Label>
                                </FormGroup>
                                <Button
                                  onClick={handleAddCertificate}
                                  style={{
                                    backgroundColor: maazColors.primary,
                                    borderColor: maazColors.primary
                                  }}
                                >
                                  Add Certificate
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </Col>

                      <Col lg={4}>
                        {/* Performance Metrics Card */}
                        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                              Performance Metrics
                            </h5>
                            
                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Overall Rating</span>
                                <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                  {formData.performanceMetrics.overallRating}/5
                                </span>
                              </div>
                              <Progress value={(formData.performanceMetrics.overallRating / 5) * 100} color="success" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Productivity</span>
                                <span style={{ color: maazColors.primary, fontWeight: '600' }}>
                                  {formData.performanceMetrics.productivity}%
                                </span>
                              </div>
                              <Progress value={formData.performanceMetrics.productivity} color="primary" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Attendance</span>
                                <span style={{ color: maazColors.info, fontWeight: '600' }}>
                                  {formData.performanceMetrics.attendance}%
                                </span>
                              </div>
                              <Progress value={formData.performanceMetrics.attendance} color="info" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Quality of Work</span>
                                <span style={{ color: maazColors.warning, fontWeight: '600' }}>
                                  {formData.performanceMetrics.qualityOfWork}%
                                </span>
                              </div>
                              <Progress value={formData.performanceMetrics.qualityOfWork} color="warning" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span style={{ color: maazColors.dark }}>Team Collaboration</span>
                                <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                  {formData.performanceMetrics.teamCollaboration}%
                                </span>
                              </div>
                              <Progress value={formData.performanceMetrics.teamCollaboration} color="success" />
                            </div>
                          </CardBody>
                        </Card>

                        {/* Upcoming Reviews Card */}
                        <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                              Upcoming Reviews
                            </h5>
                            
                            <div className="mb-3">
                              <div className="d-flex align-items-start mb-3">
                                <div style={{
                                  width: '40px',
                                  height: '40px',
                                  backgroundColor: `${maazColors.warning}15`,
                                  borderRadius: '10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  marginRight: '12px'
                                }}>
                                  <i className="ri-calendar-line" style={{ color: maazColors.warning, fontSize: '20px' }}></i>
                                </div>
                                <div>
                                  <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>Performance Review</h6>
                                  <p className="mb-1" style={{ color: maazColors.light, fontSize: '14px' }}>
                                    Next review scheduled for {formData.salaryInfo.nextReview}
                                  </p>
                                  <Badge color="warning" pill>Upcoming</Badge>
                                </div>
                              </div>

                              <div className="d-flex align-items-start">
                                <div style={{
                                  width: '40px',
                                  height: '40px',
                                  backgroundColor: `${maazColors.info}15`,
                                  borderRadius: '10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  marginRight: '12px'
                                }}>
                                  <i className="ri-line-chart-line" style={{ color: maazColors.info, fontSize: '20px' }}></i>
                                </div>
                                <div>
                                  <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>Quarterly Assessment</h6>
                                  <p className="mb-1" style={{ color: maazColors.light, fontSize: '14px' }}>
                                    Due in 30 days
                                  </p>
                                  <Badge color="info" pill>Scheduled</Badge>
                                </div>
                              </div>
                            </div>

                            <Button
                              className="w-100 mt-3"
                              style={{
                                backgroundColor: maazColors.primary,
                                borderColor: maazColors.primary,
                                borderRadius: '8px',
                                fontWeight: '600'
                              }}
                            >
                              <i className="ri-calendar-schedule-line me-2"></i> Schedule Meeting
                            </Button>
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </TabPane>

                  {/* Tab 3: Financial Information */}
                  <TabPane tabId="3">
                    <Row>
                      <Col lg={8}>
                        {renderSection("Salary Information", "Compensation details", "ri-money-dollar-circle-line", "salary",
                          <Form>
                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Basic Salary (PKR)
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.salaryInfo.basicSalary}
                                      onChange={(e) => handleNestedInputChange('salaryInfo', 'basicSalary', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.success,
                                      fontWeight: '600',
                                      fontSize: '16px'
                                    }}>
                                      PKR {formData.salaryInfo.basicSalary}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Total Salary (PKR)
                                  </Label>
                                  <div style={{
                                    padding: '10px 14px',
                                    backgroundColor: maazColors.background,
                                    borderRadius: '8px',
                                    color: maazColors.primary,
                                    fontWeight: '600',
                                    fontSize: '16px'
                                  }}>
                                    PKR {formData.salaryInfo.totalSalary}
                                  </div>
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={4}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>
                                    House Rent Allowance
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.salaryInfo.houseRentAllowance}
                                      onChange={(e) => handleNestedInputChange('salaryInfo', 'houseRentAllowance', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      PKR {formData.salaryInfo.houseRentAllowance}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={4}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>
                                    Medical Allowance
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.salaryInfo.medicalAllowance}
                                      onChange={(e) => handleNestedInputChange('salaryInfo', 'medicalAllowance', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      PKR {formData.salaryInfo.medicalAllowance}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={4}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>
                                    Transport Allowance
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.salaryInfo.transportAllowance}
                                      onChange={(e) => handleNestedInputChange('salaryInfo', 'transportAllowance', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      PKR {formData.salaryInfo.transportAllowance}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Last Increment
                                  </Label>
                                  <div style={{
                                    padding: '10px 14px',
                                    backgroundColor: maazColors.background,
                                    borderRadius: '8px',
                                    color: maazColors.success,
                                    fontWeight: '600'
                                  }}>
                                    {formData.salaryInfo.lastIncrement}
                                  </div>
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Next Review Date
                                  </Label>
                                  <div style={{
                                    padding: '10px 14px',
                                    backgroundColor: maazColors.background,
                                    borderRadius: '8px',
                                    color: maazColors.warning,
                                    fontWeight: '600'
                                  }}>
                                    {formData.salaryInfo.nextReview}
                                  </div>
                                </FormGroup>
                              </Col>
                            </Row>

                            <FormGroup className="mb-3">
                              <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                Payment Method
                              </Label>
                              {isEditing ? (
                                <Input
                                  type="select"
                                  value={formData.salaryInfo.paymentMethod}
                                  onChange={(e) => handleNestedInputChange('salaryInfo', 'paymentMethod', e.target.value)}
                                  style={{
                                    borderRadius: '8px',
                                    border: `1px solid #E2E8F0`,
                                    padding: '10px 14px'
                                  }}
                                >
                                  <option>Bank Transfer</option>
                                  <option>Cheque</option>
                                  <option>Cash</option>
                                  <option>Digital Wallet</option>
                                </Input>
                              ) : (
                                <div style={{
                                  padding: '10px 14px',
                                  backgroundColor: maazColors.background,
                                  borderRadius: '8px',
                                  color: maazColors.dark,
                                  fontWeight: '500'
                                }}>
                                  {formData.salaryInfo.paymentMethod}
                                </div>
                              )}
                            </FormGroup>
                          </Form>
                        )}

                        {renderSection("Bank Account Details", "For salary disbursement", "ri-bank-line", "bank",
                          <Form>
                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Account Title *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.bankInfo.accountTitle}
                                      onChange={(e) => handleNestedInputChange('bankInfo', 'accountTitle', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.bankInfo.accountTitle}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Bank Name *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.bankInfo.bankName}
                                      onChange={(e) => handleNestedInputChange('bankInfo', 'bankName', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.bankInfo.bankName}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    Account Number *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.bankInfo.accountNo}
                                      onChange={(e) => handleNestedInputChange('bankInfo', 'accountNo', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.bankInfo.accountNo}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                    IBAN *
                                  </Label>
                                  {isEditing ? (
                                    <Input
                                      type="text"
                                      value={formData.bankInfo.iban}
                                      onChange={(e) => handleNestedInputChange('bankInfo', 'iban', e.target.value)}
                                      style={{
                                        borderRadius: '8px',
                                        border: `1px solid #E2E8F0`,
                                        padding: '10px 14px'
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      padding: '10px 14px',
                                      backgroundColor: maazColors.background,
                                      borderRadius: '8px',
                                      color: maazColors.dark,
                                      fontWeight: '500'
                                    }}>
                                      {formData.bankInfo.iban}
                                    </div>
                                  )}
                                </FormGroup>
                              </Col>
                            </Row>

                            <FormGroup className="mb-3">
                              <Label className="fw-medium" style={{ color: maazColors.dark }}>
                                Branch Name
                              </Label>
                              {isEditing ? (
                                <Input
                                  type="text"
                                  value={formData.bankInfo.branchName}
                                  onChange={(e) => handleNestedInputChange('bankInfo', 'branchName', e.target.value)}
                                  style={{
                                    borderRadius: '8px',
                                    border: `1px solid #E2E8F0`,
                                    padding: '10px 14px'
                                  }}
                                />
                              ) : (
                                <div style={{
                                  padding: '10px 14px',
                                  backgroundColor: maazColors.background,
                                  borderRadius: '8px',
                                  color: maazColors.dark,
                                  lineHeight: '1.6'
                                }}>
                                  {formData.bankInfo.branchName}
                                </div>
                              )}
                            </FormGroup>
                          </Form>
                        )}
                      </Col>
                    </Row>
                  </TabPane>

                  {/* Tab 4: Documents */}
                  <TabPane tabId="4">
                    <Row>
                      <Col lg={12}>
                        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                              <div>
                                <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                                  Documents
                                </h5>
                                <small className="text-muted">Upload and manage your documents</small>
                              </div>
                              <Button
                                onClick={() => setUploadModal(true)}
                                style={{
                                  backgroundColor: maazColors.primary,
                                  borderColor: maazColors.primary,
                                  borderRadius: '8px',
                                  fontWeight: '600'
                                }}
                              >
                                <i className="ri-upload-line me-2"></i> Upload Document
                              </Button>
                            </div>

                            <div className="table-responsive">
                              <table className="table table-hover">
                                <thead>
                                  <tr>
                                    <th>Document Name</th>
                                    <th>Type</th>
                                    <th>Size</th>
                                    <th>Upload Date</th>
                                    <th>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {documents.map(doc => (
                                    <tr key={doc.id}>
                                      <td>
                                        <div className="d-flex align-items-center">
                                          <i className="ri-file-text-line me-3" style={{ color: maazColors.primary }}></i>
                                          {doc.name}
                                        </div>
                                      </td>
                                      <td>
                                        <Badge style={{
                                          backgroundColor: `${maazColors.primary}15`,
                                          color: maazColors.primary,
                                          padding: '4px 12px',
                                          borderRadius: '20px'
                                        }}>
                                          {doc.type}
                                        </Badge>
                                      </td>
                                      <td>{doc.size}</td>
                                      <td>{doc.uploadDate}</td>
                                      <td>
                                        <div className="d-flex gap-2">
                                          <Button
                                            size="sm"
                                            style={{
                                              backgroundColor: `${maazColors.primary}15`,
                                              border: `1px solid ${maazColors.primary}30`,
                                              color: maazColors.primary,
                                              borderRadius: '6px'
                                            }}
                                          >
                                            <i className="ri-download-line"></i>
                                          </Button>
                                          <Button
                                            size="sm"
                                            style={{
                                              backgroundColor: `${maazColors.danger}15`,
                                              border: `1px solid ${maazColors.danger}30`,
                                              color: maazColors.danger,
                                              borderRadius: '6px'
                                            }}
                                          >
                                            <i className="ri-delete-bin-line"></i>
                                          </Button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </TabPane>

                  {/* Tab 5: Performance */}
                  <TabPane tabId="5">
                    <Row>
                      <Col lg={8}>
                        {renderSection("Performance Trends", "Monthly performance metrics", "ri-line-chart-line", "trends",
                          <div>
                            <div style={{ height: '300px' }}>
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={performanceData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="month" />
                                  <YAxis />
                                  <Tooltip />
                                  <Legend />
                                  <Line type="monotone" dataKey="productivity" stroke={maazColors.primary} strokeWidth={2} />
                                  <Line type="monotone" dataKey="attendance" stroke={maazColors.success} strokeWidth={2} />
                                  <Line type="monotone" dataKey="quality" stroke={maazColors.warning} strokeWidth={2} />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        )}

                        {renderSection("Skill Distribution", "Your skill proficiency levels", "ri-pie-chart-line", "skills-chart",
                          <div>
                            <div style={{ height: '300px' }}>
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={skillDistributionData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={(entry) => `${entry.name}: ${entry.value}%`}
                                    outerRadius={100}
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
                          </div>
                        )}

                        {renderSection("Recent Performance Reviews", "Feedback and ratings", "ri-feedback-line", "reviews",
                          <div>
                            <ListGroup>
                              <ListGroupItem className="d-flex align-items-start mb-3 border-0 shadow-sm" style={{ borderRadius: '8px' }}>
                                <div className="me-3">
                                  <div style={{
                                    width: '50px',
                                    height: '50px',
                                    backgroundColor: `${maazColors.success}15`,
                                    borderRadius: '10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <i className="ri-star-line" style={{ color: maazColors.success, fontSize: '24px' }}></i>
                                  </div>
                                </div>
                                <div className="flex-grow-1">
                                  <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>Q4 2023 Performance Review</h6>
                                  <p className="mb-2" style={{ color: maazColors.light }}>"Excellent work on the e-commerce project. Showed great leadership skills and technical expertise."</p>
                                  <div className="d-flex align-items-center">
                                    <span className="me-3" style={{ color: maazColors.dark }}>Rating: 4.8/5</span>
                                    <span style={{ color: maazColors.light }}>Reviewed by: Sarah Johnson</span>
                                  </div>
                                </div>
                                <Badge color="success">Completed</Badge>
                              </ListGroupItem>

                              <ListGroupItem className="d-flex align-items-start mb-3 border-0 shadow-sm" style={{ borderRadius: '8px' }}>
                                <div className="me-3">
                                  <div style={{
                                    width: '50px',
                                    height: '50px',
                                    backgroundColor: `${maazColors.warning}15`,
                                    borderRadius: '10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <i className="ri-calendar-line" style={{ color: maazColors.warning, fontSize: '24px' }}></i>
                                  </div>
                                </div>
                                <div className="flex-grow-1">
                                  <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>Q1 2024 Performance Review</h6>
                                  <p className="mb-2" style={{ color: maazColors.light }}>"Upcoming review scheduled. Prepare your self-assessment and project updates."</p>
                                  <div className="d-flex align-items-center">
                                    <span className="me-3" style={{ color: maazColors.dark }}>Scheduled: {formData.salaryInfo.nextReview}</span>
                                  </div>
                                </div>
                                <Badge color="warning">Upcoming</Badge>
                              </ListGroupItem>
                            </ListGroup>
                          </div>
                        )}
                      </Col>

                      <Col lg={4}>
                        {/* Performance Summary Card */}
                        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                              Performance Summary
                            </h5>
                            
                            <div className="text-center mb-4">
                              <div style={{
                                width: '120px',
                                height: '120px',
                                margin: '0 auto',
                                position: 'relative'
                              }}>
                                <div style={{
                                  position: 'absolute',
                                  top: '0',
                                  left: '0',
                                  width: '100%',
                                  height: '100%',
                                  borderRadius: '50%',
                                  background: `conic-gradient(${maazColors.primary} ${(formData.performanceMetrics.overallRating / 5) * 100}%, #e2e8f0 0)`
                                }}></div>
                                <div style={{
                                  position: 'absolute',
                                  top: '10px',
                                  left: '10px',
                                  width: '100px',
                                  height: '100px',
                                  borderRadius: '50%',
                                  backgroundColor: 'white',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}>
                                  <div>
                                    <h2 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                                      {formData.performanceMetrics.overallRating}
                                    </h2>
                                    <small style={{ color: maazColors.light }}>out of 5</small>
                                  </div>
                                </div>
                              </div>
                              <h5 className="fw-bold mt-3" style={{ color: maazColors.dark }}>Excellent</h5>
                              <p className="text-muted">Top 10% in your department</p>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                              <span style={{ color: maazColors.dark }}>Productivity</span>
                              <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                {formData.performanceMetrics.productivity}%
                              </span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                              <span style={{ color: maazColors.dark }}>Attendance</span>
                              <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                {formData.performanceMetrics.attendance}%
                              </span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                              <span style={{ color: maazColors.dark }}>Quality</span>
                              <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                {formData.performanceMetrics.qualityOfWork}%
                              </span>
                            </div>

                            <div className="d-flex justify-content-between">
                              <span style={{ color: maazColors.dark }}>Teamwork</span>
                              <span style={{ color: maazColors.success, fontWeight: '600' }}>
                                {formData.performanceMetrics.teamCollaboration}%
                              </span>
                            </div>
                          </CardBody>
                        </Card>

                        {/* Goals & Objectives Card */}
                        <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                          <CardBody>
                            <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                              Goals & Objectives
                            </h5>
                            
                            <div className="mb-3">
                              <div className="d-flex align-items-center mb-2">
                                <div style={{
                                  width: '8px',
                                  height: '8px',
                                  backgroundColor: maazColors.success,
                                  borderRadius: '50%',
                                  marginRight: '10px'
                                }}></div>
                                <span style={{ color: maazColors.dark }}>Complete React Advanced Training</span>
                              </div>
                              <Progress value={80} color="success" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex align-items-center mb-2">
                                <div style={{
                                  width: '8px',
                                  height: '8px',
                                  backgroundColor: maazColors.primary,
                                  borderRadius: '50%',
                                  marginRight: '10px'
                                }}></div>
                                <span style={{ color: maazColors.dark }}>Lead New Project Initiative</span>
                              </div>
                              <Progress value={60} color="primary" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex align-items-center mb-2">
                                <div style={{
                                  width: '8px',
                                  height: '8px',
                                  backgroundColor: maazColors.warning,
                                  borderRadius: '50%',
                                  marginRight: '10px'
                                }}></div>
                                <span style={{ color: maazColors.dark }}>Obtain AWS Certification</span>
                              </div>
                              <Progress value={30} color="warning" />
                            </div>

                            <div className="mb-3">
                              <div className="d-flex align-items-center mb-2">
                                <div style={{
                                  width: '8px',
                                  height: '8px',
                                  backgroundColor: maazColors.info,
                                  borderRadius: '50%',
                                  marginRight: '10px'
                                }}></div>
                                <span style={{ color: maazColors.dark }}>Improve Documentation Skills</span>
                              </div>
                              <Progress value={40} color="info" />
                            </div>

                            <Button
                              className="w-100 mt-3"
                              style={{
                                backgroundColor: maazColors.primary,
                                borderColor: maazColors.primary,
                                borderRadius: '8px',
                                fontWeight: '600'
                              }}
                            >
                              <i className="ri-target-line me-2"></i> Set New Goals
                            </Button>
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </TabPane>
                </TabContent>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Action Buttons */}
        {isEditing && (
          <Row className="mt-4">
            <Col>
              <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                <CardBody className="d-flex justify-content-end gap-3">
                  <Button
                    onClick={handleCancel}
                    style={{
                      backgroundColor: 'transparent',
                      border: `1px solid ${maazColors.light}`,
                      color: maazColors.dark,
                      borderRadius: '8px',
                      fontWeight: '600',
                      padding: '10px 30px'
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    style={{
                      backgroundColor: maazColors.primary,
                      borderColor: maazColors.primary,
                      borderRadius: '8px',
                      fontWeight: '600',
                      padding: '10px 30px'
                    }}
                  >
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
        <ModalHeader toggle={() => setUploadModal(false)} style={{ color: maazColors.dark }}>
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
                <option>Contract</option>
                <option>Identification</option>
                <option>Education</option>
                <option>Employment</option>
                <option>Certificate</option>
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
          <Button
            onClick={() => setUploadModal(false)}
            style={{
              backgroundColor: 'transparent',
              border: `1px solid ${maazColors.light}`,
              color: maazColors.dark
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleFileUpload}
            disabled={!selectedFile || uploadProgress > 0}
            style={{
              backgroundColor: maazColors.primary,
              borderColor: maazColors.primary
            }}
          >
            {uploadProgress > 0 ? 'Uploading...' : 'Upload Document'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Activity Log Modal */}
      <Modal isOpen={activityModal} toggle={() => setActivityModal(false)} centered size="lg">
        <ModalHeader toggle={() => setActivityModal(false)} style={{ color: maazColors.dark }}>
          Recent Activity
        </ModalHeader>
        <ModalBody>
          <ListGroup flush>
            {activityLogs.map(activity => (
              <ListGroupItem key={activity.id} className="border-0">
                <div className="d-flex align-items-start">
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: `${maazColors.primary}15`,
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px'
                  }}>
                    <i className={activity.icon} style={{ color: maazColors.primary, fontSize: '20px' }}></i>
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>{activity.action}</h6>
                    <p className="mb-1" style={{ color: maazColors.light }}>{activity.description}</p>
                    <small style={{ color: maazColors.light }}>{activity.time}</small>
                  </div>
                </div>
              </ListGroupItem>
            ))}
          </ListGroup>
        </ModalBody>
        <ModalFooter>
          <Button
            onClick={() => setActivityModal(false)}
            style={{
              backgroundColor: maazColors.primary,
              borderColor: maazColors.primary
            }}
          >
            Close
          </Button>
        </ModalFooter>
      </Modal>

      {/* Notifications Modal */}
      <Modal isOpen={notificationModal} toggle={() => setNotificationModal(false)} centered size="lg">
        <ModalHeader toggle={() => setNotificationModal(false)} style={{ color: maazColors.dark }}>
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
                onClick={markAllAsRead}
                style={{
                  backgroundColor: 'transparent',
                  border: `1px solid ${maazColors.primary}`,
                  color: maazColors.primary,
                  borderRadius: '20px'
                }}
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
                  backgroundColor: !notification.read ? `${maazColors.primary}05` : 'transparent',
                  borderRadius: '8px',
                  marginBottom: '8px'
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center mb-2">
                      <div style={{
                        width: '8px',
                        height: '8px',
                        backgroundColor: getNotificationBadgeColor(notification.type),
                        borderRadius: '50%',
                        marginRight: '10px'
                      }}></div>
                      <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>{notification.title}</h6>
                      {!notification.read && (
                        <Badge color="danger" className="ms-2">New</Badge>
                      )}
                    </div>
                    <p className="mb-1" style={{ color: maazColors.light }}>{notification.message}</p>
                    <small style={{ color: maazColors.light }}>{notification.time}</small>
                  </div>
                  {!notification.read && (
                    <Button
                      size="sm"
                      onClick={() => markAsRead(notification.id)}
                      style={{
                        backgroundColor: 'transparent',
                        border: `1px solid ${maazColors.light}`,
                        color: maazColors.light,
                        borderRadius: '20px'
                      }}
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
          <Button
            onClick={() => setNotificationModal(false)}
            style={{
              backgroundColor: maazColors.primary,
              borderColor: maazColors.primary
            }}
          >
            Close
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default JobProfile;