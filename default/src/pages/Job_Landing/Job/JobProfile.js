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
  Progress
} from "reactstrap";

const JobProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  
  // Profile data
  const [profile, setProfile] = useState({
    fullName: "Steven Job",
    email: "stevenjob@gmail.com",
    phone: "01 - 234 567 89",
    website: "https://alithemes.com",
    bio: "We are AliThemes , a creative and dedicated group of individuals who love web development almost as much as we love our customers. We are passionate team with the mission for achieving the perfection in web design.",
    experience: "1 - 5 Years",
    education: "Certificate",
    languages: "English, French",
    categories: "UI/UX designer",
    currentSalary: "$2500",
    expectedSalary: "$3500",
    country: "United States of America",
    city: "Chicago",
    address: "205 North Michigan Avenue, Suite 810, Chicago, 60601, USA",
    skills: ["React", "Figma", "UI/UX", "Photoshop", "Wireframing", "Prototyping"],
    profileCompletion: 85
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

  return (
    <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
      <Container>
        {/* Header Section */}
        <Row className="mb-5">
          <Col>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h1 className="fw-bold mb-2" style={{ color: maazColors.dark }}>
                  My Profile
                </h1>
                <p className="text-muted mb-0">
                  Update and manage your professional profile
                </p>
              </div>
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
                      Complete your profile to get better job matches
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
              </CardBody>
            </Card>
          </Col>
        </Row>

        <Row>
          {/* Left Column - Personal Info */}
          <Col lg={8}>
            {/* Basic Information Card */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                    Basic Information
                  </h5>
                  {!isEditing && (
                    <Badge style={{
                      backgroundColor: `${maazColors.accent}15`,
                      color: maazColors.primary,
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '12px'
                    }}>
                      Verified
                    </Badge>
                  )}
                </div>

                <Form>
                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label for="fullName" className="fw-medium" style={{ color: maazColors.dark }}>
                          Full Name *
                        </Label>
                        {isEditing ? (
                          <Input
                            type="text"
                            name="fullName"
                            id="fullName"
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
                        <Label for="email" className="fw-medium" style={{ color: maazColors.dark }}>
                          Email *
                        </Label>
                        {isEditing ? (
                          <Input
                            type="email"
                            name="email"
                            id="email"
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
                  </Row>

                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label for="phone" className="fw-medium" style={{ color: maazColors.dark }}>
                          Contact Number
                        </Label>
                        {isEditing ? (
                          <Input
                            type="text"
                            name="phone"
                            id="phone"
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
                    <Col md={6}>
                      <FormGroup className="mb-3">
                        <Label for="website" className="fw-medium" style={{ color: maazColors.dark }}>
                          Personal Website
                        </Label>
                        {isEditing ? (
                          <Input
                            type="url"
                            name="website"
                            id="website"
                            value={formData.website}
                            onChange={handleInputChange}
                            style={{
                              borderRadius: '8px',
                              border: `1px solid #E2E8F0`,
                              padding: '10px 14px'
                            }}
                          />
                        ) : (
                          <a 
                            href={profile.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{
                              display: 'block',
                              padding: '10px 14px',
                              backgroundColor: maazColors.background,
                              borderRadius: '8px',
                              color: maazColors.primary,
                              fontWeight: '500',
                              textDecoration: 'none'
                            }}
                          >
                            {profile.website}
                          </a>
                        )}
                      </FormGroup>
                    </Col>
                  </Row>

                  <FormGroup className="mb-3">
                    <Label for="bio" className="fw-medium" style={{ color: maazColors.dark }}>
                      Bio
                    </Label>
                    {isEditing ? (
                      <Input
                        type="textarea"
                        name="bio"
                        id="bio"
                        rows="4"
                        value={formData.bio}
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
                        {profile.bio}
                      </div>
                    )}
                  </FormGroup>
                </Form>
              </CardBody>
            </Card>

            {/* Skills & Expertise Card */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  Skills & Expertise
                </h5>
                
                <Row>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label className="fw-medium" style={{ color: maazColors.dark }}>
                        Experience
                      </Label>
                      {isEditing ? (
                        <Input
                          type="text"
                          name="experience"
                          value={formData.experience}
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
                          {profile.experience}
                        </div>
                      )}
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label className="fw-medium" style={{ color: maazColors.dark }}>
                        Education Levels
                      </Label>
                      {isEditing ? (
                        <Input
                          type="text"
                          name="education"
                          value={formData.education}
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
                          {profile.education}
                        </div>
                      )}
                    </FormGroup>
                  </Col>
                </Row>

                <FormGroup className="mb-4">
                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                    Languages
                  </Label>
                  {isEditing ? (
                    <Input
                      type="text"
                      name="languages"
                      value={formData.languages}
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
                      {profile.languages}
                    </div>
                  )}
                </FormGroup>

                {/* Skills Tags */}
                <div className="mb-4">
                  <Label className="fw-medium mb-3 d-block" style={{ color: maazColors.dark }}>
                    Technical Skills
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
                    {isEditing && (
                      <Button
                        size="sm"
                        style={{
                          backgroundColor: 'transparent',
                          border: `1px dashed ${maazColors.primary}`,
                          color: maazColors.primary,
                          borderRadius: '20px'
                        }}
                      >
                        + Add Skill
                      </Button>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Contact Information Card */}
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  Contact Information
                </h5>
                
                <Row>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label className="fw-medium" style={{ color: maazColors.dark }}>
                        Country
                      </Label>
                      {isEditing ? (
                        <Input
                          type="text"
                          name="country"
                          value={formData.country}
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
                          {profile.country}
                        </div>
                      )}
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label className="fw-medium" style={{ color: maazColors.dark }}>
                        City
                      </Label>
                      {isEditing ? (
                        <Input
                          type="text"
                          name="city"
                          value={formData.city}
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
                          {profile.city}
                        </div>
                      )}
                    </FormGroup>
                  </Col>
                </Row>

                <FormGroup>
                  <Label className="fw-medium" style={{ color: maazColors.dark }}>
                    Complete Address
                  </Label>
                  {isEditing ? (
                    <Input
                      type="text"
                      name="address"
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
              </CardBody>
            </Card>
          </Col>

          {/* Right Column - Side Info */}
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
                    {profile.fullName.charAt(0)}
                  </div>
                  <h4 className="fw-bold mb-1" style={{ color: maazColors.dark }}>
                    {profile.fullName}
                  </h4>
                  <p className="text-muted mb-2">{profile.categories}</p>
                  <Badge style={{
                    backgroundColor: `${maazColors.success}15`,
                    color: maazColors.success,
                    padding: '6px 16px',
                    borderRadius: '20px',
                    fontWeight: '600'
                  }}>
                    Available for work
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
                    <i className="ri-download-2-line me-2"></i> Resume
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
                    <i className="ri-share-line me-2"></i> Share
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Salary Information Card */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  Salary Information
                </h5>
                
                <div className="mb-3">
                  <Label className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>
                    Current Salary ($)
                  </Label>
                  {isEditing ? (
                    <Input
                      type="text"
                      name="currentSalary"
                      value={formData.currentSalary}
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
                      backgroundColor: `${maazColors.success}10`,
                      borderRadius: '8px',
                      color: maazColors.success,
                      fontWeight: '600',
                      fontSize: '18px'
                    }}>
                      {profile.currentSalary}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <Label className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>
                    Expected Salary ($)
                  </Label>
                  {isEditing ? (
                    <Input
                      type="text"
                      name="expectedSalary"
                      value={formData.expectedSalary}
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
                      backgroundColor: `${maazColors.primary}10`,
                      borderRadius: '8px',
                      color: maazColors.primary,
                      fontWeight: '600',
                      fontSize: '18px'
                    }}>
                      {profile.expectedSalary}
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <Label className="fw-medium mb-2" style={{ color: maazColors.dark }}>
                    Category
                  </Label>
                  {isEditing ? (
                    <Input
                      type="text"
                      name="categories"
                      value={formData.categories}
                      onChange={handleInputChange}
                      style={{
                        borderRadius: '8px',
                        border: `1px solid #E2E8F0`,
                        padding: '10px 14px'
                      }}
                    />
                  ) : (
                    <Badge style={{
                      backgroundColor: `${maazColors.accent}15`,
                      color: maazColors.primary,
                      padding: '8px 16px',
                      borderRadius: '20px',
                      fontWeight: '600',
                      fontSize: '14px'
                    }}>
                      {profile.categories}
                    </Badge>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* Stats Card */}
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody>
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                  Profile Stats
                </h5>
                
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ color: maazColors.dark }}>Profile Views</span>
                    <span style={{ color: maazColors.primary, fontWeight: '600' }}>1,245</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ color: maazColors.dark }}>Job Applications</span>
                    <span style={{ color: maazColors.primary, fontWeight: '600' }}>24</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ color: maazColors.dark }}>Shortlisted</span>
                    <span style={{ color: maazColors.success, fontWeight: '600' }}>8</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span style={{ color: maazColors.dark }}>Interviews</span>
                    <span style={{ color: maazColors.warning, fontWeight: '600' }}>3</span>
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
                      Save Changes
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
                      Cancel
                    </Button>
                  </div>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default JobProfile;