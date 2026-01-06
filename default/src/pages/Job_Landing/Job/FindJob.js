import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Badge,
  Button
} from "reactstrap";

// Sample job data - only first 4 jobs
const findJob = [
  {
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
    companySize: "50-100",
    workMode: "On-site",
    urgent: true,
    verified: true,
    applications: 24,
    views: 156
  },
  {
    id: 2,
    jobTitle: "UI/UX Designer",
    companyName: "Tech Solutions Ltd",
    location: "Lahore",
    postDate: "1 day ago",
    description: "Creative designer for web and mobile applications.",
    requirement: ["Full Time", "2-4 years"],
    salary: "PKR 60,000 - 90,000",
    category: "Design",
    experience: "2-4 years",
    companySize: "50-100",
    workMode: "Remote",
    urgent: false,
    verified: true,
    applications: 21,
    views: 167
  },
  {
    id: 3,
    jobTitle: "PHP Laravel Developer",
    companyName: "Web Experts",
    location: "Sargodha",
    postDate: "3 days ago",
    description: "Laravel developer with MySQL experience needed.",
    requirement: ["Full Time", "2-4 years"],
    salary: "PKR 70,000 - 100,000",
    category: "Web Development",
    experience: "2-4 years",
    companySize: "20-50",
    workMode: "Hybrid",
    urgent: false,
    verified: true,
    applications: 18,
    views: 134
  },
  {
    id: 4,
    jobTitle: "React Native Developer",
    companyName: "Mobile Tech",
    location: "Lahore",
    postDate: "1 day ago",
    description: "Cross-platform mobile app developer.",
    requirement: ["Full Time", "2-4 years"],
    salary: "PKR 90,000 - 150,000",
    category: "Mobile Development",
    experience: "2-4 years",
    companySize: "100-200",
    workMode: "Remote",
    urgent: true,
    verified: true,
    applications: 32,
    views: 245
  }
];

const FindJob = () => {
  // Color Scheme matching AllJobsPage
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

  const navigate = useNavigate();

  return (
    <React.Fragment>
      <section className="py-5" id="findJob" style={{ backgroundColor: colors.background }}>
        <Container>
          {/* Header Section */}
          <Row className="justify-content-center mb-5">
            <Col lg={8}>
              <div className="text-center">
                <h2 className="fw-bold mb-3" style={{ color: colors.dark }}>
                  Find Your Dream{" "}
                  <span style={{ color: colors.primary }}>IT Job</span> in Sargodha
                </h2>
                <p className="text-muted mb-4">
                  Browse through the latest IT job opportunities from top companies in Sargodha.
                  Apply with one click and start your tech career today.
                </p>
              </div>
            </Col>
          </Row>

          {/* Jobs Grid - Only 4 cards */}
          <Row id="job-list">
            {findJob.map((item, key) => (
              <Col lg={6} key={key} className="mb-4">
                <Card className="job-card border-0 shadow-sm">
                  <CardBody className="p-4">
                    <div className="d-flex align-items-start">
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-start mb-3">
                          <div className="avatar-sm me-3">
                            <div className="avatar-title bg-light rounded">
                              <div style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: `${colors.primary}10`,
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                <span style={{
                                  color: colors.primary,
                                  fontWeight: 'bold',
                                  fontSize: '16px'
                                }}>
                                  {item.companyName.charAt(0)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center">
                              <Link to="#!">
                                <h5 className="mb-1 fs-16">{item.jobTitle}</h5>
                              </Link>
                              {item.urgent && (
                                <Badge color="danger" className="ms-2">
                                  <i className="ri-flashlight-fill me-1"></i> Urgent
                                </Badge>
                              )}
                            </div>
                            <p className="text-muted mb-1">
                              {item.companyName}
                              {item.verified && (
                                <i className="ri-checkbox-circle-fill text-success ms-1"></i>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-3 mb-3">
                          <div className="text-muted">
                            <i className="ri-map-pin-2-line align-bottom me-1"></i> {item.location}
                          </div>
                          <div className="text-muted">
                            <i className="ri-time-line align-bottom me-1"></i> {item.postDate}
                          </div>
                          <div className="text-muted">
                            <i className="ri-money-dollar-circle-line align-bottom me-1"></i> {item.salary}
                          </div>
                          <div className="text-muted">
                            <i className="ri-briefcase-line align-bottom me-1"></i> {item.experience}
                          </div>
                        </div>

                        <p className="text-muted mb-3">{item.description}</p>

                        <div className="hstack gap-2 mb-3">
                          <Badge className="bg-soft-success text-success fs-12">
                            {item.requirement[0]}
                          </Badge>
                          <Badge className="bg-soft-primary text-primary fs-12">
                            {item.workMode}
                          </Badge>
                          <Badge className="bg-soft-info text-info fs-12">
                            {item.category}
                          </Badge>
                        </div>

                        <div className="mt-4 hstack gap-2">
                          <Link to="#!" className="btn btn-primary w-100">
                            Apply Job
                          </Link>
                          <Link to={`/job-landing/alljobs/job-details/${item.id}`} className="btn btn-soft-success w-100">
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            ))}
          </Row>

          {/* View More Button */}
          <Row className="mt-5">
            <Col className="text-center">
              <Button  
                onClick={() => navigate("/job-landing/alljobs")}
                className="px-4"
                style={{
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                  borderRadius: '8px',
                  fontWeight: '600',
                  padding: '10px 30px'
                }}
              >
                View All Jobs <i className="ri-arrow-right-line ms-1"></i>
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Featured Companies Section */}
      <section className="py-5">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="mb-5 mb-lg-0">
              <div>
                <h3 className="fw-bold mb-3" style={{ color: colors.dark }}>
                  Trusted by <span style={{ color: colors.primary }}>500+</span> IT Companies
                </h3>
                <p className="text-muted mb-4">
                  Maaz Informatics connects you with the best IT companies in Sargodha and beyond.
                  From startups to established enterprises, we have opportunities for every skill level.
                </p>
                <div className="d-flex flex-wrap gap-3 mb-4">
                  {['Web Development', 'Mobile Apps', 'UI/UX Design', 'DevOps', 'QA Testing', 'Data Science'].map((field, index) => (
                    <Badge 
                      key={index}
                      className="bg-soft-primary text-primary"
                      style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontWeight: '500'
                      }}
                    >
                      {field}
                    </Badge>
                  ))}
                </div>
                <Button 
                  style={{
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '10px 30px'
                  }}
                >
                  Browse Companies <i className="ri-arrow-right-line ms-1"></i>
                </Button>
              </div>
            </Col>
            
            <Col lg={6}>
              <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                <CardBody className="p-4">
                  <h5 className="fw-bold mb-4" style={{ color: colors.dark }}>
                    Featured Company: Maaz Informatics
                  </h5>
                  <div className="d-flex align-items-center mb-4">
                    <div className="me-3" style={{
                      width: '60px',
                      height: '60px',
                      backgroundColor: `${colors.primary}10`,
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <span style={{
                        color: colors.primary,
                        fontWeight: 'bold',
                        fontSize: '20px'
                      }}>
                        MI
                      </span>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Maaz Informatics</h6>
                      <p className="text-muted mb-0">Sargodha, Pakistan</p>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h6 className="fw-medium mb-2" style={{ color: colors.dark }}>Open Positions:</h6>
                    <div className="d-flex flex-wrap gap-2">
                      <Badge className="bg-soft-primary text-primary">
                        React Developer
                      </Badge>
                      <Badge className="bg-soft-primary text-primary">
                        PHP Laravel
                      </Badge>
                      <Badge className="bg-soft-primary text-primary">
                        UI/UX Designer
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="d-flex gap-3">
                    <Button 
                      className="flex-grow-1"
                      style={{
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                        borderRadius: '8px',
                        fontWeight: '600'
                      }}
                    >
                      View Jobs
                    </Button>
                    <Button 
                      className="flex-grow-1"
                      style={{
                        backgroundColor: 'transparent',
                        border: `1px solid ${colors.primary}`,
                        color: colors.primary,
                        borderRadius: '8px',
                        fontWeight: '600'
                      }}
                    >
                      Follow
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>
    </React.Fragment>
  );
};

export default FindJob;