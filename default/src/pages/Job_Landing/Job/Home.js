import React from "react";
import { Link } from "react-router-dom";
import {
  Card,
  Col,
  Container,
  Form,
  Input,
  Row,
  UncontrolledTooltip,
} from "reactstrap";

import Avatar3 from "../../../assets/images/users/avatar-3.jpg";
import Avatar9 from "../../../assets/images/users/avatar-9.jpg";
import Avatar10 from "../../../assets/images/users/avatar-10.jpg";
import JobProfile2 from "../../../assets/images/job-profile2.png";

const Home = () => {
  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',     // Navy Blue
    accent: '#6FC1F7',      // Light Blue
    dark: '#2D3748',        // Dark Text
    light: '#718096',       // Light Text
    background: '#F7FAFC',  // Background
    white: '#FFFFFF',
    success: '#38A169',
    warning: '#DD6B20',
    error: '#E53E3E'
  };

  return (
    <React.Fragment>
      <section 
        className="section job-hero-section pb-0" 
        id="hero"
        style={{
          backgroundColor: maazColors.background,
          paddingTop: '100px',
          paddingBottom: '80px',
        }}
      >
        <Container>
          <Row className="justify-content-between align-items-center">
            <Col lg={6}>
              <div>
                <h1 className="display-6 fw-bold text-capitalize mb-4 lh-base" style={{
                  color: maazColors.dark,
                  lineHeight: '1.3',
                }}>
                  Find Your Dream Tech Job in{" "}
                  <span style={{ 
                    color: maazColors.primary,
                    position: 'relative',
                    display: 'inline-block'
                  }}>
                    Sargodha
                    <span style={{
                      position: 'absolute',
                      bottom: '5px',
                      left: 0,
                      width: '100%',
                      height: '8px',
                      backgroundColor: maazColors.accent,
                      opacity: '0.3',
                      borderRadius: '4px'
                    }}></span>
                  </span>
                </h1>
                <p className="lead mb-4" style={{
                  color: maazColors.light,
                  fontSize: '1.1rem',
                  lineHeight: '1.6',
                  maxWidth: '90%'
                }}>
                  Maaz Informatics connects talented professionals with top IT companies in Sargodha. 
                  Find your perfect role, build your career, and grow with the local tech community.
                </p>
                
                <Form action="#" className="job-panel-filter">
                  <Row className="g-md-0 g-2">
                    <Col className="col-md-4">
                      <div>
                        <Input
                          type="search"
                          id="job-title"
                          className="form-control filter-input-box"
                          placeholder="Job title, skills, company..."
                          style={{
                            borderRadius: '8px',
                            border: `1px solid #E2E8F0`,
                            padding: '12px 16px',
                            height: '52px'
                          }}
                        />
                      </div>
                    </Col>
                    <Col className="col-md-4">
                      <div>
                        <select 
                          className="form-control" 
                          data-choices
                          style={{
                            borderRadius: '8px',
                            border: `1px solid #E2E8F0`,
                            padding: '12px 16px',
                            height: '52px',
                            color: maazColors.dark
                          }}
                        >
                          <option value="">Select job type</option>
                          <option value="Full Time">Full Time</option>
                          <option value="Part Time">Part Time</option>
                          <option value="Contract">Contract</option>
                          <option value="Internship">Internship</option>
                          <option value="Remote">Remote</option>
                        </select>
                      </div>
                    </Col>
                    <Col className="col-md-4">
                      <div className="h-100">
                        <button
                          className="btn btn-primary submit-btn w-100 h-100"
                          type="submit"
                          style={{
                            backgroundColor: maazColors.primary,
                            borderColor: maazColors.primary,
                            borderRadius: '8px',
                            height: '52px',
                            fontWeight: '600',
                            backgroundImage: 'linear-gradient(135deg, #0F4C97 0%, #1a5fb4 100%)',
                            border: 'none',
                            fontSize: '1rem',
                          }}
                        >
                          <i className="ri-search-2-line align-bottom me-2"></i>
                          Search Jobs
                        </button>
                      </div>
                    </Col>
                  </Row>
                </Form>

                <div className="mt-4">
                  <p className="mb-2" style={{
                    color: maazColors.dark,
                    fontWeight: '600'
                  }}>
                    <i className="ri-fire-fill align-middle me-1" style={{ color: maazColors.warning }}></i>
                    Popular Searches:
                  </p>
                  <ul className="treding-keywords list-inline mb-0 mt-2">
                    {['Web Developer', 'PHP Laravel', 'React JS', 'MERN Stack', 'UI/UX Designer', 'Software Engineer'].map((keyword, index) => (
                      <li key={index} className="list-inline-item mb-2">
                        <Link 
                          to="#" 
                          className="badge bg-light text-dark me-2"
                          style={{
                            backgroundColor: '#E2E8F0',
                            color: maazColors.primary,
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontWeight: '500',
                            textDecoration: 'none',
                            transition: 'all 0.3s ease',
                            border: '1px solid transparent'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = maazColors.accent;
                            e.target.style.color = maazColors.primary;
                            e.target.style.borderColor = maazColors.accent;
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#E2E8F0';
                            e.target.style.color = maazColors.primary;
                            e.target.style.borderColor = 'transparent';
                          }}
                        >
                          {keyword}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5">
                  <Row>
                    <Col sm={4}>
                      <div className="text-center">
                        <h3 className="fw-bold mb-1" style={{ color: maazColors.primary }}>500+</h3>
                        <p className="mb-0" style={{ color: maazColors.light }}>Active Jobs</p>
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="text-center">
                        <h3 className="fw-bold mb-1" style={{ color: maazColors.primary }}>200+</h3>
                        <p className="mb-0" style={{ color: maazColors.light }}>Companies</p>
                      </div>
                    </Col>
                    <Col sm={4}>
                      <div className="text-center">
                        <h3 className="fw-bold mb-1" style={{ color: maazColors.primary }}>5K+</h3>
                        <p className="mb-0" style={{ color: maazColors.light }}>Candidates</p>
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>
            </Col>
            
            <Col lg={5}>
              <div className="position-relative home-img text-center mt-5 mt-lg-0">
                {/* Job Inquiry Card */}
                <Card className="p-3 rounded shadow-lg inquiry-box" style={{
                  backgroundColor: maazColors.white,
                  border: 'none',
                  position: 'absolute',
                  top: '20%',
                  right: '0',
                  zIndex: '2',
                  maxWidth: '280px',
                  boxShadow: '0 10px 25px rgba(15, 76, 151, 0.15) !important'
                }}>
                  <div className="d-flex align-items-center">
                    <div className="avatar-sm flex-shrink-0 me-3">
                      <div className="avatar-title rounded fs-18" style={{
                        backgroundColor: `${maazColors.accent}20`,
                        color: maazColors.primary,
                        width: '44px',
                        height: '44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <i className="ri-mail-send-line"></i>
                      </div>
                    </div>
                    <div>
                      <h6 className="mb-1" style={{ color: maazColors.dark, fontWeight: '600' }}>
                        Job Alert from Maaz
                      </h6>
                      <p className="mb-0 fs-12" style={{ color: maazColors.light }}>
                        5 new jobs match your profile
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Applications Card */}
                <Card className="p-4 rounded shadow-lg application-box" style={{
                  backgroundColor: maazColors.white,
                  border: 'none',
                  position: 'absolute',
                  bottom: '30%',
                  left: '0',
                  zIndex: '2',
                  maxWidth: '280px',
                  boxShadow: '0 10px 25px rgba(15, 76, 151, 0.15) !important'
                }}>
                  <h6 className="mb-3" style={{ color: maazColors.dark, fontWeight: '600' }}>
                    Recent Applicants
                  </h6>
                  <div className="avatar-group">
                    {[Avatar3, Avatar10, Avatar9].map((avatar, index) => (
                      <Link to="#!" className="avatar-group-item me-1" key={index} id={`avatar-${index}`}>
                        <UncontrolledTooltip placement="top" target={`avatar-${index}`}>
                          Candidate {index + 1}
                        </UncontrolledTooltip>
                        <div className="avatar-xs">
                          <img
                            src={avatar}
                            alt=""
                            className="rounded-circle img-fluid"
                            style={{
                              border: `2px solid ${maazColors.white}`,
                              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}
                          />
                        </div>
                      </Link>
                    ))}
                    <Link 
                      to="#!" 
                      className="avatar-group-item" 
                      id="more-applicants"
                      style={{
                        backgroundColor: maazColors.accent,
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: maazColors.primary,
                        fontWeight: '600',
                        fontSize: '12px',
                        textDecoration: 'none'
                      }}
                    >
                      <UncontrolledTooltip placement="top" target="more-applicants">
                        50+ more applicants
                      </UncontrolledTooltip>
                      +50
                    </Link>
                  </div>
                  <div className="mt-3">
                    <Link 
                      to="#" 
                      className="btn btn-link p-0" 
                      style={{ 
                        color: maazColors.primary,
                        fontWeight: '500',
                        fontSize: '14px',
                        textDecoration: 'none'
                      }}
                    >
                      View all applicants →
                    </Link>
                  </div>
                </Card>

                {/* Main Image */}
                <div style={{
                  position: 'relative',
                  zIndex: '1'
                }}>
                  <img 
                    src={JobProfile2} 
                    alt="Job Search" 
                    className="img-fluid"
                    style={{
                      borderRadius: '20px',
                      boxShadow: '0 20px 40px rgba(15, 76, 151, 0.2)',
                      maxWidth: '100%',
                      height: 'auto'
                    }}
                  />
                </div>

                {/* Decorative Circles */}
                <div className="circle-effect">
                  <div style={{
                    position: 'absolute',
                    top: '10%',
                    left: '10%',
                    width: '100px',
                    height: '100px',
                    backgroundColor: `${maazColors.accent}15`,
                    borderRadius: '50%',
                    zIndex: '0'
                  }}></div>
                  <div style={{
                    position: 'absolute',
                    bottom: '20%',
                    right: '15%',
                    width: '60px',
                    height: '60px',
                    backgroundColor: `${maazColors.primary}10`,
                    borderRadius: '50%',
                    zIndex: '0'
                  }}></div>
                  <div style={{
                    position: 'absolute',
                    top: '40%',
                    right: '5%',
                    width: '40px',
                    height: '40px',
                    backgroundColor: `${maazColors.accent}20`,
                    borderRadius: '50%',
                    zIndex: '0'
                  }}></div>
                  <div style={{
                    position: 'absolute',
                    bottom: '10%',
                    left: '5%',
                    width: '80px',
                    height: '80px',
                    backgroundColor: `${maazColors.primary}15`,
                    borderRadius: '50%',
                    zIndex: '0'
                  }}></div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <style>{`
        .job-hero-section {
          position: relative;
          overflow: hidden;
        }
        
        .job-hero-section::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -20%;
          width: 600px;
          height: 600px;
          background: linear-gradient(135deg, ${maazColors.accent}20 0%, transparent 70%);
          border-radius: 50%;
          z-index: 0;
        }
        
        .job-hero-section::after {
          content: '';
          position: absolute;
          bottom: -30%;
          left: -10%;
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, ${maazColors.primary}10 0%, transparent 70%);
          border-radius: 50%;
          z-index: 0;
        }
        
        .filter-input-box:focus {
          border-color: ${maazColors.accent} !important;
          box-shadow: 0 0 0 0.2rem ${maazColors.accent}40 !important;
        }
        
        .inquiry-box:hover {
          transform: translateY(-5px);
          transition: transform 0.3s ease;
        }
        
        .application-box:hover {
          transform: translateY(-5px);
          transition: transform 0.3s ease;
        }
        
        @media (max-width: 991px) {
          .inquiry-box,
          .application-box {
            position: relative !important;
            margin-bottom: 20px;
            max-width: 100% !important;
          }
        }
      `}</style>
    </React.Fragment>
  );
};

export default Home;