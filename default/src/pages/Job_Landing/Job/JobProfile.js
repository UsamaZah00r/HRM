import React, { useState } from "react";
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
  NavLink
} from "reactstrap";
import classnames from 'classnames';

const JobProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('1');
  const [certificates, setCertificates] = useState([
    { id: 1, name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", date: "2023-05-15" },
    { id: 2, name: "Google Cloud Professional", issuer: "Google", date: "2023-03-10" },
    { id: 3, name: "Project Management Professional", issuer: "PMI", date: "2022-11-20" }
  ]);
  const [projects, setProjects] = useState([
    { id: 1, name: "E-commerce Platform", client: "TechMart Inc.", role: "Lead Developer", status: "Completed" },
    { id: 2, name: "Hospital Management System", client: "City Hospital", role: "Full Stack Developer", status: "In Progress" },
    { id: 3, name: "Mobile Banking App", client: "National Bank", role: "Backend Developer", status: "Completed" }
  ]);
  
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
      paymentMethod: "Bank Transfer"
    },
    
    // Skills
    skills: ["React", "Node.js", "Python", "MongoDB", "AWS", "Docker", "Git", "REST APIs", "Agile Methodologies"],
    profileCompletion: 85
  });

  const [formData, setFormData] = useState(JSON.parse(JSON.stringify(employee)));
  const [newSkill, setNewSkill] = useState("");
  const [newCertificate, setNewCertificate] = useState({ name: "", issuer: "", date: "" });
  const [newProject, setNewProject] = useState({ name: "", client: "", role: "", status: "In Progress" });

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
    
    // Calculate profile completion
    let completedFields = 0;
    let totalFields = 0;
    
    Object.keys(formData).forEach(key => {
      if (Array.isArray(formData[key])) {
        formData[key].forEach(item => {
          Object.keys(item).forEach(subKey => {
            totalFields++;
            if (item[subKey] && item[subKey].toString().trim() !== '') {
              completedFields++;
            }
          });
        });
      } else if (typeof formData[key] === 'object' && formData[key] !== null) {
        Object.keys(formData[key]).forEach(subKey => {
          totalFields++;
          if (formData[key][subKey] && formData[key][subKey].toString().trim() !== '') {
            completedFields++;
          }
        });
      } else {
        totalFields++;
        if (formData[key] && formData[key].toString().trim() !== '') {
          completedFields++;
        }
      }
    });
    
    const completionPercentage = Math.round((completedFields / totalFields) * 100);
    setFormData(prev => ({ ...prev, profileCompletion: completionPercentage }));
    setEmployee(prev => ({ ...prev, profileCompletion: completionPercentage }));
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
      setNewCertificate({ name: "", issuer: "", date: "" });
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
      setNewProject({ name: "", client: "", role: "", status: "In Progress" });
    }
  };

  // Remove project
  const handleRemoveProject = (id) => {
    setProjects(projects.filter(project => project.id !== id));
  };

  // Handle download profile
  const handleDownloadProfile = () => {
    const profileData = {
      ...formData,
      certificates,
      projects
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
                  <i className="ri-download-line me-2"></i> Download Profile
                </Button>
              </div>
            </div>
          </Col>
        </Row>

        {/* Profile Completion Progress */}
        <Row className="mb-4">
          <Col>
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    <h6 className="fw-bold mb-1" style={{ color: maazColors.dark }}>
                      Profile Completeness
                    </h6>
                    <small className="text-muted">
                      Complete your profile to unlock all HRM features
                    </small>
                  </div>
                  <Badge style={{
                    backgroundColor: `${maazColors.primary}15`,
                    color: maazColors.primary,
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontWeight: '600'
                  }}>
                    {formData.profileCompletion}%
                  </Badge>
                </div>
                <Progress
                  value={formData.profileCompletion}
                  style={{
                    height: '8px',
                    borderRadius: '4px'
                  }}
                />
                <div className="d-flex justify-content-between mt-2">
                  <small className="text-muted">Complete all sections</small>
                  <small className="text-muted">
                    {Math.round(formData.profileCompletion / 100 * 10)} of 10 sections completed
                  </small>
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
                      <i className="ri-briefcase-line me-2"></i> Professional Details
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
                      <i className="ri-bank-line me-2"></i> Financial Information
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
                      <i className="ri-award-line me-2"></i> Certificates & Projects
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
                        {/* Quick Stats Card */}
                        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                          <CardBody className="text-center">
                            <div className="mb-4">
                              <div style={{
                                width: '100px',
                                height: '100px',
                                backgroundColor: `${maazColors.primary}10`,
                                borderRadius: '50%',
                                margin: '0 auto',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '36px',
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

                            <div className="text-start">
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

                  {/* Tab 4: Certificates & Projects */}
                  <TabPane tabId="4">
                    <Row>
                      <Col lg={8}>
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
                                          <small className="text-muted">Issued: {cert.date}</small>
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
                                <Row className="g-2">
                                  <Col md={6}>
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
                                  <Col md={2}>
                                    <Input
                                      type="date"
                                      value={newCertificate.date}
                                      onChange={(e) => setNewCertificate({ ...newCertificate, date: e.target.value })}
                                    />
                                  </Col>
                                </Row>
                                <Button
                                  onClick={handleAddCertificate}
                                  className="mt-3"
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

                        {renderSection("Projects", "Recent projects and assignments", "ri-projector-line", "projects",
                          <div>
                            <div className="table-responsive">
                              <table className="table table-hover">
                                <thead>
                                  <tr>
                                    <th>Project Name</th>
                                    <th>Client</th>
                                    <th>Role</th>
                                    <th>Status</th>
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
                                <Row className="g-2">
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
                                  <Col md={3}>
                                    <Input
                                      type="text"
                                      placeholder="Your Role"
                                      value={newProject.role}
                                      onChange={(e) => setNewProject({ ...newProject, role: e.target.value })}
                                    />
                                  </Col>
                                  <Col md={3}>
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
                                </Row>
                                <Button
                                  onClick={handleAddProject}
                                  className="mt-3"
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
    </div>
  );
};

export default JobProfile;