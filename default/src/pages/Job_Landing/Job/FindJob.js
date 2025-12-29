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

// Sample job data
const findJob = [
  {
    id: 1,
    title: "Full Stack Developer",
    company: "Maaz Informatics",
    location: "Sargodha",
    salary: "PKR 80,000 - 120,000",
    type: "Full Time",
    posted: "2 days ago",
    skills: ["React", "Node.js", "MongoDB"],
    color: "primary"
  },
  {
    id: 2,
    title: "UI/UX Designer",
    company: "Tech Solutions Ltd",
    location: "Lahore",
    salary: "PKR 60,000 - 90,000",
    type: "Remote",
    posted: "1 day ago",
    skills: ["Figma", "Adobe XD", "Wireframing"],
    color: "success"
  },
  {
    id: 3,
    title: "PHP Laravel Developer",
    company: "Web Experts",
    location: "Sargodha",
    salary: "PKR 70,000 - 100,000",
    type: "Full Time",
    posted: "3 days ago",
    skills: ["Laravel", "MySQL", "REST API"],
    color: "warning"
  },
  {
    id: 4,
    title: "React Native Developer",
    company: "Mobile First",
    location: "Islamabad",
    salary: "PKR 90,000 - 130,000",
    type: "Contract",
    posted: "5 days ago",
    skills: ["React Native", "Firebase", "Redux"],
    color: "info"
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "Cloud Systems",
    location: "Karachi",
    salary: "PKR 120,000 - 180,000",
    type: "Full Time",
    posted: "1 week ago",
    skills: ["AWS", "Docker", "Kubernetes"],
    color: "danger"
  },
  {
    id: 6,
    title: "QA Engineer",
    company: "Software House",
    location: "Sargodha",
    salary: "PKR 50,000 - 80,000",
    type: "Part Time",
    posted: "2 days ago",
    skills: ["Selenium", "Jest", "Manual Testing"],
    color: "secondary"
  }
];

const FindJob = () => {
  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',     // Navy Blue
    accent: '#6FC1F7',      // Light Blue
    dark: '#2D3748',        // Dark Text
    light: '#718096',       // Light Text
    background: '#F7FAFC',  // Background
    white: '#FFFFFF',
  };

  const navigate = useNavigate()

  return (
    <React.Fragment>
      <section className="py-5" id="findJob" style={{ backgroundColor: maazColors.background }}>
        <Container>
          {/* Header Section */}
          <Row className="justify-content-center mb-5">
            <Col lg={8}>
              <div className="text-center">
                <h2 className="fw-bold mb-3" style={{ color: maazColors.dark }}>
                  Find Your Dream{" "}
                  <span style={{ color: maazColors.primary }}>IT Job</span> in Sargodha
                </h2>
                <p className="text-muted mb-4">
                  Browse through the latest IT job opportunities from top companies in Sargodha.
                  Apply with one click and start your tech career today.
                </p>
              </div>
            </Col>
          </Row>

          {/* Jobs Grid */}
          <Row className="g-4">
            {findJob.map((job) => (
              <Col lg={6} key={job.id}>
                <Card className="border-0 shadow-sm h-100" style={{
                  borderRadius: '12px',
                  border: `1px solid #E2E8F0`,
                  transition: 'all 0.3s ease'
                }}>
                  <CardBody className="p-4">
                    <div className="d-flex align-items-start justify-content-between">
                      <div className="flex-grow-1">
                        {/* Job Type Badge */}
                        <Badge 
                          className="mb-3" 
                          style={{
                            backgroundColor: `${maazColors.primary}15`,
                            color: maazColors.primary,
                            fontWeight: '500',
                            padding: '4px 12px',
                            borderRadius: '20px'
                          }}
                        >
                          {job.type}
                        </Badge>
                        
                        {/* Job Title */}
                        <h5 className="mb-2" style={{ color: maazColors.dark }}>
                          {job.title}
                        </h5>
                        
                        {/* Company Info */}
                        <div className="d-flex align-items-center mb-3">
                          <div className="me-3" style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: `${maazColors.primary}10`,
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <span style={{
                              color: maazColors.primary,
                              fontWeight: 'bold',
                              fontSize: '14px'
                            }}>
                              {job.company.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="mb-0 fw-medium" style={{ color: maazColors.dark }}>
                              {job.company}
                            </p>
                            <small className="text-muted">{job.posted}</small>
                          </div>
                        </div>
                        
                        {/* Location & Salary */}
                        <div className="d-flex gap-4 mb-3">
                          <div className="d-flex align-items-center">
                            <i className="ri-map-pin-2-line me-2" style={{ color: maazColors.primary }}></i>
                            <span style={{ color: maazColors.light }}>{job.location}</span>
                          </div>
                          <div className="d-flex align-items-center">
                            <i className="ri-money-dollar-circle-line me-2" style={{ color: maazColors.primary }}></i>
                            <span style={{ color: maazColors.light }}>{job.salary}</span>
                          </div>
                        </div>
                        
                        {/* Skills */}
                        <div className="d-flex flex-wrap gap-2 mb-4">
                          {job.skills.map((skill, index) => (
                            <span 
                              key={index}
                              style={{
                                backgroundColor: '#F1F5F9',
                                color: maazColors.dark,
                                padding: '4px 12px',
                                borderRadius: '20px',
                                fontSize: '13px',
                                fontWeight: '500'
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        
                        {/* Apply Button */}
                        <Button 
                          className="w-100"
                          style={{
                            backgroundColor: maazColors.primary,
                            borderColor: maazColors.primary,
                            borderRadius: '8px',
                            fontWeight: '600',
                            padding: '10px'
                          }}
                        >
                          Apply Now
                        </Button>
                      </div>
                      
                      {/* Bookmark Button */}
                      <button 
                        className="btn btn-link p-0"
                        style={{ color: maazColors.light }}
                      >
                        <i className="ri-bookmark-line fs-18"></i>
                      </button>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            ))}
          </Row>

          {/* View More Button */}
          <Row className="mt-5">
            <Col className="text-center">
              <Button  onClick={()=>navigate("/job-landing/alljobs")}
                className="px-4"
                style={{
                  backgroundColor: 'transparent',
                  border: `2px solid ${maazColors.primary}`,
                  color: maazColors.primary,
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
                <h3 className="fw-bold mb-3" style={{ color: maazColors.dark }}>
                  Trusted by <span style={{ color: maazColors.primary }}>500+</span> IT Companies
                </h3>
                <p className="text-muted mb-4">
                  Maaz Informatics connects you with the best IT companies in Sargodha and beyond.
                  From startups to established enterprises, we have opportunities for every skill level.
                </p>
                <div className="d-flex flex-wrap gap-3 mb-4">
                  {['Web Development', 'Mobile Apps', 'UI/UX Design', 'DevOps', 'QA Testing', 'Data Science'].map((field, index) => (
                    <span 
                      key={index}
                      className="badge"
                      style={{
                        backgroundColor: `${maazColors.accent}15`,
                        color: maazColors.primary,
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontWeight: '500'
                      }}
                    >
                      {field}
                    </span>
                  ))}
                </div>
                <Button 
                  style={{
                    backgroundColor: maazColors.primary,
                    borderColor: maazColors.primary,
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
                  <h5 className="fw-bold mb-4" style={{ color: maazColors.dark }}>
                    Featured Company: Maaz Informatics
                  </h5>
                  <div className="d-flex align-items-center mb-4">
                    <div className="me-3" style={{
                      width: '60px',
                      height: '60px',
                      backgroundColor: `${maazColors.primary}10`,
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <span style={{
                        color: maazColors.primary,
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
                    <h6 className="fw-medium mb-2" style={{ color: maazColors.dark }}>Open Positions:</h6>
                    <div className="d-flex flex-wrap gap-2">
                      <Badge style={{ backgroundColor: `${maazColors.primary}15`, color: maazColors.primary }}>
                        React Developer
                      </Badge>
                      <Badge style={{ backgroundColor: `${maazColors.accent}15`, color: maazColors.primary }}>
                        PHP Laravel
                      </Badge>
                      <Badge style={{ backgroundColor: `${maazColors.primary}15`, color: maazColors.primary }}>
                        UI/UX Designer
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="d-flex gap-3">
                    <Button 
                      className="flex-grow-1"
                      style={{
                        backgroundColor: maazColors.primary,
                        borderColor: maazColors.primary,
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
                        border: `1px solid ${maazColors.primary}`,
                        color: maazColors.primary,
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