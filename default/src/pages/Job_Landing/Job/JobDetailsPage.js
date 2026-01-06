import React from "react";
import { Link } from "react-router-dom";
import { 
  Card, 
  CardBody,
  Row,
  Col,
  Badge,
  Button
} from "reactstrap";

const JobDetailsPage = () => {
  // Color Scheme
  const colors = {
    primary: "#2563EB",
    secondary: "#7C3AED",
    accent: "#0EA5E9",
    dark: "#1E293B",
    light: "#64748B",
    background: "#F8FAFC",
    white: "#FFFFFF",
    border: "#E2E8F0",
    success: "#10B981",
    danger: "#EF4444",
    warning: "#F59E0B"
  };

  // Job data (matching the job from FindJob component)
  const job = {
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
    category: "Web Development",
    experience: "3-5 years",
    education: "Bachelor's Degree in Computer Science",
    companySize: "50-100",
    workMode: "On-site",
    urgent: true,
    verified: true,
    applications: 24,
    views: 156,
    skills: ["React", "Node.js", "MongoDB", "Express", "JavaScript", "HTML/CSS"],
    responsibilities: [
      "Develop and maintain web applications using React.js and Node.js",
      "Design and implement RESTful APIs",
      "Collaborate with cross-functional teams to define, design, and ship new features",
      "Write clean, maintainable, and efficient code",
      "Participate in code reviews and provide constructive feedback",
      "Troubleshoot and debug applications",
      "Optimize applications for maximum speed and scalability"
    ],
    qualifications: [
      "Bachelor's degree in Computer Science or related field",
      "3-5 years of experience in full-stack development",
      "Strong proficiency in JavaScript, including DOM manipulation and JavaScript object model",
      "Experience with React.js and its core principles",
      "Experience with Node.js and Express framework",
      "Knowledge of MongoDB or other NoSQL databases",
      "Familiarity with Git version control",
      "Experience with RESTful APIs",
      "Understanding of front-end technologies such as HTML5 and CSS3"
    ],
    benefits: [
      "Competitive salary package",
      "Health insurance",
      "Provident Fund",
      "Annual bonus",
      "Paid time off",
      "Professional development opportunities",
      "Flexible working hours",
      "Career growth opportunities"
    ]
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <div className="container-fluid">
          {/* Job Header */}
          <Card className="mb-4">
            <CardBody>
              <Row className="align-items-center">
                <Col lg={8}>
                  <div className="d-flex align-items-start">
                    <div className="avatar-sm me-3">
                      <div className="avatar-title bg-light rounded">
                        <div style={{
                          width: '60px',
                          height: '60px',
                          backgroundColor: `${colors.primary}10`,
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <span style={{
                            color: colors.primary,
                            fontWeight: 'bold',
                            fontSize: '20px'
                          }}>
                            {job.companyName.charAt(0)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center flex-wrap">
                        <h4 className="mb-1 me-3">{job.jobTitle}</h4>
                        {job.urgent && (
                          <Badge color="danger" className="mb-1">
                            <i className="ri-flashlight-fill me-1"></i> Urgent
                          </Badge>
                        )}
                      </div>
                      <div className="d-flex align-items-center flex-wrap gap-3 mb-3">
                        <p className="text-muted mb-0">
                          <i className="ri-building-2-line me-1"></i> {job.companyName}
                          {job.verified && (
                            <i className="ri-checkbox-circle-fill text-success ms-1"></i>
                          )}
                        </p>
                        <p className="text-muted mb-0">
                          <i className="ri-map-pin-2-line me-1"></i> {job.location}
                        </p>
                        <p className="text-muted mb-0">
                          <i className="ri-time-line me-1"></i> {job.postDate}
                        </p>
                      </div>
                      
                      <div className="hstack gap-2 mb-3">
                        <Badge className="bg-soft-success text-success fs-13">
                          {job.requirement[0]}
                        </Badge>
                        <Badge className="bg-soft-primary text-primary fs-13">
                          {job.workMode}
                        </Badge>
                        <Badge className="bg-soft-info text-info fs-13">
                          {job.category}
                        </Badge>
                        <Badge className="bg-soft-warning text-warning fs-13">
                          {job.experience}
                        </Badge>
                      </div>

                      <div className="d-flex flex-wrap gap-4">
                        <div>
                          <h6 className="text-muted mb-1">Salary</h6>
                          <p className="fw-medium mb-0" style={{ color: colors.success }}>
                            <i className="ri-money-dollar-circle-line me-1"></i> {job.salary}
                          </p>
                        </div>
                        <div>
                          <h6 className="text-muted mb-1">Applications</h6>
                          <p className="fw-medium mb-0">{job.applications} Applied</p>
                        </div>
                        <div>
                          <h6 className="text-muted mb-1">Views</h6>
                          <p className="fw-medium mb-0">{job.views} Views</p>
                        </div>
                        <div>
                          <h6 className="text-muted mb-1">Company Size</h6>
                          <p className="fw-medium mb-0">{job.companySize} Employees</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
                <Col lg={4}>
                  <div className="d-flex gap-2 mt-3 mt-lg-0">
                    <Button 
                      color="primary" 
                      className="w-100"
                      style={{
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                        borderRadius: '8px',
                        fontWeight: '600',
                        padding: '10px'
                      }}
                    >
                      <i className="ri-send-plane-fill me-1"></i> Apply Now
                    </Button>
                    <Button 
                      color="light" 
                      className="w-100"
                      style={{
                        borderColor: colors.border,
                        borderRadius: '8px',
                        fontWeight: '600',
                        padding: '10px'
                      }}
                    >
                      <i className="ri-bookmark-line me-1"></i> Save Job
                    </Button>
                  </div>
                </Col>
              </Row>
            </CardBody>
          </Card>

          <Row>
            <Col lg={8}>
              {/* Job Description */}
              <Card className="mb-4">
                <CardBody>
                  <h5 className="mb-3" style={{ color: colors.dark }}>Job Description</h5>
                  <p className="text-muted mb-4">
                    {job.description} We are looking for a passionate Full Stack Developer to join our growing team. 
                    The ideal candidate will be responsible for designing, developing, and maintaining web applications 
                    from conception to deployment.
                  </p>

                  <div className="mb-4">
                    <h5 className="mb-3" style={{ color: colors.dark }}>Key Responsibilities</h5>
                    <ul className="text-muted vstack gap-2">
                      {job.responsibilities.map((responsibility, index) => (
                        <li key={index}>
                          <i className="ri-checkbox-circle-fill text-success me-2"></i>
                          {responsibility}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mb-4">
                    <h5 className="mb-3" style={{ color: colors.dark }}>Required Skills & Qualifications</h5>
                    <div className="mb-3">
                      <h6 className="mb-2" style={{ color: colors.dark }}>Technical Skills:</h6>
                      <div className="d-flex flex-wrap gap-2">
                        {job.skills.map((skill, index) => (
                          <Badge 
                            key={index}
                            className="bg-soft-primary text-primary"
                            style={{ padding: '6px 12px', borderRadius: '20px' }}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h6 className="mb-2" style={{ color: colors.dark }}>Qualifications:</h6>
                      <ul className="text-muted vstack gap-2">
                        {job.qualifications.map((qualification, index) => (
                          <li key={index}>
                            <i className="ri-arrow-right-s-line text-primary me-2"></i>
                            {qualification}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h5 className="mb-3" style={{ color: colors.dark }}>Education & Experience</h5>
                    <p className="text-muted mb-2">
                      <strong>Education:</strong> {job.education}
                    </p>
                    <p className="text-muted mb-4">
                      <strong>Experience:</strong> {job.experience} of relevant experience
                    </p>
                  </div>
                </CardBody>
              </Card>

              {/* About Company */}
              <Card className="mb-4">
                <CardBody>
                  <h5 className="mb-3" style={{ color: colors.dark }}>About {job.companyName}</h5>
                  <p className="text-muted mb-4">
                    Maaz Informatics is a leading software development company based in Sargodha, Pakistan. 
                    We specialize in creating innovative web and mobile solutions for clients worldwide. 
                    With a team of experienced developers and designers, we deliver high-quality products 
                    that exceed client expectations.
                  </p>
                  <div className="row">
                    <Col md={6}>
                      <div className="mb-3">
                        <h6 className="text-muted mb-1">Company Size</h6>
                        <p className="fw-medium mb-0">{job.companySize} Employees</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="mb-3">
                        <h6 className="text-muted mb-1">Location</h6>
                        <p className="fw-medium mb-0">{job.location}</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="mb-3">
                        <h6 className="text-muted mb-1">Founded</h6>
                        <p className="fw-medium mb-0">2015</p>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="mb-3">
                        <h6 className="text-muted mb-1">Industry</h6>
                        <p className="fw-medium mb-0">Information Technology & Services</p>
                      </div>
                    </Col>
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col lg={4}>
              {/* Job Overview */}
              <Card className="mb-4">
                <CardBody>
                  <h5 className="mb-4" style={{ color: colors.dark }}>Job Overview</h5>
                  
                  <div className="vstack gap-3">
                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: `${colors.primary}10`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <i className="ri-money-dollar-circle-line" style={{ color: colors.primary }}></i>
                      </div>
                      <div>
                        <h6 className="text-muted mb-0">Salary</h6>
                        <p className="fw-medium mb-0" style={{ color: colors.success }}>{job.salary}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: `${colors.primary}10`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <i className="ri-time-line" style={{ color: colors.primary }}></i>
                      </div>
                      <div>
                        <h6 className="text-muted mb-0">Job Type</h6>
                        <p className="fw-medium mb-0">{job.requirement[0]}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: `${colors.primary}10`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <i className="ri-map-pin-2-line" style={{ color: colors.primary }}></i>
                      </div>
                      <div>
                        <h6 className="text-muted mb-0">Location</h6>
                        <p className="fw-medium mb-0">{job.location}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: `${colors.primary}10`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <i className="ri-briefcase-line" style={{ color: colors.primary }}></i>
                      </div>
                      <div>
                        <h6 className="text-muted mb-0">Experience</h6>
                        <p className="fw-medium mb-0">{job.experience}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: `${colors.primary}10`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <i className="ri-graduation-cap-line" style={{ color: colors.primary }}></i>
                      </div>
                      <div>
                        <h6 className="text-muted mb-0">Education</h6>
                        <p className="fw-medium mb-0">Bachelor's Degree</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: `${colors.primary}10`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <i className="ri-calendar-line" style={{ color: colors.primary }}></i>
                      </div>
                      <div>
                        <h6 className="text-muted mb-0">Posted Date</h6>
                        <p className="fw-medium mb-0">{job.postDate}</p>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Job Benefits */}
              <Card className="mb-4">
                <CardBody>
                  <h5 className="mb-4" style={{ color: colors.dark }}>Benefits & Perks</h5>
                  <ul className="text-muted vstack gap-2">
                    {job.benefits.map((benefit, index) => (
                      <li key={index} className="d-flex align-items-center">
                        <i className="ri-check-double-line text-success me-2"></i>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>

              {/* Share Job */}
              <Card>
                <CardBody>
                  <h5 className="mb-4" style={{ color: colors.dark }}>Share This Job</h5>
                  <div className="d-flex gap-2">
                    <Link to="#!" className="btn btn-icon btn-soft-info" style={{ borderRadius: '8px' }}>
                      <i className="ri-facebook-line"></i>
                    </Link>
                    <Link to="#!" className="btn btn-icon btn-soft-success" style={{ borderRadius: '8px' }}>
                      <i className="ri-whatsapp-line"></i>
                    </Link>
                    <Link to="#!" className="btn btn-icon btn-soft-secondary" style={{ borderRadius: '8px' }}>
                      <i className="ri-twitter-line"></i>
                    </Link>
                    <Link to="#!" className="btn btn-icon btn-soft-danger" style={{ borderRadius: '8px' }}>
                      <i className="ri-mail-line"></i>
                    </Link>
                    <Link to="#!" className="btn btn-icon btn-soft-primary" style={{ borderRadius: '8px' }}>
                      <i className="ri-linkedin-line"></i>
                    </Link>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      </div>
    </React.Fragment>
  );
};

export default JobDetailsPage;