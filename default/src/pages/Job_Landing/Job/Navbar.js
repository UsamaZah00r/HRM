import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Scrollspy from "react-scrollspy";
import {
  Collapse,
  Container,
  NavbarToggler,
  NavLink,
} from "reactstrap";

const Navbar = () => {
  const [isOpenMenu, setisOpenMenu] = useState(false);
  const [navClass, setnavClass] = useState("");

  const toggle = () => setisOpenMenu(!isOpenMenu);

  useEffect(() => {
    window.addEventListener("scroll", scrollNavigation, true);
  });

  const scrollNavigation = () => {
    var scrollup = document.documentElement.scrollTop;
    if (scrollup > 50) {
      setnavClass(" is-sticky");
    } else {
      setnavClass("");
    }
  };

  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',     // Navy Blue
    accent: '#6FC1F7',      // Light Blue
    dark: '#2D3748',        // Dark Text
    light: '#718096',       // Light Text
    background: '#F7FAFC',  // Background
    white: '#FFFFFF',
  };

  return (
    <React.Fragment>
      <nav
        className={
          "navbar navbar-expand-lg navbar-landing fixed-top job-navbar" +
          navClass
        }
        id="navbar"
        style={{
          backgroundColor: navClass ? maazColors.white : 'transparent',
          boxShadow: navClass ? '0 4px 20px rgba(15, 76, 151, 0.1)' : 'none',
          borderBottom: navClass ? `1px solid #E2E8F0` : 'none',
        }}
      >
        <Container fluid className="custom-container">
          {/* Maaz Informatics Logo */}
          <Link className="navbar-brand" to="/job-landing">
            <div className="d-flex align-items-center">
              <div className="d-flex align-items-center" style={{
                backgroundColor: maazColors.primary,
                padding: '8px 16px',
                borderRadius: '12px',
              }}>
                <span style={{
                  color: maazColors.white,
                  fontSize: '20px',
                  fontWeight: 'bold',
                  letterSpacing: '0.5px',
                }}>
                  Maaz
                </span>
                <div style={{
                  width: '4px',
                  height: '24px',
                  backgroundColor: maazColors.accent,
                  margin: '0 8px',
                  borderRadius: '2px'
                }}></div>
                <span style={{
                  color: maazColors.accent,
                  fontSize: '20px',
                  fontWeight: 'bold',
                  letterSpacing: '0.5px',
                }}>
                  Informatics
                </span>
              </div>
              <span style={{
                marginLeft: '10px',
                color: maazColors.primary,
                fontWeight: '500',
                fontSize: '12px',
                backgroundColor: '#E2E8F0',
                padding: '2px 8px',
                borderRadius: '4px',
              }}>
                HRM
              </span>
            </div>
          </Link>
          
          <NavbarToggler
            onClick={toggle}
            className="navbar-toggler py-0 fs-20 text-body"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent"
            aria-controls="navbarSupportedContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
            style={{
              borderColor: maazColors.primary,
              color: maazColors.primary,
            }}
          >
            <i className="mdi mdi-menu" style={{ color: maazColors.primary }}></i>
          </NavbarToggler>

          <Collapse className="navbar-collapse" id="navbarSupportedContent" isOpen={isOpenMenu}>
            <Scrollspy
              offset={-18}
              items={[
                "hero",
                "process",
                "categories",
                "findJob",
                "candidates",
                "blog",
              ]}
              currentClassName="active"
              className="navbar-nav mx-auto mt-2 mt-lg-0"
              id="navbar-example"
            >
              <li className="nav-item">
                <NavLink className="fs-16" href="#hero" style={{
                  color: maazColors.dark,
                  fontWeight: '500',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                }}>
                  Home
                </NavLink>
              </li>
             
              <li className="nav-item">
                <NavLink className="fs-16" href="#categories" style={{
                  color: maazColors.dark,
                  fontWeight: '500',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                }}>
                  Categories
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="fs-16" href="#findJob" style={{
                  color: maazColors.dark,
                  fontWeight: '500',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  transition: 'all 0.3s ease',
                }}>
                  Find Jobs
                </NavLink>
              </li>
            
            </Scrollspy>

            <div className="d-flex gap-2">
              <Link 
                to="/auth-signin-basic" 
                className="btn btn-outline-primary"
                style={{
                  borderColor: maazColors.primary,
                  color: maazColors.primary,
                  fontWeight: '600',
                  borderRadius: '8px',
                }}
              >
                <i className="ri-user-3-line align-bottom me-1"></i> Login
              </Link>
              <Link 
                to="/auth-signup-basic" 
                className="btn btn-primary"
                style={{
                  backgroundColor: maazColors.primary,
                  borderColor: maazColors.primary,
                  fontWeight: '600',
                  borderRadius: '8px',
                  backgroundImage: 'linear-gradient(135deg, #0F4C97 0%, #1a5fb4 100%)',
                }}
              >
                <i className="ri-user-add-line align-bottom me-1"></i> Register
              </Link>
            </div>
          </Collapse>
        </Container>

        {/* Add custom styles for active and hover states */}
        <style>{`
          .job-navbar.is-sticky {
            animation: slideDown 0.35s ease-out;
          }
          
          @keyframes slideDown {
            from {
              transform: translateY(-100%);
            }
            to {
              transform: translateY(0);
            }
          }
          
          .navbar-nav .nav-link {
            position: relative;
          }
          
          .navbar-nav .nav-link:hover {
            background-color: rgba(15, 76, 151, 0.05);
            color: #0F4C97 !important;
          }
          
          .navbar-nav .nav-link.active {
            background-color: rgba(15, 76, 151, 0.1) !important;
            color: #0F4C97 !important;
            font-weight: 600 !important;
          }
          
          .navbar-nav .nav-link.active::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 16px;
            right: 16px;
            height: 2px;
            background-color: #0F4C97;
            border-radius: 1px;
          }
          
          .navbar-brand:hover {
            transform: scale(1.02);
            transition: transform 0.3s ease;
          }
          
          .btn-primary:hover {
            background-color: #0D3E7A !important;
            border-color: #0D3E7A !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(15, 76, 151, 0.3);
          }
          
          .btn-outline-primary:hover {
            background-color: rgba(15, 76, 151, 0.05) !important;
            color: #0F4C97 !important;
            transform: translateY(-1px);
          }
        `}</style>
      </nav>
    </React.Fragment>
  );
};

export default Navbar;