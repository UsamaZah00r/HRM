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
  Table
} from "reactstrap";

const JobProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  
  // Profile data based on scholarship form structure
  const [profile, setProfile] = useState({
    fullName: "Ali Ahmed",
    email: "aliahmed@example.com",
    phone: "+92 300 1234567",
    fatherName: "Muhammad Ahmed",
    motherName: "Fatima Ahmed",
    guardianName: "Muhammad Ahmed",
    bio: "Student seeking scholarship for higher education. Currently enrolled in Bachelors program with excellent academic record.",
    experience: "Student",
    education: "Bachelors in Computer Science",
    languages: "Urdu, English",
    categories: "Student/Scholarship Applicant",
    currentSalary: "N/A",
    expectedSalary: "N/A",
    country: "Pakistan",
    city: "Sargodha",
    address: "House No. 123, Block A, Satellite Town, Sargodha",
    
    // Student Information
    studentInfo: {
      studentName: "Ali Ahmed",
      gender: "Male",
      dateOfBirth: "2002-05-15",
      religion: "Islam",
      sect: "Sunni",
      cnicOrBForm: "38401-1234567-8",
      cnicIssueDate: "2020-06-15",
      cnicExpDate: "2030-06-15",
      registrationNo: "2022-CS-123",
      rollNo: "CS-45",
      admissionDate: "2022-09-01",
      currentSemester: "6th",
      duration: "4 Years",
      startDate: "2022-09-01",
      endDate: "2026-06-30"
    },
    
    // Academic Information
    academicInfo: {
      instituteName: "University of Sargodha",
      contactPerson: "Dr. Usman Ali",
      contactNo: "+92 48 3740666",
      instituteReligion: "Islam",
      instituteSect: "Ahl-i-Hadees",
      designation: "Head of Department",
      instituteCnic: "38401-9876543-2",
      instituteAddress: "University Road, Sargodha",
      tehsil: "Sargodha",
      district: "Sargodha",
      province: "Punjab",
      postalCode: "40100"
    },
    
    // Family Information
    fatherInfo: {
      name: "Muhammad Ahmed",
      contactNo: "+92 300 7654321",
      religion: "Islam",
      sect: "Sunni",
      occupation: "Business",
      monthlyIncome: "45000",
      cnicNo: "38401-1234567-1",
      address: "House No. 123, Block A, Satellite Town, Sargodha"
    },
    
    motherInfo: {
      name: "Fatima Ahmed",
      contactNo: "+92 300 7654322",
      religion: "Islam",
      sect: "Sunni",
      occupation: "Teacher",
      monthlyIncome: "35000",
      cnicNo: "38401-1234567-2",
      address: "House No. 123, Block A, Satellite Town, Sargodha"
    },
    
    // Bank Details
    bankInfo: {
      accountTitle: "Ali Ahmed",
      bankName: "MCB Bank",
      accountNo: "1234567890123",
      branchCode: "00483",
      bankAddress: "MCB Satellite Town Branch, Sargodha"
    },
    
    // Additional Education
    religiousEducation: {
      takingClasses: true,
      instituteName: "Hifz-e-Quran Science High School",
      contactPerson: "Qari Usman",
      contactNo: "+92 300 0000000",
      religion: "Islam",
      sect: "Ahl-i-Hadees",
      monthlyFee: "1000",
      subjects: "Hifz-e-Quran"
    },
    
    // Transportation
    transportation: {
      takingTransport: true,
      providerName: "Test Transport",
      contactNo: "+92 300 6006072",
      monthlyFare: "7000",
      vehicleType: "Van",
      vehicleNo: "SGF-7660"
    },
    
    // Scholarship History
    scholarshipHistory: {
      receivedPrevious: true,
      amountReceived: "10000",
      details: "Received scholarship for academic year 2021-2022",
      appliedOther: false,
      otherDetails: ""
    },
    
    skills: ["Academic Excellence", "Quran Hifz", "Mathematics", "Computer Science", "Leadership"],
    profileCompletion: 75
  });

  const [formData, setFormData] = useState(profile);

  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',
    accent: '#6FC1F7',
    dark: '#2D3748',
    light: '#718096',
    background: '#F7FAFC',
    white: '#FFFFFF',
    success: '#38A169',
    warning: '#DD6B20',
    danger: '#E53E3E'
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSave = () => {
    setProfile(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const renderSectionIcon = (section) => {
    const icons = {
      personal: "ri-user-line",
      student: "ri-graduation-cap-line",
      academic: "ri-building-line",
      family: "ri-home-heart-line",
      bank: "ri-bank-line",
      additional: "ri-book-open-line",
      transport: "ri-car-line",
      history: "ri-history-line"
    };
    return icons[section] || "ri-information-line";
  };

  return (
    <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
      <Container>
        {/* Header Section */}
        <Row className="mb-5">
          <Col>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h1 className="fw-bold mb-2" style={{ color: maazColors.dark }}>
                  Scholarship Application Profile
                </h1>
                <p className="text-muted mb-0">
                  Complete your scholarship application profile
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
                  style={{
                    backgroundColor: maazColors.success,
                    borderColor: maazColors.success,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '10px 24px'
                  }}
                >
                  <i className="ri-download-line me-2"></i> Download Form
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
                      Application Completeness
                    </h6>
                    <small className="text-muted">
                      Complete all sections for better scholarship consideration
                    </small>
                  </div>
                  <Badge style={{
                    backgroundColor: `${maazColors.primary}15`,
                    color: maazColors.primary,
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontWeight: '600'
                  }}>
                    {profile.profileCompletion}%
                  </Badge>
                </div>
                <Progress
                  value={profile.profileCompletion}
                  style={{
                    height: '8px',
                    borderRadius: '4px'
                  }}
                />
                <div className="d-flex justify-content-between mt-2">
                  <small className="text-muted">8 sections to complete</small>
                  <small className="text-muted">6 completed</small>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        <Row>
          {/* Left Column - Main Sections */}
          <Col lg={8}>
            {/* Personal Information Section */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div 
                  className="d-flex align-items-center justify-content-between mb-3 cursor-pointer"
                  onClick={() => toggleSection('personal')}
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
                      <i className={renderSectionIcon('personal')} style={{ color: maazColors.primary, fontSize: '20px' }}></i>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                        Personal Information
                      </h5>
                      <small className="text-muted">Basic personal details and contact information</small>
                    </div>
                  </div>
                  <i className={`ri-arrow-down-s-line ${activeSection === 'personal' ? 'rotate-180' : ''}`} 
                     style={{ fontSize: '24px', color: maazColors.primary, transition: 'transform 0.3s' }}></i>
                </div>

                <Collapse isOpen={activeSection === 'personal'}>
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
                              {profile.fullName}
                            </div>
                          )}
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.dark }}>
                            Father's Name *
                          </Label>
                          {isEditing ? (
                            <Input
                              type="text"
                              name="fatherName"
                              value={formData.fatherName}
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
                              {profile.fatherName}
                            </div>
                          )}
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
                              {profile.email}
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
                              {profile.phone}
                            </div>
                          )}
                        </FormGroup>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <FormGroup className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.dark }}>
                            CNIC/B-Form Number
                          </Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.studentInfo.cnicOrBForm}
                          </div>
                        </FormGroup>
                      </Col>
                      <Col md={6}>
                        <FormGroup className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.dark }}>
                            Date of Birth
                          </Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.studentInfo.dateOfBirth}
                          </div>
                        </FormGroup>
                      </Col>
                    </Row>

                    <FormGroup className="mb-3">
                      <Label className="fw-medium" style={{ color: maazColors.dark }}>
                        Complete Address
                      </Label>
                      {isEditing ? (
                        <Input
                          type="textarea"
                          name="address"
                          rows="2"
                          value={formData.address}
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
                          lineHeight: '1.6'
                        }}>
                          {profile.address}
                        </div>
                      )}
                    </FormGroup>
                  </Form>
                </Collapse>
              </CardBody>
            </Card>

            {/* Student Information Section */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div 
                  className="d-flex align-items-center justify-content-between mb-3 cursor-pointer"
                  onClick={() => toggleSection('student')}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex align-items-center">
                    <div style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: `${maazColors.success}15`,
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '15px'
                    }}>
                      <i className={renderSectionIcon('student')} style={{ color: maazColors.success, fontSize: '20px' }}></i>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                        Student Information
                      </h5>
                      <small className="text-muted">Academic and registration details</small>
                    </div>
                  </div>
                  <i className={`ri-arrow-down-s-line ${activeSection === 'student' ? 'rotate-180' : ''}`} 
                     style={{ fontSize: '24px', color: maazColors.primary, transition: 'transform 0.3s' }}></i>
                </div>

                <Collapse isOpen={activeSection === 'student'}>
                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Registration Number
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.studentInfo.registrationNo}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Roll Number
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.studentInfo.rollNo}
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Current Semester/Year
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.studentInfo.currentSemester}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Program Duration
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.studentInfo.duration}
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Admission Date
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.studentInfo.admissionDate}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Program End Date
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.studentInfo.endDate}
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>

                  <div className="mb-3">
                    <Label className="fw-medium mb-3 d-block" style={{ color: maazColors.dark }}>
                      Student Skills & Achievements
                    </Label>
                    <div className="d-flex flex-wrap gap-2">
                      {profile.skills.map((skill, index) => (
                        <Badge 
                          key={index}
                          style={{
                            backgroundColor: `${maazColors.primary}15`,
                            color: maazColors.primary,
                            padding: '8px 16px',
                            borderRadius: '20px',
                            fontWeight: '500',
                            fontSize: '14px'
                          }}
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Collapse>
              </CardBody>
            </Card>

            {/* Academic Institution Section */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div 
                  className="d-flex align-items-center justify-content-between mb-3 cursor-pointer"
                  onClick={() => toggleSection('academic')}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex align-items-center">
                    <div style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: `${maazColors.warning}15`,
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '15px'
                    }}>
                      <i className={renderSectionIcon('academic')} style={{ color: maazColors.warning, fontSize: '20px' }}></i>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                        Academic Institution
                      </h5>
                      <small className="text-muted">Institute details and contact information</small>
                    </div>
                  </div>
                  <i className={`ri-arrow-down-s-line ${activeSection === 'academic' ? 'rotate-180' : ''}`} 
                     style={{ fontSize: '24px', color: maazColors.primary, transition: 'transform 0.3s' }}></i>
                </div>

                <Collapse isOpen={activeSection === 'academic'}>
                  <FormGroup className="mb-3">
                    <Label className="fw-medium" style={{ color: maazColors.dark }}>
                      Institute Name
                    </Label>
                    <div style={{
                      padding: '10px 14px',
                      backgroundColor: maazColors.background,
                      borderRadius: '8px',
                      color: maazColors.dark,
                      fontWeight: '500'
                    }}>
                      {profile.academicInfo.instituteName}
                    </div>
                  </FormGroup>

                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Contact Person
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.academicInfo.contactPerson}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Contact Number
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.academicInfo.contactNo}
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>

                  <FormGroup className="mb-3">
                    <Label className="fw-medium" style={{ color: maazColors.dark }}>
                      Institute Address
                    </Label>
                    <div style={{
                      padding: '10px 14px',
                      backgroundColor: maazColors.background,
                      borderRadius: '8px',
                      color: maazColors.dark,
                      lineHeight: '1.6'
                    }}>
                      {profile.academicInfo.instituteAddress}, {profile.academicInfo.tehsil}, {profile.academicInfo.district}, {profile.academicInfo.province} - {profile.academicInfo.postalCode}
                    </div>
                  </FormGroup>
                </Collapse>
              </CardBody>
            </Card>

            {/* Family Information Section */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div 
                  className="d-flex align-items-center justify-content-between mb-3 cursor-pointer"
                  onClick={() => toggleSection('family')}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex align-items-center">
                    <div style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: `${maazColors.danger}15`,
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '15px'
                    }}>
                      <i className={renderSectionIcon('family')} style={{ color: maazColors.danger, fontSize: '20px' }}></i>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                        Family Information
                      </h5>
                      <small className="text-muted">Parent/Guardian details</small>
                    </div>
                  </div>
                  <i className={`ri-arrow-down-s-line ${activeSection === 'family' ? 'rotate-180' : ''}`} 
                     style={{ fontSize: '24px', color: maazColors.primary, transition: 'transform 0.3s' }}></i>
                </div>

                <Collapse isOpen={activeSection === 'family'}>
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Father's Information</h6>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Name</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.fatherInfo.name}
                          </div>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Occupation</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.fatherInfo.occupation}
                          </div>
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Monthly Income</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            PKR {profile.fatherInfo.monthlyIncome}
                          </div>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Contact Number</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.fatherInfo.contactNo}
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  <div>
                    <h6 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Mother's Information</h6>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Name</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.motherInfo.name}
                          </div>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Occupation</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.motherInfo.occupation}
                          </div>
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Monthly Income</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            PKR {profile.motherInfo.monthlyIncome}
                          </div>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <Label className="fw-medium" style={{ color: maazColors.light, fontSize: '14px' }}>Contact Number</Label>
                          <div style={{
                            padding: '10px 14px',
                            backgroundColor: maazColors.background,
                            borderRadius: '8px',
                            color: maazColors.dark,
                            fontWeight: '500'
                          }}>
                            {profile.motherInfo.contactNo}
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Collapse>
              </CardBody>
            </Card>

            {/* Bank Details Section */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div 
                  className="d-flex align-items-center justify-content-between mb-3 cursor-pointer"
                  onClick={() => toggleSection('bank')}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex align-items-center">
                    <div style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: `${maazColors.accent}15`,
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '15px'
                    }}>
                      <i className={renderSectionIcon('bank')} style={{ color: maazColors.accent, fontSize: '20px' }}></i>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                        Bank Details
                      </h5>
                      <small className="text-muted">Account information for scholarship disbursement</small>
                    </div>
                  </div>
                  <i className={`ri-arrow-down-s-line ${activeSection === 'bank' ? 'rotate-180' : ''}`} 
                     style={{ fontSize: '24px', color: maazColors.primary, transition: 'transform 0.3s' }}></i>
                </div>

                <Collapse isOpen={activeSection === 'bank'}>
                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Account Title
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.bankInfo.accountTitle}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Bank Name
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.bankInfo.bankName}
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Account Number
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.bankInfo.accountNo}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label className="fw-medium" style={{ color: maazColors.dark }}>
                          Branch Code
                        </Label>
                        <div style={{
                          padding: '10px 14px',
                          backgroundColor: maazColors.background,
                          borderRadius: '8px',
                          color: maazColors.dark,
                          fontWeight: '500'
                        }}>
                          {profile.bankInfo.branchCode}
                        </div>
                      </FormGroup>
                    </Col>
                  </Row>

                  <FormGroup className="mb-3">
                    <Label className="fw-medium" style={{ color: maazColors.dark }}>
                      Bank Address
                    </Label>
                    <div style={{
                      padding: '10px 14px',
                      backgroundColor: maazColors.background,
                      borderRadius: '8px',
                      color: maazColors.dark,
                      lineHeight: '1.6'
                    }}>
                      {profile.bankInfo.bankAddress}
                    </div>
                  </FormGroup>
                </Collapse>
              </CardBody>
            </Card>
          </Col>

          {/* Right Column - Quick Info and Actions */}
          <Col lg={4}>
            {/* Profile Summary Card */}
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
                    {profile.fullName.charAt(0)}
                  </div>
                  <h4 className="fw-bold mb-1" style={{ color: maazColors.dark }}>
                    {profile.fullName}
                  </h4>
                  <p className="text-muted mb-2">Scholarship Applicant</p>
                  <Badge style={{
                    backgroundColor: `${maazColors.success}15`,
                    color: maazColors.success,
                    padding: '6px 16px',
                    borderRadius: '20px',
                    fontWeight: '600'
                  }}>
                    Application Submitted
                  </Badge>
                </div>

                <div className="d-flex justify-content-center gap-2 mb-4">
                  <Button
                    className="flex-grow-1"
                    style={{
                      backgroundColor: maazColors.primary,
                      borderColor: maazColors.primary,
                      borderRadius: '8px',
                      fontWeight: '600'
                    }}
                  >
                    <i className="ri-file-pdf-line me-2"></i> View Form
                  </Button>
                  <Button
                    className="flex-grow-1"
                    style={{
                      backgroundColor: 'transparent',
                      border: `1px solid ${maazColors.primary}`,
                      color: maazColors.primary,
                      borderRadius: '8px',
                      fontWeight: '600'
                    }}
                  >
                    <i className="ri-printer-line me-2"></i> Print
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Additional Sections Quick Access */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  Additional Sections
                </h5>
                
                <div className="mb-3">
                  <Button
                    className="w-100 mb-3 text-start"
                    onClick={() => toggleSection('additional')}
                    style={{
                      backgroundColor: activeSection === 'additional' ? `${maazColors.primary}15` : 'transparent',
                      border: `1px solid ${maazColors.primary}${activeSection === 'additional' ? '40' : '20'}`,
                      color: maazColors.dark,
                      borderRadius: '8px',
                      padding: '12px 16px'
                    }}
                  >
                    <div className="d-flex align-items-center">
                      <i className="ri-book-open-line me-3" style={{ color: maazColors.primary }}></i>
                      <div className="text-start">
                        <div className="fw-medium">Religious Education</div>
                        <small className="text-muted">Quran/Hifz classes</small>
                      </div>
                    </div>
                  </Button>

                  <Button
                    className="w-100 mb-3 text-start"
                    onClick={() => toggleSection('transport')}
                    style={{
                      backgroundColor: activeSection === 'transport' ? `${maazColors.primary}15` : 'transparent',
                      border: `1px solid ${maazColors.primary}${activeSection === 'transport' ? '40' : '20'}`,
                      color: maazColors.dark,
                      borderRadius: '8px',
                      padding: '12px 16px'
                    }}
                  >
                    <div className="d-flex align-items-center">
                      <i className="ri-car-line me-3" style={{ color: maazColors.primary }}></i>
                      <div className="text-start">
                        <div className="fw-medium">Transportation</div>
                        <small className="text-muted">Travel arrangements</small>
                      </div>
                    </div>
                  </Button>

                  <Button
                    className="w-100 text-start"
                    onClick={() => toggleSection('history')}
                    style={{
                      backgroundColor: activeSection === 'history' ? `${maazColors.primary}15` : 'transparent',
                      border: `1px solid ${maazColors.primary}${activeSection === 'history' ? '40' : '20'}`,
                      color: maazColors.dark,
                      borderRadius: '8px',
                      padding: '12px 16px'
                    }}
                  >
                    <div className="d-flex align-items-center">
                      <i className="ri-history-line me-3" style={{ color: maazColors.primary }}></i>
                      <div className="text-start">
                        <div className="fw-medium">Scholarship History</div>
                        <small className="text-muted">Previous awards</small>
                      </div>
                    </div>
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Application Status Card */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  Application Status
                </h5>
                
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ color: maazColors.dark }}>Form Submitted</span>
                    <i className="ri-checkbox-circle-fill" style={{ color: maazColors.success }}></i>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ color: maazColors.dark }}>Under Review</span>
                    <i className="ri-time-fill" style={{ color: maazColors.warning }}></i>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ color: maazColors.dark }}>Documents Verified</span>
                    <i className="ri-checkbox-circle-fill" style={{ color: maazColors.success }}></i>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span style={{ color: maazColors.dark }}>Final Decision</span>
                    <i className="ri-time-fill" style={{ color: maazColors.warning }}></i>
                  </div>
                </div>

                <div className="mt-4">
                  <Label className="fw-medium mb-2" style={{ color: maazColors.dark }}>
                    Application ID
                  </Label>
                  <div style={{
                    padding: '10px 14px',
                    backgroundColor: maazColors.background,
                    borderRadius: '8px',
                    color: maazColors.primary,
                    fontWeight: '600',
                    fontSize: '14px'
                  }}>
                    SRF-{profile.studentInfo.registrationNo}
                  </div>
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <div className="mt-4">
                    <Button
                      className="w-100 mb-2"
                      onClick={handleSave}
                      style={{
                        backgroundColor: maazColors.primary,
                        borderColor: maazColors.primary,
                        borderRadius: '8px',
                        fontWeight: '600',
                        padding: '12px'
                      }}
                    >
                      Save All Changes
                    </Button>
                    <Button
                      className="w-100"
                      onClick={handleCancel}
                      style={{
                        backgroundColor: 'transparent',
                        border: `1px solid ${maazColors.light}`,
                        color: maazColors.dark,
                        borderRadius: '8px',
                        fontWeight: '600',
                        padding: '12px'
                      }}
                    >
                      Cancel Editing
                    </Button>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* HELP Organization Info */}
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  HELP Organization
                </h5>
                
                <div className="mb-3">
                  <div className="d-flex align-items-start mb-3">
                    <i className="ri-map-pin-line me-3 mt-1" style={{ color: maazColors.primary }}></i>
                    <div>
                      <small className="fw-medium d-block" style={{ color: maazColors.dark }}>Address</small>
                      <small className="text-muted">6th Liaqat Road Opposite Hamid Ali Shah Masjid, Sargodha 40100 Pakistan</small>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center mb-3">
                    <i className="ri-phone-line me-3" style={{ color: maazColors.primary }}></i>
                    <div>
                      <small className="fw-medium d-block" style={{ color: maazColors.dark }}>Phone</small>
                      <small className="text-muted">+92 48 3740666</small>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center mb-3">
                    <i className="ri-mail-line me-3" style={{ color: maazColors.primary }}></i>
                    <div>
                      <small className="fw-medium d-block" style={{ color: maazColors.dark }}>Email</small>
                      <small className="text-muted">info@helphumanity.net</small>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center">
                    <i className="ri-global-line me-3" style={{ color: maazColors.primary }}></i>
                    <div>
                      <small className="fw-medium d-block" style={{ color: maazColors.dark }}>Website</small>
                      <small className="text-muted">www.helphumanity.net</small>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default JobProfile;