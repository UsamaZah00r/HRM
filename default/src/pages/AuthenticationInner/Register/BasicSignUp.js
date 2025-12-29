import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardBody, Col, Container, Row, Form, FormFeedback, Input, Button, Label } from 'reactstrap';
import ParticlesAuth from "../ParticlesAuth";

//formik
import { useFormik } from 'formik';
import * as Yup from 'yup';

const BasicSignUp = () => {
    document.title = "Sign Up | Maaz Informatics Job Portal";

    const [passwordShow, setPasswordShow] = useState(false);
    const [userType, setUserType] = useState('job_seeker'); // 'job_seeker' or 'employer'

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

    const validation = useFormik({
        enableReinitialize: true,

        initialValues: {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
            userType: 'job_seeker',
        },
        validationSchema: Yup.object({
            firstName: Yup.string().required('First name is required'),
            lastName: Yup.string().required('Last name is required'),
            email: Yup.string().email('Invalid email address').required('Email is required'),
            phone: Yup.string().matches(/^[0-9]+$/, 'Phone number must be digits only')
                .min(11, 'Phone number must be at least 11 digits')
                .max(15, 'Phone number too long')
                .required('Phone number is required'),
            password: Yup.string()
                .min(8, 'Password must be at least 8 characters')
                .matches(RegExp('(.*[a-z].*)'), 'At least one lowercase letter')
                .matches(RegExp('(.*[A-Z].*)'), 'At least one uppercase letter')
                .matches(RegExp('(.*[0-9].*)'), 'At least one number')
                .matches(RegExp('(.*[!@#$%^&*].*)'), 'At least one special character')
                .required("Password is required"),
            confirmPassword: Yup.string()
                .oneOf([Yup.ref('password'), null], 'Passwords must match')
                .required('Please confirm your password'),
        }),
        onSubmit: (values) => {
            console.log('Registration values:', values);
            // Handle registration logic here
        }
    });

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
                        Join Sargodha's Leading IT Job Platform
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
                                                Create Your Account
                                            </h5>
                                            <p className="mb-4" style={{ color: maazColors.light }}>
                                                Start your journey with Maaz Informatics
                                            </p>
                                        </div>
                                        <div className="p-2 mt-4">
                                            <Form onSubmit={validation.handleSubmit} className="needs-validation" action="#">
                                                
                                                {/* User Type Selection */}
                                                <div className="mb-4">
                                                    <Label className="form-label fw-medium mb-3" style={{ color: maazColors.dark }}>
                                                        I am a:
                                                    </Label>
                                                    <div className="d-flex gap-3">
                                                        <div 
                                                            className={`flex-grow-1 text-center p-3 rounded cursor-pointer ${userType === 'job_seeker' ? 'active' : ''}`}
                                                            onClick={() => {
                                                                setUserType('job_seeker');
                                                                validation.setFieldValue('userType', 'job_seeker');
                                                            }}
                                                            style={{
                                                                border: `2px solid ${userType === 'job_seeker' ? maazColors.primary : '#E2E8F0'}`,
                                                                backgroundColor: userType === 'job_seeker' ? `${maazColors.primary}10` : maazColors.white,
                                                                borderRadius: '10px',
                                                                transition: 'all 0.3s ease',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <i className="ri-user-line fs-24 mb-2 d-block" style={{ 
                                                                color: userType === 'job_seeker' ? maazColors.primary : maazColors.light 
                                                            }}></i>
                                                            <span style={{ 
                                                                color: userType === 'job_seeker' ? maazColors.primary : maazColors.dark,
                                                                fontWeight: userType === 'job_seeker' ? '600' : '500'
                                                            }}>
                                                                Job Seeker
                                                            </span>
                                                        </div>
                                                        <div 
                                                            className={`flex-grow-1 text-center p-3 rounded cursor-pointer ${userType === 'employer' ? 'active' : ''}`}
                                                            onClick={() => {
                                                                setUserType('employer');
                                                                validation.setFieldValue('userType', 'employer');
                                                            }}
                                                            style={{
                                                                border: `2px solid ${userType === 'employer' ? maazColors.primary : '#E2E8F0'}`,
                                                                backgroundColor: userType === 'employer' ? `${maazColors.primary}10` : maazColors.white,
                                                                borderRadius: '10px',
                                                                transition: 'all 0.3s ease',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <i className="ri-building-line fs-24 mb-2 d-block" style={{ 
                                                                color: userType === 'employer' ? maazColors.primary : maazColors.light 
                                                            }}></i>
                                                            <span style={{ 
                                                                color: userType === 'employer' ? maazColors.primary : maazColors.dark,
                                                                fontWeight: userType === 'employer' ? '600' : '500'
                                                            }}>
                                                                Employer
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Name Fields */}
                                                <Row className="mb-3">
                                                    <Col md={6}>
                                                        <Label htmlFor="firstName" className="form-label fw-medium" style={{ color: maazColors.dark }}>
                                                            First Name <span className="text-danger">*</span>
                                                        </Label>
                                                        <div className="position-relative">
                                                            <Input
                                                                type="text"
                                                                className="form-control"
                                                                id="firstName"
                                                                name="firstName"
                                                                placeholder="Enter first name"
                                                                value={validation.values.firstName}
                                                                onChange={validation.handleChange}
                                                                onBlur={validation.handleBlur}
                                                                invalid={validation.errors.firstName && validation.touched.firstName}
                                                                style={{
                                                                    borderRadius: '8px',
                                                                    border: `1px solid #E2E8F0`,
                                                                    padding: '12px 16px',
                                                                    fontSize: '15px'
                                                                }}
                                                            />
                                                            <i className="ri-user-line position-absolute end-0 top-50 translate-middle-y me-3" style={{ color: maazColors.light }}></i>
                                                        </div>
                                                        {validation.errors.firstName && validation.touched.firstName && (
                                                            <FormFeedback type="invalid" className="d-flex align-items-center">
                                                                <i className="ri-error-warning-line me-1"></i>
                                                                {validation.errors.firstName}
                                                            </FormFeedback>
                                                        )}
                                                    </Col>
                                                    <Col md={6}>
                                                        <Label htmlFor="lastName" className="form-label fw-medium" style={{ color: maazColors.dark }}>
                                                            Last Name <span className="text-danger">*</span>
                                                        </Label>
                                                        <div className="position-relative">
                                                            <Input
                                                                type="text"
                                                                className="form-control"
                                                                id="lastName"
                                                                name="lastName"
                                                                placeholder="Enter last name"
                                                                value={validation.values.lastName}
                                                                onChange={validation.handleChange}
                                                                onBlur={validation.handleBlur}
                                                                invalid={validation.errors.lastName && validation.touched.lastName}
                                                                style={{
                                                                    borderRadius: '8px',
                                                                    border: `1px solid #E2E8F0`,
                                                                    padding: '12px 16px',
                                                                    fontSize: '15px'
                                                                }}
                                                            />
                                                            <i className="ri-user-line position-absolute end-0 top-50 translate-middle-y me-3" style={{ color: maazColors.light }}></i>
                                                        </div>
                                                        {validation.errors.lastName && validation.touched.lastName && (
                                                            <FormFeedback type="invalid" className="d-flex align-items-center">
                                                                <i className="ri-error-warning-line me-1"></i>
                                                                {validation.errors.lastName}
                                                            </FormFeedback>
                                                        )}
                                                    </Col>
                                                </Row>

                                                {/* Email */}
                                                <div className="mb-3">
                                                    <Label htmlFor="email" className="form-label fw-medium" style={{ color: maazColors.dark }}>
                                                        Email <span className="text-danger">*</span>
                                                    </Label>
                                                    <div className="position-relative">
                                                        <Input
                                                            type="email"
                                                            className="form-control"
                                                            id="email"
                                                            name="email"
                                                            placeholder="Enter email address"
                                                            value={validation.values.email}
                                                            onChange={validation.handleChange}
                                                            onBlur={validation.handleBlur}
                                                            invalid={validation.errors.email && validation.touched.email}
                                                            style={{
                                                                borderRadius: '8px',
                                                                border: `1px solid #E2E8F0`,
                                                                padding: '12px 16px',
                                                                fontSize: '15px'
                                                            }}
                                                        />
                                                        <i className="ri-mail-line position-absolute end-0 top-50 translate-middle-y me-3" style={{ color: maazColors.light }}></i>
                                                    </div>
                                                    {validation.errors.email && validation.touched.email && (
                                                        <FormFeedback type="invalid" className="d-flex align-items-center">
                                                            <i className="ri-error-warning-line me-1"></i>
                                                            {validation.errors.email}
                                                        </FormFeedback>
                                                    )}
                                                </div>

                                                {/* Phone */}
                                                <div className="mb-3">
                                                    <Label htmlFor="phone" className="form-label fw-medium" style={{ color: maazColors.dark }}>
                                                        Phone Number <span className="text-danger">*</span>
                                                    </Label>
                                                    <div className="position-relative">
                                                        <div className="input-group">
                                                            <span className="input-group-text" style={{
                                                                backgroundColor: '#F7FAFC',
                                                                border: `1px solid #E2E8F0`,
                                                                borderRight: 'none',
                                                                borderRadius: '8px 0 0 8px',
                                                                color: maazColors.dark
                                                            }}>+92</span>
                                                            <Input
                                                                type="text"
                                                                className="form-control"
                                                                id="phone"
                                                                name="phone"
                                                                placeholder="300 1234567"
                                                                value={validation.values.phone}
                                                                onChange={validation.handleChange}
                                                                onBlur={validation.handleBlur}
                                                                invalid={validation.errors.phone && validation.touched.phone}
                                                                style={{
                                                                    borderRadius: '0 8px 8px 0',
                                                                    border: `1px solid #E2E8F0`,
                                                                    borderLeft: 'none',
                                                                    padding: '12px 16px',
                                                                    fontSize: '15px'
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                    {validation.errors.phone && validation.touched.phone && (
                                                        <FormFeedback type="invalid" className="d-flex align-items-center">
                                                            <i className="ri-error-warning-line me-1"></i>
                                                            {validation.errors.phone}
                                                        </FormFeedback>
                                                    )}
                                                </div>

                                                {/* Password */}
                                                <div className="mb-3">
                                                    <Label className="form-label fw-medium" htmlFor="password-input" style={{ color: maazColors.dark }}>
                                                        Password
                                                    </Label>
                                                    <div className="position-relative auth-pass-inputgroup">
                                                        <Input
                                                            type={passwordShow ? "text" : "password"}
                                                            className="form-control pe-5"
                                                            placeholder="Create a strong password"
                                                            id="password-input"
                                                            name="password"
                                                            value={validation.values.password}
                                                            onBlur={validation.handleBlur}
                                                            onChange={validation.handleChange}
                                                            invalid={validation.errors.password && validation.touched.password}
                                                            style={{
                                                                borderRadius: '8px',
                                                                border: `1px solid #E2E8F0`,
                                                                padding: '12px 16px',
                                                                fontSize: '15px'
                                                            }}
                                                        />
                                                        {validation.errors.password && validation.touched.password ? (
                                                            <FormFeedback type="invalid" className="d-flex align-items-center">
                                                                <i className="ri-error-warning-line me-1"></i>
                                                                {validation.errors.password}
                                                            </FormFeedback>
                                                        ) : null}
                                                        <Button color="link" onClick={() => setPasswordShow(!passwordShow)} className="position-absolute end-0 top-0 text-decoration-none" type="button"
                                                            style={{ 
                                                                color: maazColors.light,
                                                                padding: '12px 16px'
                                                            }}>
                                                            {passwordShow ? (
                                                                <i className="ri-eye-off-fill align-middle"></i>
                                                            ) : (
                                                                <i className="ri-eye-fill align-middle"></i>
                                                            )}
                                                        </Button>
                                                    </div>
                                                </div>

                                                {/* Confirm Password */}
                                                <div className="mb-4">
                                                    <Label className="form-label fw-medium" htmlFor="confirm-password-input" style={{ color: maazColors.dark }}>
                                                        Confirm Password
                                                    </Label>
                                                    <div className="position-relative">
                                                        <Input
                                                            type={passwordShow ? "text" : "password"}
                                                            className="form-control pe-5"
                                                            placeholder="Confirm your password"
                                                            id="confirm-password-input"
                                                            name="confirmPassword"
                                                            value={validation.values.confirmPassword}
                                                            onBlur={validation.handleBlur}
                                                            onChange={validation.handleChange}
                                                            invalid={validation.errors.confirmPassword && validation.touched.confirmPassword}
                                                            style={{
                                                                borderRadius: '8px',
                                                                border: `1px solid #E2E8F0`,
                                                                padding: '12px 16px',
                                                                fontSize: '15px'
                                                            }}
                                                        />
                                                        {validation.errors.confirmPassword && validation.touched.confirmPassword ? (
                                                            <FormFeedback type="invalid" className="d-flex align-items-center">
                                                                <i className="ri-error-warning-line me-1"></i>
                                                                {validation.errors.confirmPassword}
                                                            </FormFeedback>
                                                        ) : null}
                                                    </div>
                                                </div>

                                                {/* Password Requirements */}
                                                <div id="password-contain" className="p-3 mb-4 rounded" style={{
                                                    backgroundColor: '#F7FAFC',
                                                    border: `1px solid #E2E8F0`,
                                                    borderRadius: '10px'
                                                }}>
                                                    <h5 className="fs-13 mb-3" style={{ color: maazColors.dark, fontWeight: '600' }}>
                                                        Password Requirements:
                                                    </h5>
                                                    <div className="row">
                                                        <div className="col-6">
                                                            <p className={`fs-12 mb-2 ${validation.values.password.length >= 8 ? 'text-success' : 'text-muted'}`}>
                                                                <i className={`ri-${validation.values.password.length >= 8 ? 'check' : 'close'}-circle-fill me-1`}></i>
                                                                Minimum 8 characters
                                                            </p>
                                                            <p className={`fs-12 mb-2 ${/[a-z]/.test(validation.values.password) ? 'text-success' : 'text-muted'}`}>
                                                                <i className={`ri-${/[a-z]/.test(validation.values.password) ? 'check' : 'close'}-circle-fill me-1`}></i>
                                                                One lowercase letter
                                                            </p>
                                                            <p className={`fs-12 mb-0 ${/[A-Z]/.test(validation.values.password) ? 'text-success' : 'text-muted'}`}>
                                                                <i className={`ri-${/[A-Z]/.test(validation.values.password) ? 'check' : 'close'}-circle-fill me-1`}></i>
                                                                One uppercase letter
                                                            </p>
                                                        </div>
                                                        <div className="col-6">
                                                            <p className={`fs-12 mb-2 ${/[0-9]/.test(validation.values.password) ? 'text-success' : 'text-muted'}`}>
                                                                <i className={`ri-${/[0-9]/.test(validation.values.password) ? 'check' : 'close'}-circle-fill me-1`}></i>
                                                                One number (0-9)
                                                            </p>
                                                            <p className={`fs-12 mb-2 ${/[!@#$%^&*]/.test(validation.values.password) ? 'text-success' : 'text-muted'}`}>
                                                                <i className={`ri-${/[!@#$%^&*]/.test(validation.values.password) ? 'check' : 'close'}-circle-fill me-1`}></i>
                                                                One special character
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Terms */}
                                                <div className="mb-4">
                                                    <div className="form-check">
                                                        <Input 
                                                            className="form-check-input" 
                                                            type="checkbox" 
                                                            id="terms-check" 
                                                            required
                                                            style={{
                                                                borderColor: maazColors.primary
                                                            }}
                                                        />
                                                        <Label className="form-check-label" htmlFor="terms-check" style={{ 
                                                            color: maazColors.dark,
                                                            fontSize: '14px'
                                                        }}>
                                                            I agree to the{' '}
                                                            <Link to="#" className="text-decoration-underline" style={{ color: maazColors.primary }}>
                                                                Terms & Conditions
                                                            </Link>{' '}
                                                            and{' '}
                                                            <Link to="#" className="text-decoration-underline" style={{ color: maazColors.primary }}>
                                                                Privacy Policy
                                                            </Link>
                                                        </Label>
                                                    </div>
                                                </div>

                                                {/* Submit Button */}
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
                                                        Create Account
                                                    </Button>
                                                </div>

                                                {/* Divider */}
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
                                                            Or sign up with
                                                        </span>
                                                    </div>
                                                    
                                                    {/* Social Sign Up */}
                                                    <div className="mt-4">
                                                        <div className="d-flex justify-content-center gap-3">
                                                            {[
                                                                { icon: 'ri-google-fill', color: '#DB4437', name: 'Google' },
                                                                { icon: 'ri-facebook-fill', color: '#1877F2', name: 'Facebook' },
                                                                { icon: 'ri-linkedin-fill', color: '#0A66C2', name: 'LinkedIn' }
                                                            ].map((social, index) => (
                                                                <Button 
                                                                    key={index}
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
                                                                    <i className={`${social.icon} fs-16`} style={{ color: social.color }} />
                                                                </Button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </Form>
                                        </div>
                                    </CardBody>
                                </Card>

                                <div className="mt-4 text-center">
                                    <p className="mb-0" style={{ color: maazColors.dark }}>
                                        Already have an account?{' '}
                                        <Link 
                                            to="/auth-signin-basic" 
                                            className="fw-semibold text-decoration-underline" 
                                            style={{ 
                                                color: maazColors.primary,
                                                fontWeight: '600'
                                            }}
                                        >
                                            Sign In
                                        </Link>
                                    </p>
                                    <p className="mt-2 mb-0" style={{ color: maazColors.light, fontSize: '13px' }}>
                                        By creating an account, you agree to our terms and privacy policy.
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
                                            Your account information is securely protected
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
                
                .form-control.is-invalid {
                    border-color: ${maazColors.error} !important;
                }
                
                .form-control.is-invalid:focus {
                    box-shadow: 0 0 0 0.2rem ${maazColors.error}25 !important;
                }
                
                .btn-icon:hover {
                    transform: translateY(-2px);
                    transition: transform 0.3s ease;
                }
                
                .cursor-pointer {
                    cursor: pointer;
                }
                
                .cursor-pointer:hover {
                    background-color: ${maazColors.primary}05 !important;
                }
                
                .auth-page-content {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                }
            `}</style>
        </React.Fragment>
    );
};

export default BasicSignUp;