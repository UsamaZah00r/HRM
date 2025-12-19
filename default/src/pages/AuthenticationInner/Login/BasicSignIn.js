import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, Col, Container, Input, Label, Row, Button } from 'reactstrap';
import ParticlesAuth from "../ParticlesAuth";

const BasicSignIn = () => {
    document.title = "Sign In | Maaz Informatics Job Portal";
    
    const [passwordShow, setPasswordShow] = useState(false);
    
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
            <ParticlesAuth>
                <div className="auth-page-content">
                    <Container>
                        <Row>
                            <Col lg={12}>
                                <div className="text-center mt-sm-5 mb-4">
                                    <div className="d-flex align-items-center justify-content-center mb-3">
                                        <div className="d-flex align-items-center" style={{
                                            backgroundColor: maazColors.primary,
                                            padding: '8px 16px',
                                            borderRadius: '12px',
                                        }}>
                                            <span style={{
                                                color: maazColors.white,
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                letterSpacing: '0.5px',
                                            }}>
                                                Maaz
                                            </span>
                                            <div style={{
                                                width: '4px',
                                                height: '28px',
                                                backgroundColor: maazColors.accent,
                                                margin: '0 8px',
                                                borderRadius: '2px'
                                            }}></div>
                                            <span style={{
                                                color: maazColors.accent,
                                                fontSize: '24px',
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
                                    <p className="mt-3 fs-15 fw-medium" style={{ color: maazColors.dark }}>
                        Welcome to Sargodha's Premier IT Job Platform
                      </p>
                                </div>
                            </Col>
                        </Row>

                        <Row className="justify-content-center">
                            <Col md={8} lg={6} xl={5}>
                                <Card className="mt-4 border-0" style={{
                                    borderRadius: '16px',
                                    boxShadow: '0 10px 30px rgba(15, 76, 151, 0.1)',
                                    backgroundColor: maazColors.white
                                }}>
                                    <CardBody className="p-4">
                                        <div className="text-center mt-2">
                                            <h5 className="fw-bold" style={{ color: maazColors.primary, fontSize: '1.5rem' }}>
                                                Welcome Back!
                                            </h5>
                                            <p className="mb-4" style={{ color: maazColors.light }}>
                                                Sign in to access your dashboard
                                            </p>
                                        </div>
                                        <div className="p-2 mt-4">
                                            <form action="#">
                                                <div className="mb-4">
                                                    <Label htmlFor="email" className="form-label fw-medium" style={{ color: maazColors.dark }}>
                                                        Email Address
                                                    </Label>
                                                    <div className="position-relative">
                                                        <Input 
                                                            type="email" 
                                                            className="form-control" 
                                                            id="email" 
                                                            placeholder="Enter your email"
                                                            style={{
                                                                borderRadius: '8px',
                                                                border: `1px solid #E2E8F0`,
                                                                padding: '12px 16px',
                                                                fontSize: '15px'
                                                            }}
                                                        />
                                                        <i className="ri-mail-line position-absolute end-0 top-50 translate-middle-y me-3" style={{ color: maazColors.light }}></i>
                                                    </div>
                                                </div>

                                                <div className="mb-4">
                                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                                        <Label className="form-label fw-medium" htmlFor="password-input" style={{ color: maazColors.dark }}>
                                                            Password
                                                        </Label>
                                                        <Link 
                                                            to="/forgot-password" 
                                                            className="text-decoration-none fw-medium" 
                                                            style={{ 
                                                                color: maazColors.primary,
                                                                fontSize: '13px'
                                                            }}
                                                        >
                                                            Forgot password?
                                                        </Link>
                                                    </div>
                                                    <div className="position-relative auth-pass-inputgroup mb-3">
                                                        <Input 
                                                            type={passwordShow ? "text" : "password"} 
                                                            className="form-control pe-5" 
                                                            placeholder="Enter your password" 
                                                            id="password-input"
                                                            style={{
                                                                borderRadius: '8px',
                                                                border: `1px solid #E2E8F0`,
                                                                padding: '12px 16px',
                                                                fontSize: '15px'
                                                            }}
                                                        />
                                                        <button 
                                                            className="btn btn-link position-absolute end-0 top-0 text-decoration-none" 
                                                            type="button" 
                                                            id="password-addon" 
                                                            onClick={() => setPasswordShow(!passwordShow)}
                                                            style={{ 
                                                                color: maazColors.light,
                                                                padding: '12px 16px'
                                                            }}
                                                        >
                                                            {passwordShow ? (
                                                                <i className="ri-eye-off-fill align-middle"></i>
                                                            ) : (
                                                                <i className="ri-eye-fill align-middle"></i>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="form-check mb-4">
                                                    <Input 
                                                        className="form-check-input" 
                                                        type="checkbox" 
                                                        id="auth-remember-check" 
                                                        style={{
                                                            borderColor: maazColors.primary,
                                                            cursor: 'pointer'
                                                        }}
                                                    />
                                                    <Label 
                                                        className="form-check-label" 
                                                        htmlFor="auth-remember-check" 
                                                        style={{ 
                                                            color: maazColors.dark,
                                                            cursor: 'pointer',
                                                            fontSize: '14px'
                                                        }}
                                                    >
                                                        Remember me
                                                    </Label>
                                                </div>

                                                <div className="mt-4">
                                                    <Button 
                                                        className="w-100" 
                                                        type="submit"
                                                        style={{
                                                            backgroundColor: maazColors.primary,
                                                            borderColor: maazColors.primary,
                                                            borderRadius: '8px',
                                                            padding: '12px',
                                                            fontWeight: '600',
                                                            fontSize: '16px',
                                                            height: '48px',
                                                            backgroundImage: 'linear-gradient(135deg, #0F4C97 0%, #1a5fb4 100%)',
                                                            border: 'none',
                                                            transition: 'all 0.3s ease'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.target.style.transform = 'translateY(-2px)';
                                                            e.target.style.boxShadow = '0 6px 20px rgba(15, 76, 151, 0.3)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.target.style.transform = 'translateY(0)';
                                                            e.target.style.boxShadow = 'none';
                                                        }}
                                                    >
                                                        Sign In
                                                    </Button>
                                                </div>

                                                <div className="mt-4 text-center">
                                                    <div className="position-relative">
                                                        <hr className="text-muted" />
                                                        <span 
                                                            className="px-3 bg-white" 
                                                            style={{ 
                                                                color: maazColors.light,
                                                                fontSize: '14px',
                                                                position: 'absolute',
                                                                top: '50%',
                                                                left: '50%',
                                                                transform: 'translate(-50%, -50%)',
                                                                backgroundColor: maazColors.white
                                                            }}
                                                        >
                                                            Or continue with
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="mt-4">
                                                        <div className="d-flex justify-content-center gap-3">
                                                            <Button 
                                                                className="btn-icon"
                                                                style={{
                                                                    width: '44px',
                                                                    height: '44px',
                                                                    borderRadius: '8px',
                                                                    backgroundColor: '#F7FAFC',
                                                                    border: `1px solid #E2E8F0`,
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}
                                                            >
                                                                <i className="ri-google-fill fs-16" style={{ color: '#DB4437' }} />
                                                            </Button>
                                                            <Button 
                                                                className="btn-icon"
                                                                style={{
                                                                    width: '44px',
                                                                    height: '44px',
                                                                    borderRadius: '8px',
                                                                    backgroundColor: '#F7FAFC',
                                                                    border: `1px solid #E2E8F0`,
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}
                                                            >
                                                                <i className="ri-facebook-fill fs-16" style={{ color: '#1877F2' }} />
                                                            </Button>
                                                            <Button 
                                                                className="btn-icon"
                                                                style={{
                                                                    width: '44px',
                                                                    height: '44px',
                                                                    borderRadius: '8px',
                                                                    backgroundColor: '#F7FAFC',
                                                                    border: `1px solid #E2E8F0`,
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}
                                                            >
                                                                <i className="ri-linkedin-fill fs-16" style={{ color: '#0A66C2' }} />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </form>
                                        </div>
                                    </CardBody>
                                </Card>

                                <div className="mt-4 text-center">
                                    <p className="mb-0" style={{ color: maazColors.dark }}>
                                        Don't have an account?{' '}
                                        <Link 
                                            to="/auth-signup-basic" 
                                            className="fw-semibold text-decoration-underline" 
                                            style={{ 
                                                color: maazColors.primary,
                                                fontWeight: '600'
                                            }}
                                        >
                                            Sign Up
                                        </Link>
                                    </p>
                                   
                                </div>

                                {/* Security Notice */}
                                <div className="mt-4 text-center">
                                    <div style={{
                                        backgroundColor: `${maazColors.accent}15`,
                                        borderRadius: '8px',
                                        padding: '12px',
                                        border: `1px solid ${maazColors.accent}30`
                                    }}>
                                        <i className="ri-shield-check-line me-2" style={{ color: maazColors.success }}></i>
                                        <span style={{ color: maazColors.dark, fontSize: '13px' }}>
                                            Your data is securely encrypted and protected
                                        </span>
                                    </div>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </div>
            </ParticlesAuth>

            <style>{`
                .form-control:focus {
                    border-color: ${maazColors.accent} !important;
                    box-shadow: 0 0 0 0.2rem ${maazColors.accent}40 !important;
                }
                
                .btn-icon:hover {
                    transform: translateY(-2px);
                    transition: transform 0.3s ease;
                }
                
                .auth-page-content {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                }
                
                .btn-primary:focus {
                    box-shadow: 0 0 0 0.2rem ${maazColors.accent}40 !important;
                }
            `}</style>
        </React.Fragment>
    );
};

export default BasicSignIn;