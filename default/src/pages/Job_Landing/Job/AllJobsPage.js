import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Badge,
  Button,
  Form,
  FormGroup,
  Label,
  Input,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem
} from "reactstrap";

// Extended job data with more entries
const allJobs = [
  // Sargodha Jobs
  {
    id: 1,
    title: "Full Stack Developer",
    company: "Maaz Informatics",
    location: "Sargodha",
    salary: "PKR 80,000 - 120,000",
    type: "Full Time",
    posted: "2 days ago",
    skills: ["React", "Node.js", "MongoDB", "Express"],
    color: "primary",
    category: "Web Development",
    description: "We are looking for a skilled Full Stack Developer to join our team. You will be responsible for developing and maintaining web applications from front-end to back-end.",
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      "3+ years of experience with React and Node.js",
      "Experience with MongoDB and Express.js",
      "Strong understanding of REST APIs",
      "Knowledge of Git version control"
    ],
    companyDescription: "Maaz Informatics is a leading IT company in Sargodha providing innovative solutions to clients worldwide.",
    experience: "3-5 years",
    education: "Bachelor's Degree"
  },
  {
    id: 2,
    title: "PHP Laravel Developer",
    company: "Web Experts",
    location: "Sargodha",
    salary: "PKR 70,000 - 100,000",
    type: "Full Time",
    posted: "3 days ago",
    skills: ["Laravel", "MySQL", "REST API", "PHP"],
    color: "warning",
    category: "Web Development",
    description: "Join our team as a PHP Laravel Developer and work on exciting web applications.",
    requirements: [
      "Experience with Laravel framework",
      "Strong MySQL knowledge",
      "REST API development experience",
      "PHP programming skills"
    ],
    companyDescription: "Web Experts is a web development agency specializing in custom web solutions.",
    experience: "2-4 years",
    education: "Bachelor's Degree"
  },
  {
    id: 3,
    title: "QA Engineer",
    company: "Software House",
    location: "Sargodha",
    salary: "PKR 50,000 - 80,000",
    type: "Part Time",
    posted: "2 days ago",
    skills: ["Selenium", "Jest", "Manual Testing", "QA"],
    color: "secondary",
    category: "Testing",
    description: "Looking for a QA Engineer to ensure the quality of our software products.",
    requirements: [
      "Experience with automated testing tools",
      "Manual testing experience",
      "Knowledge of testing methodologies"
    ],
    companyDescription: "Software House provides custom software solutions to businesses.",
    experience: "1-3 years",
    education: "Bachelor's Degree"
  },
  {
    id: 4,
    title: "UI/UX Designer",
    company: "Digital Solutions",
    location: "Sargodha",
    salary: "PKR 45,000 - 75,000",
    type: "Full Time",
    posted: "4 days ago",
    skills: ["Figma", "Adobe XD", "Wireframing", "Prototyping"],
    color: "success",
    category: "Design",
    description: "Create beautiful and functional user interfaces for web and mobile applications.",
    requirements: [
      "Proficiency in Figma or Adobe XD",
      "Strong portfolio of UI/UX work",
      "Understanding of user-centered design"
    ],
    companyDescription: "Digital Solutions is a creative agency focusing on digital experiences.",
    experience: "2-4 years",
    education: "Bachelor's Degree"
  },
  // Add more jobs as needed...
];

const AllJobsPage = () => {
  const [jobs, setJobs] = useState(allJobs);
  const [filters, setFilters] = useState({
    location: '',
    jobType: '',
    category: '',
    search: ''
  });
  const [sortBy, setSortBy] = useState('newest');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bookmarkedJobs, setBookmarkedJobs] = useState([]);
  const navigate = useNavigate();

  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',     // Navy Blue
    accent: '#6FC1F7',      // Light Blue
    dark: '#2D3748',        // Dark Text
    light: '#718096',       // Light Text
    background: '#F7FAFC',  // Background
    white: '#FFFFFF',
  };

  // Filter handlers
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  const handleSearchChange = (e) => {
    setFilters({
      ...filters,
      search: e.target.value
    });
  };

  const handleSortChange = (sortType) => {
    setSortBy(sortType);
  };

  const toggleBookmark = (jobId, e) => {
    e.stopPropagation(); // Prevent navigation when clicking bookmark
    if (bookmarkedJobs.includes(jobId)) {
      setBookmarkedJobs(bookmarkedJobs.filter(id => id !== jobId));
    } else {
      setBookmarkedJobs([...bookmarkedJobs, jobId]);
    }
  };

  // Handle job card click
  const handleJobClick = (jobId) => {
    navigate(`/job-landing/alljobs/job-details/${jobId}`);
  };

  // Handle apply button click
  const handleApplyClick = (jobId, e) => {
    e.stopPropagation(); // Prevent job card click
    navigate(`/apply-job/${jobId}`);
  };

  // Apply filters
  const filteredJobs = jobs.filter(job => {
    return (
      (filters.location === '' || job.location === filters.location) &&
      (filters.jobType === '' || job.type === filters.jobType) &&
      (filters.category === '' || job.category === filters.category) &&
      (filters.search === '' || 
        job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        job.company.toLowerCase().includes(filters.search.toLowerCase()) ||
        job.skills.some(skill => skill.toLowerCase().includes(filters.search.toLowerCase())))
    );
  });

  // Apply sorting
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.posted) - new Date(a.posted);
    } else if (sortBy === 'salary-high') {
      const getSalary = (salary) => parseInt(salary.split('-')[1].replace(/[^0-9]/g, ''));
      return getSalary(b.salary) - getSalary(a.salary);
    } else if (sortBy === 'salary-low') {
      const getSalary = (salary) => parseInt(salary.split('-')[0].replace(/[^0-9]/g, ''));
      return getSalary(a.salary) - getSalary(b.salary);
    }
    return 0;
  });

  // Get unique values for filters
  const locations = [...new Set(jobs.map(job => job.location))];
  const jobTypes = [...new Set(jobs.map(job => job.type))];
  const categories = [...new Set(jobs.map(job => job.category))];

  return (
    <React.Fragment>
      <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
        <Container>
          {/* Header Section */}
          <Row className="mb-5">
            <Col>
              <div className="text-center">
                <h1 className="fw-bold mb-3" style={{ color: maazColors.dark }}>
                  All IT Jobs in <span style={{ color: maazColors.primary }}>Pakistan</span>
                </h1>
                <p className="text-muted mb-4">
                  Discover {jobs.length}+ IT job opportunities from top companies across Pakistan
                </p>
              </div>
            </Col>
          </Row>

          {/* Search and Filters */}
          <Card className="border-0 shadow-sm mb-5" style={{ borderRadius: '12px' }}>
            <CardBody className="p-4">
              <Row className="align-items-center">
                {/* Search Input */}
                <Col lg={4} className="mb-3 mb-lg-0">
                  <FormGroup>
                    <div className="position-relative">
                      <Input
                        type="text"
                        name="search"
                        placeholder="Search jobs, companies, or skills..."
                        value={filters.search}
                        onChange={handleSearchChange}
                        style={{
                          borderRadius: '8px',
                          border: `1px solid #E2E8F0`,
                          padding: '12px 16px 12px 40px',
                          fontSize: '15px'
                        }}
                      />
                      <i className="ri-search-line position-absolute start-0 top-50 translate-middle-y ms-3" 
                         style={{ color: maazColors.light }}></i>
                    </div>
                  </FormGroup>
                </Col>

                {/* Location Filter */}
                <Col lg={2} className="mb-3 mb-lg-0">
                  <FormGroup>
                    <Input
                      type="select"
                      name="location"
                      value={filters.location}
                      onChange={handleFilterChange}
                      style={{
                        borderRadius: '8px',
                        border: `1px solid #E2E8F0`,
                        padding: '12px 16px',
                        fontSize: '15px'
                      }}
                    >
                      <option value="">All Locations</option>
                      {locations.map(location => (
                        <option key={location} value={location}>{location}</option>
                      ))}
                    </Input>
                  </FormGroup>
                </Col>

                {/* Job Type Filter */}
                <Col lg={2} className="mb-3 mb-lg-0">
                  <FormGroup>
                    <Input
                      type="select"
                      name="jobType"
                      value={filters.jobType}
                      onChange={handleFilterChange}
                      style={{
                        borderRadius: '8px',
                        border: `1px solid #E2E8F0`,
                        padding: '12px 16px',
                        fontSize: '15px'
                      }}
                    >
                      <option value="">All Job Types</option>
                      {jobTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </Input>
                  </FormGroup>
                </Col>

                {/* Category Filter */}
                <Col lg={2} className="mb-3 mb-lg-0">
                  <FormGroup>
                    <Input
                      type="select"
                      name="category"
                      value={filters.category}
                      onChange={handleFilterChange}
                      style={{
                        borderRadius: '8px',
                        border: `1px solid #E2E8F0`,
                        padding: '12px 16px',
                        fontSize: '15px'
                      }}
                    >
                      <option value="">All Categories</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </Input>
                  </FormGroup>
                </Col>

                {/* Sort Dropdown */}
                <Col lg={2}>
                  <Dropdown isOpen={dropdownOpen} toggle={() => setDropdownOpen(!dropdownOpen)}>
                    <DropdownToggle 
                      caret
                      style={{
                        backgroundColor: maazColors.white,
                        border: `1px solid #E2E8F0`,
                        color: maazColors.dark,
                        borderRadius: '8px',
                        width: '100%',
                        padding: '12px 16px',
                        textAlign: 'left'
                      }}
                    >
                      <i className="ri-sort-desc me-2"></i>
                      {sortBy === 'newest' ? 'Newest First' : 
                       sortBy === 'salary-high' ? 'Salary: High to Low' : 
                       'Salary: Low to High'}
                    </DropdownToggle>
                    <DropdownMenu style={{ width: '100%' }}>
                      <DropdownItem onClick={() => handleSortChange('newest')}>
                        Newest First
                      </DropdownItem>
                      <DropdownItem onClick={() => handleSortChange('salary-high')}>
                        Salary: High to Low
                      </DropdownItem>
                      <DropdownItem onClick={() => handleSortChange('salary-low')}>
                        Salary: Low to High
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </Col>
              </Row>
            </CardBody>
          </Card>

          {/* Results Summary */}
          <Row className="mb-4">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                    {sortedJobs.length} Jobs Found
                  </h5>
                  <small className="text-muted">
                    {filters.location ? `in ${filters.location}` : 'across Pakistan'}
                  </small>
                </div>
                <div className="d-flex gap-2">
                  <Badge style={{
                    backgroundColor: `${maazColors.primary}15`,
                    color: maazColors.primary,
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontWeight: '500'
                  }}>
                    {jobs.filter(j => j.location === 'Sargodha').length} Jobs in Sargodha
                  </Badge>
                  <Badge style={{
                    backgroundColor: `${maazColors.accent}15`,
                    color: maazColors.primary,
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontWeight: '500'
                  }}>
                    {jobs.filter(j => j.type === 'Remote').length} Remote Jobs
                  </Badge>
                </div>
              </div>
            </Col>
          </Row>

          {/* Jobs Grid */}
          <Row className="g-4">
            {sortedJobs.length > 0 ? (
              sortedJobs.map((job) => (
                <Col lg={6} key={job.id}>
                  <Card 
                    className="border-0 shadow-sm h-100" 
                    style={{
                      borderRadius: '12px',
                      border: `1px solid #E2E8F0`,
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                    onClick={() => handleJobClick(job.id)}
                  >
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
                            onClick={(e) => handleApplyClick(job.id, e)}
                          >
                            Apply Now
                          </Button>
                        </div>
                        
                        {/* Bookmark Button */}
                        <button 
                          className="btn btn-link p-0"
                          style={{ 
                            color: bookmarkedJobs.includes(job.id) ? maazColors.primary : maazColors.light 
                          }}
                          onClick={(e) => toggleBookmark(job.id, e)}
                        >
                          <i className={`ri-bookmark${bookmarkedJobs.includes(job.id) ? '-fill' : '-line'} fs-18`}></i>
                        </button>
                      </div>
                    </CardBody>
                  </Card>
                </Col>
              ))
            ) : (
              <Col className="text-center py-5">
                <div style={{ fontSize: '48px', color: maazColors.light, marginBottom: '20px' }}>
                  <i className="ri-search-line"></i>
                </div>
                <h4 style={{ color: maazColors.dark, marginBottom: '10px' }}>
                  No jobs found
                </h4>
                <p style={{ color: maazColors.light }}>
                  Try adjusting your filters or search terms
                </p>
                <Button 
                  onClick={() => setFilters({ location: '', jobType: '', category: '', search: '' })}
                  style={{
                    backgroundColor: maazColors.primary,
                    borderColor: maazColors.primary,
                    borderRadius: '8px',
                    fontWeight: '600',
                    padding: '10px 24px'
                  }}
                >
                  Clear All Filters
                </Button>
              </Col>
            )}
          </Row>

          {/* Pagination */}
          {sortedJobs.length > 0 && (
            <Row className="mt-5">
              <Col className="text-center">
                <div className="d-flex justify-content-center gap-2">
                  <Button 
                    className="px-4"
                    disabled
                    style={{
                      backgroundColor: 'transparent',
                      border: `1px solid #E2E8F0`,
                      color: maazColors.light,
                      borderRadius: '8px',
                      fontWeight: '600',
                      padding: '10px 20px'
                    }}
                  >
                    <i className="ri-arrow-left-s-line"></i> Previous
                  </Button>
                  {[1, 2, 3].map(page => (
                    <Button 
                      key={page}
                      className="px-4"
                      style={{
                        backgroundColor: page === 1 ? maazColors.primary : 'transparent',
                        border: `1px solid ${page === 1 ? maazColors.primary : '#E2E8F0'}`,
                        color: page === 1 ? maazColors.white : maazColors.dark,
                        borderRadius: '8px',
                        fontWeight: '600',
                        padding: '10px 20px'
                      }}
                    >
                      {page}
                    </Button>
                  ))}
                  <Button 
                    className="px-4"
                    style={{
                      backgroundColor: 'transparent',
                      border: `2px solid ${maazColors.primary}`,
                      color: maazColors.primary,
                      borderRadius: '8px',
                      fontWeight: '600',
                      padding: '10px 20px'
                    }}
                  >
                    Next <i className="ri-arrow-right-s-line"></i>
                  </Button>
                </div>
              </Col>
            </Row>
          )}

          {/* Quick Stats */}
          <Row className="mt-5 pt-5">
            <Col>
              <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                <CardBody className="p-4">
                  <Row>
                    <Col md={3} className="text-center">
                      <div>
                        <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                          {jobs.length}+
                        </h2>
                        <p style={{ color: maazColors.light }}>Total Jobs</p>
                      </div>
                    </Col>
                    <Col md={3} className="text-center">
                      <div>
                        <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                          {jobs.filter(j => j.location === 'Sargodha').length}+
                        </h2>
                        <p style={{ color: maazColors.light }}>Jobs in Sargodha</p>
                      </div>
                    </Col>
                    <Col md={3} className="text-center">
                      <div>
                        <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                          {jobs.filter(j => j.type === 'Remote').length}+
                        </h2>
                        <p style={{ color: maazColors.light }}>Remote Jobs</p>
                      </div>
                    </Col>
                    <Col md={3} className="text-center">
                      <div>
                        <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                          {[...new Set(jobs.map(j => j.company))].length}+
                        </h2>
                        <p style={{ color: maazColors.light }}>Companies</p>
                      </div>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default AllJobsPage;