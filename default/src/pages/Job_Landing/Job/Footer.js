import React from "react";
import { Link } from "react-router-dom";
import { Col, Container, Row } from "reactstrap";

const Footer = () => {
  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',     // Navy Blue
    accent: '#6FC1F7',      // Light Blue
    dark: '#2D3748',        // Dark Text
    light: '#718096',       // Light Text
    background: '#F7FAFC',  // Background
    white: '#FFFFFF',
    footerBg: '#0F1A2E'     // Dark Blue for Footer
  };

  return (
    <React.Fragment>
      <footer 
        className="py-5 position-relative"
        style={{
          backgroundColor: maazColors.footerBg,
          backgroundImage: 'linear-gradient(135deg, #0F1A2E 0%, #0F4C97 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Background Pattern */}
        <div style={{
          position: 'absolute',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(111, 193, 247, 0.1) 0%, transparent 50%)',
          zIndex: '0'
        }}></div>
        
        <div style={{
          position: 'absolute',
          top: '0',
          right: '0',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(111, 193, 247, 0.05) 0%, transparent 70%)',
          borderRadius: '50%',
          transform: 'translate(30%, -30%)'
        }}></div>

        <Container style={{ position: 'relative', zIndex: '1' }}>
          <Row className="align-items-start">
            {/* Brand Section */}
            <Col lg={4} className="mt-4">
              <div>
                <div className="d-flex align-items-center mb-3">
                  <div className="d-flex align-items-center" style={{
                    backgroundColor: maazColors.accent,
                    padding: '8px 16px',
                    borderRadius: '12px',
                  }}>
                    <span style={{
                      color: maazColors.primary,
                      fontSize: '24px',
                      fontWeight: 'bold',
                      letterSpacing: '0.5px',
                    }}>
                      Maaz
                    </span>
                    <div style={{
                      width: '4px',
                      height: '28px',
                      backgroundColor: maazColors.white,
                      margin: '0 8px',
                      borderRadius: '2px'
                    }}></div>
                    <span style={{
                      color: maazColors.white,
                      fontSize: '24px',
                      fontWeight: 'bold',
                      letterSpacing: '0.5px',
                    }}>
                      Informatics
                    </span>
                  </div>
                  <span style={{
                    marginLeft: '10px',
                    color: maazColors.accent,
                    fontWeight: '500',
                    fontSize: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                  }}>
                    HRM
                  </span>
                </div>
                
                <div className="mt-4">
                  <p style={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    marginBottom: '10px',
                    fontSize: '15px'
                  }}>
                    Connecting IT professionals with top companies in Sargodha.
                  </p>
                  <p style={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '14px',
                    lineHeight: '1.6'
                  }}>
                    Maaz Informatics HRM is dedicated to bridging the gap between 
                    talented tech professionals and innovative companies in the Sargodha region.
                  </p>
                  
                  {/* Contact Info */}
                  <div className="mt-4">
                    <div className="d-flex align-items-center mb-2">
                      <i className="ri-map-pin-line me-2" style={{ 
                        color: maazColors.accent,
                        fontSize: '16px'
                      }}></i>
                      <span style={{
                        color: 'rgba(255, 255, 255, 0.8)',
                        fontSize: '14px'
                      }}>
                        Sargodha, Pakistan
                      </span>
                    </div>
                    <div className="d-flex align-items-center mb-2">
                      <i className="ri-phone-line me-2" style={{ 
                        color: maazColors.accent,
                        fontSize: '16px'
                      }}></i>
                      <span style={{
                        color: 'rgba(255, 255, 255, 0.8)',
                        fontSize: '14px'
                      }}>
                        +92 300 1234567
                      </span>
                    </div>
                    <div className="d-flex align-items-center">
                      <i className="ri-mail-line me-2" style={{ 
                        color: maazColors.accent,
                        fontSize: '16px'
                      }}></i>
                      <span style={{
                        color: 'rgba(255, 255, 255, 0.8)',
                        fontSize: '14px'
                      }}>
                        info@maazinformatics.com
                      </span>
                    </div>
                  </div>

                  {/* Social Links */}
                  <ul className="list-inline mb-0 mt-4 footer-social-link">
                    {[
                      { icon: 'ri-facebook-fill', color: '#1877F2' },
                      { icon: 'ri-twitter-fill', color: '#1DA1F2' },
                      { icon: 'ri-linkedin-fill', color: '#0A66C2' },
                      { icon: 'ri-instagram-line', color: '#E4405F' },
                      { icon: 'ri-whatsapp-line', color: '#25D366' }
                    ].map((social, index) => (
                      <li className="list-inline-item" key={index}>
                        <Link 
                          to="#!" 
                          className="avatar-xs d-block"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '36px',
                            height: '36px',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = social.color;
                            e.currentTarget.style.transform = 'translateY(-3px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <i className={social.icon} style={{
                            color: maazColors.white,
                            fontSize: '16px'
                          }}></i>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Col>

            {/* Links Section */}
            <Col lg={8} className="ms-lg-auto">
              <Row>
                {/* Quick Links */}
                <Col sm={4} className="mt-4">
                  <h5 className="mb-3" style={{
                    color: maazColors.white,
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    Quick Links
                  </h5>
                  <div className="mt-3">
                    <ul className="list-unstyled footer-list">
                      {['Home', 'Find Jobs', 'Companies', 'Candidates', 'Blog'].map((item) => (
                        <li className="mb-2" key={item}>
                          <Link 
                            to={`/${item.toLowerCase().replace(' ', '-')}`}
                            style={{
                              color: 'rgba(255, 255, 255, 0.7)',
                              textDecoration: 'none',
                              fontSize: '15px',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = maazColors.accent;
                              e.currentTarget.style.paddingLeft = '5px';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                              e.currentTarget.style.paddingLeft = '0';
                            }}
                          >
                            <i className="ri-arrow-right-s-line me-2" style={{ fontSize: '12px' }}></i>
                            {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Col>

                {/* For Job Seekers */}
                <Col sm={4} className="mt-4">
                  <h5 className="mb-3" style={{
                    color: maazColors.white,
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    For Job Seekers
                  </h5>
                  <div className="mt-3">
                    <ul className="list-unstyled footer-list">
                      {[
                        'Create Profile',
                        'Browse Jobs',
                        'Application Tips',
                        'Career Resources',
                        'Salary Guide'
                      ].map((item) => (
                        <li className="mb-2" key={item}>
                          <Link 
                            to="#"
                            style={{
                              color: 'rgba(255, 255, 255, 0.7)',
                              textDecoration: 'none',
                              fontSize: '15px',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = maazColors.accent;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                            }}
                          >
                            {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Col>

                {/* For Employers */}
                <Col sm={4} className="mt-4">
                  <h5 className="mb-3" style={{
                    color: maazColors.white,
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    For Employers
                  </h5>
                  <div className="mt-3">
                    <ul className="list-unstyled footer-list">
                      {[
                        'Post a Job',
                        'Browse Candidates',
                        'Pricing Plans',
                        'Employer Resources',
                        'Contact Sales'
                      ].map((item) => (
                        <li className="mb-2" key={item}>
                          <Link 
                            to="#"
                            style={{
                              color: 'rgba(255, 255, 255, 0.7)',
                              textDecoration: 'none',
                              fontSize: '15px',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = maazColors.accent;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                            }}
                          >
                            {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Col>
              </Row>

              {/* Newsletter Subscription */}
              <Row className="mt-5">
                <Col lg={12}>
                  <div style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <Row className="align-items-center">
                      <Col md={6}>
                        <h6 style={{
                          color: maazColors.white,
                          marginBottom: '8px',
                          fontWeight: '600'
                        }}>
                          Stay Updated
                        </h6>
                        <p style={{
                          color: 'rgba(255, 255, 255, 0.7)',
                          fontSize: '14px',
                          marginBottom: 0
                        }}>
                          Subscribe to our newsletter for latest job alerts.
                        </p>
                      </Col>
                      <Col md={6}>
                        <div className="d-flex mt-3 mt-md-0">
                          <input 
                            type="email"
                            className="form-control"
                            placeholder="Your email address"
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              color: maazColors.white,
                              borderRadius: '8px 0 0 8px',
                              borderRight: 'none'
                            }}
                          />
                          <button
                            className="btn"
                            style={{
                              backgroundColor: maazColors.accent,
                              color: maazColors.primary,
                              fontWeight: '600',
                              borderRadius: '0 8px 8px 0',
                              border: 'none',
                              padding: '0 20px'
                            }}
                          >
                            Subscribe
                          </button>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>

          {/* Bottom Bar */}
          <Row className="text-center text-sm-start align-items-center mt-5 pt-4 border-top" style={{
            borderColor: 'rgba(255, 255, 255, 0.1) !important'
          }}>
            <Col sm={6}>
              <div>
                <p className="mb-0" style={{
                  color: 'rgba(255, 255, 255, 0.6)',
                  fontSize: '14px'
                }}>
                  © {new Date().getFullYear()} Maaz Informatics Job Portal. 
                  <span style={{ color: maazColors.accent, marginLeft: '5px' }}>
                    Sargodha, Pakistan
                  </span>
                </p>
              </div>
            </Col>
            <Col sm={6}>
              <div className="text-sm-end mt-3 mt-sm-0">
                <ul className="list-inline mb-0" style={{ fontSize: '14px' }}>
                  {['Privacy Policy', 'Terms & Conditions', 'Security', 'Sitemap'].map((item, index) => (
                    <li className="list-inline-item me-3" key={index}>
                      <Link 
                        to="#"
                        style={{
                          color: 'rgba(255, 255, 255, 0.6)',
                          textDecoration: 'none',
                          fontSize: '13px',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = maazColors.accent;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
                        }}
                      >
                        {item}
                      </Link>
                      {index < 3 && (
                        <span style={{
                          color: 'rgba(255, 255, 255, 0.3)',
                          marginLeft: '12px'
                        }}>|</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Col>
          </Row>
        </Container>
      </footer>

      <style>{`
        .footer-list li a:hover {
          color: #6FC1F7 !important;
        }
        
        .form-control:focus {
          background-color: rgba(255, 255, 255, 0.15) !important;
          border-color: #6FC1F7 !important;
          color: white !important;
          box-shadow: 0 0 0 0.2rem rgba(111, 193, 247, 0.25) !important;
        }
        
        .form-control::placeholder {
          color: rgba(255, 255, 255, 0.5) !important;
        }
        
        @media (max-width: 768px) {
          .ms-lg-auto {
            margin-left: 0 !important;
            margin-top: 2rem !important;
          }
          
          .text-sm-end {
            text-align: center !important;
          }
        }
      `}</style>
    </React.Fragment>
  );
};

export default Footer;