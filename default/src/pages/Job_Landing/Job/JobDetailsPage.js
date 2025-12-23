import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Badge,
  ListGroup,
  ListGroupItem,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input
} from "reactstrap";

// Job data (would normally come from API)
const jobDetailsData = {
  1: {
    id: 1,
    title: "Full Stack Developer",
    company: "Maaz Informatics",
    location: "Sargodha",
    salary: "PKR 80,000 - 120,000",
    type: "Full Time",
    posted: "2 days ago",
    skills: ["React", "Node.js", "MongoDB", "Express", "JavaScript", "HTML/CSS"],
    category: "Web Development",
    description: "We are looking for a skilled Full Stack Developer to join our team. You will be responsible for developing and maintaining web applications from front-end to back-end, working on exciting projects, and collaborating with our talented team of developers and designers.",
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      "3+ years of experience with React and Node.js",
      "Experience with MongoDB and Express.js",
      "Strong understanding of REST APIs",
      "Knowledge of Git version control",
      "Experience with responsive design",
      "Familiarity with Agile development methodologies"
    ],
    responsibilities: [
      "Develop and maintain web applications",
      "Write clean, efficient, and well-documented code",
      "Collaborate with cross-functional teams",
      "Participate in code reviews",
      "Troubleshoot and debug applications"
    ],
    companyDescription: "Maaz Informatics is a leading IT company in Sargodha providing innovative solutions to clients worldwide. We specialize in web development, mobile applications, and digital marketing services.",
    experience: "3-5 years",
    education: "Bachelor's Degree in Computer Science or related field",
    benefits: [
      "Competitive salary package",
      "Health insurance",
      "Provident fund",
      "Annual bonuses",
      "Flexible working hours",
      "Professional development opportunities"
    ],
    contactEmail: "careers@maazinformatics.com",
    contactPhone: "+92 300 1234567"
  },
  2: {
    id: 2,
    title: "PHP Laravel Developer",
    company: "Web Experts",
    location: "Sargodha",
    salary: "PKR 70,000 - 100,000",
    type: "Full Time",
    posted: "3 days ago",
    skills: ["Laravel", "MySQL", "REST API", "PHP", "JavaScript", "HTML/CSS"],
    category: "Web Development",
    description: "Join our team as a PHP Laravel Developer and work on exciting web applications for various clients.",
    requirements: [
      "Experience with Laravel framework (2+ years)",
      "Strong MySQL knowledge",
      "REST API development experience",
      "PHP programming skills",
      "Understanding of MVC architecture"
    ],
    responsibilities: [
      "Develop web applications using Laravel",
      "Create and maintain databases",
      "Implement RESTful APIs",
      "Collaborate with frontend developers"
    ],
    companyDescription: "Web Experts is a web development agency specializing in custom web solutions for businesses of all sizes.",
    experience: "2-4 years",
    education: "Bachelor's Degree",
    benefits: [
      "Market competitive salary",
      "Performance bonuses",
      "Team building activities",
      "Learning opportunities"
    ],
    contactEmail: "hr@webexperts.com",
    contactPhone: "+92 300 7654321"
  }
};

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [applicationModal, setApplicationModal] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [applicationForm, setApplicationForm] = useState({
    name: "",
    email: "",
    phone: "",
    coverLetter: "",
    resume: null
  });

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

  const job = jobDetailsData[id] || jobDetailsData[1];

  if (!job) {
    return (
      <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
        <Container>
          <div className="text-center py-5">
            <h2>Job not found</h2>
            <Link to="/jobs">Back to Jobs</Link>
          </div>
        </Container>
      </div>
    );
  }

  const handleApply = () => {
    setApplicationModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'resume') {
      setApplicationForm({
        ...applicationForm,
        resume: files[0]
      });
    } else {
      setApplicationForm({
        ...applicationForm,
        [name]: value
      });
    }
  };

  const handleSubmitApplication = () => {
    // Handle application submission here
    console.log('Application submitted:', applicationForm);
    setApplicationModal(false);
    navigate('/application-success');
  };

  const toggleBookmark = () => {
    setBookmarked(!bookmarked);
  };

  return (
    <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
      <Container>
        {/* Back Button */}
        <div className="mb-4">
          <Link 
            to="/job-landing/alljobs" 
            className="text-decoration-none d-flex align-items-center"
            style={{ color: maazColors.primary, fontWeight: '500' }}
          >
            <i className="ri-arrow-left-line me-2"></i> Back to Jobs
          </Link>
        </div>

        <Row>
          {/* Job Details Column */}
          <Col lg={8}>
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody className="p-4">
                {/* Job Header */}
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div>
                    <Badge 
                      className="mb-3" 
                      style={{
                        backgroundColor: `${maazColors.primary}15`,
                        color: maazColors.primary,
                        fontWeight: '500',
                        padding: '6px 16px',
                        borderRadius: '20px'
                      }}
                    >
                      {job.type}
                    </Badge>
                    <h1 className="fw-bold mb-2" style={{ color: maazColors.dark }}>
                      {job.title}
                    </h1>
                    <div className="d-flex align-items-center gap-4 mb-3">
                      <div className="d-flex align-items-center">
                        <i className="ri-building-line me-2" style={{ color: maazColors.primary }}></i>
                        <span style={{ color: maazColors.dark, fontWeight: '500' }}>{job.company}</span>
                      </div>
                      <div className="d-flex align-items-center">
                        <i className="ri-map-pin-2-line me-2" style={{ color: maazColors.primary }}></i>
                        <span style={{ color: maazColors.light }}>{job.location}</span>
                      </div>
                      <div className="d-flex align-items-center">
                        <i className="ri-money-dollar-circle-line me-2" style={{ color: maazColors.primary }}></i>
                        <span style={{ color: maazColors.light, fontWeight: '500' }}>{job.salary}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <button 
                      className="btn btn-link p-0"
                      onClick={toggleBookmark}
                      style={{ color: bookmarked ? maazColors.primary : maazColors.light }}
                    >
                      <i className={`ri-bookmark${bookmarked ? '-fill' : '-line'} fs-24`}></i>
                    </button>
                  </div>
                </div>

                {/* Job Description */}
                <div className="mb-5">
                  <h4 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Job Description</h4>
                  <p style={{ color: maazColors.dark, lineHeight: '1.6' }}>{job.description}</p>
                </div>

                {/* Requirements */}
                <div className="mb-5">
                  <h4 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Requirements</h4>
                  <ListGroup>
                    {job.requirements.map((req, index) => (
                      <ListGroupItem 
                        key={index}
                        style={{
                          border: 'none',
                          backgroundColor: 'transparent',
                          padding: '8px 0',
                          color: maazColors.dark
                        }}
                      >
                        <i className="ri-check-line me-2" style={{ color: maazColors.success }}></i>
                        {req}
                      </ListGroupItem>
                    ))}
                  </ListGroup>
                </div>

                {/* Responsibilities */}
                <div className="mb-5">
                  <h4 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Responsibilities</h4>
                  <ListGroup>
                    {job.responsibilities.map((resp, index) => (
                      <ListGroupItem 
                        key={index}
                        style={{
                          border: 'none',
                          backgroundColor: 'transparent',
                          padding: '8px 0',
                          color: maazColors.dark
                        }}
                      >
                        <i className="ri-task-line me-2" style={{ color: maazColors.primary }}></i>
                        {resp}
                      </ListGroupItem>
                    ))}
                  </ListGroup>
                </div>

                {/* Skills */}
                <div className="mb-5">
                  <h4 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Required Skills</h4>
                  <div className="d-flex flex-wrap gap-2">
                    {job.skills.map((skill, index) => (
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

                {/* Company Info */}
                <div className="mb-4">
                  <h4 className="fw-bold mb-3" style={{ color: maazColors.dark }}>About {job.company}</h4>
                  <p style={{ color: maazColors.dark, lineHeight: '1.6' }}>{job.companyDescription}</p>
                </div>

                {/* Additional Info */}
                <div className="row">
                  <Col md={6}>
                    <div className="mb-3">
                      <h6 className="fw-medium mb-2" style={{ color: maazColors.dark }}>Experience Required</h6>
                      <p style={{ color: maazColors.light }}>{job.experience}</p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <h6 className="fw-medium mb-2" style={{ color: maazColors.dark }}>Education</h6>
                      <p style={{ color: maazColors.light }}>{job.education}</p>
                    </div>
                  </Col>
                </div>

                {/* Posted Info */}
                <div className="mt-4 pt-4 border-top">
                  <small className="text-muted">
                    <i className="ri-time-line me-1"></i> Posted: {job.posted}
                  </small>
                </div>
              </CardBody>
            </Card>
          </Col>

          {/* Sidebar Column */}
          <Col lg={4}>
            {/* Apply Box */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
              <CardBody className="p-4">
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>Apply for this Job</h5>
                <Button 
                  className="w-100 mb-3"
                  onClick={handleApply}
                  style={{
                    backgroundColor: maazColors.primary,
                    borderColor: maazColors.primary,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '12px',
                    fontSize: '16px'
                  }}
                >
                  Apply Now
                </Button>
                <Button 
                  className="w-100"
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px solid ${maazColors.primary}`,
                    color: maazColors.primary,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '12px'
                  }}
                >
                  Save for Later
                </Button>

                {/* Contact Info */}
                <div className="mt-4 pt-4 border-top">
                  <h6 className="fw-bold mb-3" style={{ color: maazColors.dark }}>Contact Information</h6>
                  <div className="mb-2">
                    <i className="ri-mail-line me-2" style={{ color: maazColors.primary }}></i>
                    <span style={{ color: maazColors.dark }}>{job.contactEmail}</span>
                  </div>
                  <div>
                    <i className="ri-phone-line me-2" style={{ color: maazColors.primary }}></i>
                    <span style={{ color: maazColors.dark }}>{job.contactPhone}</span>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Job Summary */}
            <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
              <CardBody className="p-4">
                <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>Job Summary</h5>
                <div className="mb-3">
                  <h6 className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>Job Type</h6>
                  <p style={{ color: maazColors.dark, fontWeight: '500' }}>{job.type}</p>
                </div>
                <div className="mb-3">
                  <h6 className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>Location</h6>
                  <p style={{ color: maazColors.dark, fontWeight: '500' }}>{job.location}</p>
                </div>
                <div className="mb-3">
                  <h6 className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>Salary</h6>
                  <p style={{ color: maazColors.dark, fontWeight: '500' }}>{job.salary}</p>
                </div>
                <div className="mb-3">
                  <h6 className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>Category</h6>
                  <p style={{ color: maazColors.dark, fontWeight: '500' }}>{job.category}</p>
                </div>
                <div className="mb-3">
                  <h6 className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>Experience</h6>
                  <p style={{ color: maazColors.dark, fontWeight: '500' }}>{job.experience}</p>
                </div>
                <div>
                  <h6 className="fw-medium mb-2" style={{ color: maazColors.light, fontSize: '14px' }}>Education</h6>
                  <p style={{ color: maazColors.dark, fontWeight: '500' }}>{job.education}</p>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Application Modal */}
      <Modal isOpen={applicationModal} toggle={() => setApplicationModal(!applicationModal)} size="lg">
        <ModalHeader toggle={() => setApplicationModal(!applicationModal)}>
          Apply for {job.title}
        </ModalHeader>
        <ModalBody>
          <Form>
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="name">Full Name *</Label>
                  <Input
                    type="text"
                    name="name"
                    id="name"
                    value={applicationForm.name}
                    onChange={handleFormChange}
                    required
                  />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="email">Email *</Label>
                  <Input
                    type="email"
                    name="email"
                    id="email"
                    value={applicationForm.email}
                    onChange={handleFormChange}
                    required
                  />
                </FormGroup>
              </Col>
            </Row>
            <FormGroup>
              <Label for="phone">Phone Number *</Label>
              <Input
                type="tel"
                name="phone"
                id="phone"
                value={applicationForm.phone}
                onChange={handleFormChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="coverLetter">Cover Letter</Label>
              <Input
                type="textarea"
                name="coverLetter"
                id="coverLetter"
                rows="4"
                value={applicationForm.coverLetter}
                onChange={handleFormChange}
                placeholder="Tell us why you're a good fit for this position..."
              />
            </FormGroup>
            <FormGroup>
              <Label for="resume">Upload Resume *</Label>
              <Input
                type="file"
                name="resume"
                id="resume"
                onChange={handleFormChange}
                accept=".pdf,.doc,.docx"
                required
              />
              <small className="text-muted">Accepted formats: PDF, DOC, DOCX (Max 5MB)</small>
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setApplicationModal(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmitApplication}
            style={{ backgroundColor: maazColors.primary, borderColor: maazColors.primary }}
          >
            Submit Application
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default JobDetailsPage;