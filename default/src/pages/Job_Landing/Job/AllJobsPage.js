import React, { useState, useEffect } from "react";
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
  DropdownItem,
  Collapse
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
    experience: "3-5 years",
    education: "Bachelor's Degree",
    companySize: "50-100",
    workMode: "On-site",
    urgent: true,
    verified: true,
    applications: 24,
    views: 156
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
    experience: "2-4 years",
    education: "Bachelor's Degree",
    companySize: "20-50",
    workMode: "Hybrid",
    urgent: false,
    verified: true,
    applications: 18,
    views: 134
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
    experience: "1-3 years",
    education: "Bachelor's Degree",
    companySize: "10-20",
    workMode: "Remote",
    urgent: true,
    verified: false,
    applications: 12,
    views: 89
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
    experience: "2-4 years",
    education: "Bachelor's Degree",
    companySize: "50-100",
    workMode: "On-site",
    urgent: false,
    verified: true,
    applications: 21,
    views: 167
  },
  {
    id: 5,
    title: "React Native Developer",
    company: "Mobile Tech",
    location: "Lahore",
    salary: "PKR 90,000 - 150,000",
    type: "Full Time",
    posted: "1 day ago",
    skills: ["React Native", "Redux", "Firebase", "JavaScript"],
    color: "info",
    category: "Mobile Development",
    experience: "2-4 years",
    education: "Bachelor's Degree",
    companySize: "100-200",
    workMode: "Remote",
    urgent: true,
    verified: true,
    applications: 32,
    views: 245
  },
  {
    id: 6,
    title: "DevOps Engineer",
    company: "Cloud Systems",
    location: "Karachi",
    salary: "PKR 120,000 - 200,000",
    type: "Full Time",
    posted: "5 days ago",
    skills: ["AWS", "Docker", "Kubernetes", "CI/CD"],
    color: "danger",
    category: "DevOps",
    experience: "3-5 years",
    education: "Master's Degree",
    companySize: "200-500",
    workMode: "Hybrid",
    urgent: false,
    verified: true,
    applications: 28,
    views: 189
  },
  {
    id: 7,
    title: "Data Scientist",
    company: "AI Solutions",
    location: "Islamabad",
    salary: "PKR 150,000 - 250,000",
    type: "Full Time",
    posted: "3 days ago",
    skills: ["Python", "Machine Learning", "TensorFlow", "SQL"],
    color: "primary",
    category: "Data Science",
    experience: "4-6 years",
    education: "Master's Degree",
    companySize: "100-200",
    workMode: "On-site",
    urgent: true,
    verified: true,
    applications: 19,
    views: 156
  },
  {
    id: 8,
    title: "System Administrator",
    company: "Networking Pro",
    location: "Rawalpindi",
    salary: "PKR 60,000 - 100,000",
    type: "Full Time",
    posted: "6 days ago",
    skills: ["Linux", "Networking", "Windows Server", "AWS"],
    color: "warning",
    category: "IT Support",
    experience: "2-4 years",
    education: "Bachelor's Degree",
    companySize: "50-100",
    workMode: "On-site",
    urgent: false,
    verified: true,
    applications: 15,
    views: 123
  },
  {
    id: 9,
    title: "WordPress Developer",
    company: "Web Creators",
    location: "Faisalabad",
    salary: "PKR 40,000 - 70,000",
    type: "Part Time",
    posted: "2 days ago",
    skills: ["WordPress", "PHP", "CSS", "Elementor"],
    color: "success",
    category: "Web Development",
    experience: "1-3 years",
    education: "Diploma",
    companySize: "10-20",
    workMode: "Remote",
    urgent: true,
    verified: false,
    applications: 22,
    views: 145
  },
  {
    id: 10,
    title: "Java Developer",
    company: "Enterprise Systems",
    location: "Karachi",
    salary: "PKR 100,000 - 180,000",
    type: "Full Time",
    posted: "4 days ago",
    skills: ["Java", "Spring Boot", "Microservices", "MySQL"],
    color: "info",
    category: "Backend Development",
    experience: "3-5 years",
    education: "Bachelor's Degree",
    companySize: "500-1000",
    workMode: "Hybrid",
    urgent: false,
    verified: true,
    applications: 26,
    views: 178
  }
];

// Filter options
const experienceRanges = [
  { label: "Fresh", value: "0-1" },
  { label: "1-2 years", value: "1-2" },
  { label: "2-3 years", value: "2-3" },
  { label: "3-5 years", value: "3-5" },
  { label: "5+ years", value: "5+" }
];

const salaryRanges = [
  { label: "Under PKR 30,000", value: "0-30000" },
  { label: "PKR 30,000 - 50,000", value: "30000-50000" },
  { label: "PKR 50,000 - 80,000", value: "50000-80000" },
  { label: "PKR 80,000 - 120,000", value: "80000-120000" },
  { label: "PKR 120,000 - 200,000", value: "120000-200000" },
  { label: "PKR 200,000+", value: "200000+" }
];

const workModes = ["On-site", "Remote", "Hybrid"];
const companySizes = ["1-10", "10-20", "20-50", "50-100", "100-200", "200-500", "500+"];
const educationLevels = ["Matric", "Intermediate", "Diploma", "Bachelor's Degree", "Master's Degree", "PhD"];

const AllJobsPage = () => {
  const [jobs, setJobs] = useState(allJobs);
  const [filters, setFilters] = useState({
    location: '',
    jobType: '',
    category: '',
    search: '',
    experience: [],
    salary: [],
    workMode: [],
    companySize: [],
    education: [],
    verifiedOnly: false,
    urgentOnly: false
  });
  const [sortBy, setSortBy] = useState('newest');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bookmarkedJobs, setBookmarkedJobs] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [expandedFilters, setExpandedFilters] = useState({
    location: true,
    jobType: true,
    experience: true,
    salary: true,
    workMode: true,
    company: true
  });
  const navigate = useNavigate();

  // Maaz Informatics Colors
  const maazColors = {
    primary: '#0F4C97',     // Navy Blue
    accent: '#6FC1F7',      // Light Blue
    dark: '#2D3748',        // Dark Text
    light: '#718096',       // Light Text
    background: '#F7FAFC',  // Background
    white: '#FFFFFF',
    border: '#E2E8F0',
    success: '#38A169',
    danger: '#E53E3E',
    warning: '#D69E2E'
  };

  // Toggle filter section
  const toggleFilterSection = (section) => {
    setExpandedFilters(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFilters(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFilters(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle array filter changes (checkboxes)
  const handleArrayFilterChange = (filterName, value) => {
    setFilters(prev => {
      const currentArray = prev[filterName];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [filterName]: newArray
      };
    });
  };

  // Handle search change
  const handleSearchChange = (e) => {
    setFilters({
      ...filters,
      search: e.target.value
    });
  };

  // Handle sort change
  const handleSortChange = (sortType) => {
    setSortBy(sortType);
  };

  // Toggle bookmark
  const toggleBookmark = (jobId, e) => {
    e.stopPropagation();
    if (bookmarkedJobs.includes(jobId)) {
      setBookmarkedJobs(bookmarkedJobs.filter(id => id !== jobId));
    } else {
      setBookmarkedJobs([...bookmarkedJobs, jobId]);
    }
  };

  // Handle job click
  const handleJobClick = (jobId) => {
    navigate(`/job-landing/alljobs/job-details/${jobId}`);
  };

  // Handle apply click
  const handleApplyClick = (jobId, e) => {
    e.stopPropagation();
    navigate(`/apply-job/${jobId}`);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      location: '',
      jobType: '',
      category: '',
      search: '',
      experience: [],
      salary: [],
      workMode: [],
      companySize: [],
      education: [],
      verifiedOnly: false,
      urgentOnly: false
    });
  };

  // Apply filters
  const filteredJobs = jobs.filter(job => {
    // Text search
    const searchMatch = !filters.search || 
      job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      job.company.toLowerCase().includes(filters.search.toLowerCase()) ||
      job.skills.some(skill => skill.toLowerCase().includes(filters.search.toLowerCase()));

    // Location filter
    const locationMatch = !filters.location || job.location === filters.location;

    // Job type filter
    const jobTypeMatch = !filters.jobType || job.type === filters.jobType;

    // Category filter
    const categoryMatch = !filters.category || job.category === filters.category;

    // Experience filter
    const experienceMatch = filters.experience.length === 0 || 
      filters.experience.some(range => {
        const [min, max] = range.split('-');
        const jobExp = parseInt(job.experience.split('-')[0]);
        return jobExp >= parseInt(min) && jobExp <= parseInt(max);
      });

    // Work mode filter
    const workModeMatch = filters.workMode.length === 0 || 
      filters.workMode.includes(job.workMode);

    // Company size filter
    const companySizeMatch = filters.companySize.length === 0 || 
      filters.companySize.includes(job.companySize);

    // Education filter
    const educationMatch = filters.education.length === 0 || 
      filters.education.includes(job.education);

    // Verified filter
    const verifiedMatch = !filters.verifiedOnly || job.verified;

    // Urgent filter
    const urgentMatch = !filters.urgentOnly || job.urgent;

    return searchMatch && locationMatch && jobTypeMatch && categoryMatch && 
           experienceMatch && workModeMatch && companySizeMatch && 
           educationMatch && verifiedMatch && urgentMatch;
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
    } else if (sortBy === 'popular') {
      return b.views - a.views;
    }
    return 0;
  });

  // Get unique values for filters
  const locations = [...new Set(jobs.map(job => job.location))];
  const jobTypes = [...new Set(jobs.map(job => job.type))];
  const categories = [...new Set(jobs.map(job => job.category))];

  // Count active filters
  const activeFiltersCount = Object.values(filters).reduce((count, filter) => {
    if (Array.isArray(filter)) {
      return count + filter.length;
    } else if (typeof filter === 'boolean') {
      return count + (filter ? 1 : 0);
    } else {
      return count + (filter ? 1 : 0);
    }
  }, 0) - (filters.search ? 1 : 0); // Don't count search

  return (
    <React.Fragment>
      <div style={{ backgroundColor: maazColors.background, minHeight: '100vh', padding: '20px 0' }}>
        <Container>
          {/* Header Section */}
          <Row className="mb-4">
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

          {/* Main Content */}
          <Row>
            {/* Sidebar Filters */}
            <Col lg={3} className="mb-4">
              <Card className="border-0 shadow-sm sticky-top" style={{ 
                borderRadius: '12px',
                top: '20px'
              }}>
                <CardBody className="p-3">
                  {/* Filters Header */}
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                      Filters {activeFiltersCount > 0 && (
                        <Badge className="ms-2" style={{ 
                          backgroundColor: maazColors.primary,
                          fontSize: '11px'
                        }}>
                          {activeFiltersCount}
                        </Badge>
                      )}
                    </h6>
                    <Button 
                      size="sm" 
                      className="p-0" 
                      color="link"
                      onClick={clearAllFilters}
                      style={{ color: maazColors.primary, textDecoration: 'none' }}
                    >
                      Clear All
                    </Button>
                  </div>

                  {/* Search Filter */}
                  <FormGroup className="mb-3">
                    <div className="position-relative">
                      <Input
                        type="text"
                        name="search"
                        placeholder="Search jobs, companies..."
                        value={filters.search}
                        onChange={handleSearchChange}
                        style={{
                          borderRadius: '8px',
                          border: `1px solid ${maazColors.border}`,
                          padding: '8px 12px 8px 36px',
                          fontSize: '14px'
                        }}
                      />
                      <i className="ri-search-line position-absolute start-0 top-50 translate-middle-y ms-3" 
                         style={{ color: maazColors.light, fontSize: '18px' }}></i>
                    </div>
                  </FormGroup>

                  {/* Location Filter */}
                  <div className="mb-4">
                    <div 
                      className="d-flex justify-content-between align-items-center mb-2 cursor-pointer"
                      onClick={() => toggleFilterSection('location')}
                    >
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '14px', color: maazColors.dark }}>
                        Location
                      </h6>
                      <i className={`ri-arrow-${expandedFilters.location ? 'up' : 'down'}-s-line`}></i>
                    </div>
                    <Collapse isOpen={expandedFilters.location}>
                      <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {locations.map(location => (
                          <FormGroup check key={location} className="mb-2">
                            <Label check className="d-flex align-items-center">
                              <Input
                                type="radio"
                                name="location"
                                checked={filters.location === location}
                                onChange={() => setFilters(prev => ({ ...prev, location }))}
                                className="me-2"
                              />
                              <span style={{ fontSize: '13px', color: maazColors.dark }}>
                                {location} <Badge pill className="ms-1" style={{ 
                                  backgroundColor: `${maazColors.primary}15`,
                                  color: maazColors.primary,
                                  fontSize: '10px'
                                }}>
                                  {jobs.filter(j => j.location === location).length}
                                </Badge>
                              </span>
                            </Label>
                          </FormGroup>
                        ))}
                      </div>
                    </Collapse>
                  </div>

                  {/* Job Type Filter */}
                  <div className="mb-4">
                    <div 
                      className="d-flex justify-content-between align-items-center mb-2 cursor-pointer"
                      onClick={() => toggleFilterSection('jobType')}
                    >
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '14px', color: maazColors.dark }}>
                        Job Type
                      </h6>
                      <i className={`ri-arrow-${expandedFilters.jobType ? 'up' : 'down'}-s-line`}></i>
                    </div>
                    <Collapse isOpen={expandedFilters.jobType}>
                      {jobTypes.map(type => (
                        <FormGroup check key={type} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="radio"
                              name="jobType"
                              checked={filters.jobType === type}
                              onChange={() => setFilters(prev => ({ ...prev, jobType: type }))}
                              className="me-2"
                            />
                            <span style={{ fontSize: '13px', color: maazColors.dark }}>
                              {type}
                            </span>
                          </Label>
                        </FormGroup>
                      ))}
                    </Collapse>
                  </div>

                  {/* Experience Filter */}
                  <div className="mb-4">
                    <div 
                      className="d-flex justify-content-between align-items-center mb-2 cursor-pointer"
                      onClick={() => toggleFilterSection('experience')}
                    >
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '14px', color: maazColors.dark }}>
                        Experience
                      </h6>
                      <i className={`ri-arrow-${expandedFilters.experience ? 'up' : 'down'}-s-line`}></i>
                    </div>
                    <Collapse isOpen={expandedFilters.experience}>
                      {experienceRanges.map(range => (
                        <FormGroup check key={range.value} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.experience.includes(range.value)}
                              onChange={() => handleArrayFilterChange('experience', range.value)}
                              className="me-2"
                            />
                            <span style={{ fontSize: '13px', color: maazColors.dark }}>
                              {range.label}
                            </span>
                          </Label>
                        </FormGroup>
                      ))}
                    </Collapse>
                  </div>

                  {/* Salary Filter */}
                  <div className="mb-4">
                    <div 
                      className="d-flex justify-content-between align-items-center mb-2 cursor-pointer"
                      onClick={() => toggleFilterSection('salary')}
                    >
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '14px', color: maazColors.dark }}>
                        Salary Range
                      </h6>
                      <i className={`ri-arrow-${expandedFilters.salary ? 'up' : 'down'}-s-line`}></i>
                    </div>
                    <Collapse isOpen={expandedFilters.salary}>
                      {salaryRanges.map(range => (
                        <FormGroup check key={range.value} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.salary.includes(range.value)}
                              onChange={() => handleArrayFilterChange('salary', range.value)}
                              className="me-2"
                            />
                            <span style={{ fontSize: '13px', color: maazColors.dark }}>
                              {range.label}
                            </span>
                          </Label>
                        </FormGroup>
                      ))}
                    </Collapse>
                  </div>

                  {/* Work Mode Filter */}
                  <div className="mb-4">
                    <div 
                      className="d-flex justify-content-between align-items-center mb-2 cursor-pointer"
                      onClick={() => toggleFilterSection('workMode')}
                    >
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '14px', color: maazColors.dark }}>
                        Work Mode
                      </h6>
                      <i className={`ri-arrow-${expandedFilters.workMode ? 'up' : 'down'}-s-line`}></i>
                    </div>
                    <Collapse isOpen={expandedFilters.workMode}>
                      {workModes.map(mode => (
                        <FormGroup check key={mode} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.workMode.includes(mode)}
                              onChange={() => handleArrayFilterChange('workMode', mode)}
                              className="me-2"
                            />
                            <span style={{ fontSize: '13px', color: maazColors.dark }}>
                              {mode}
                            </span>
                          </Label>
                        </FormGroup>
                      ))}
                    </Collapse>
                  </div>

                  {/* Company Size Filter */}
                  <div className="mb-4">
                    <div 
                      className="d-flex justify-content-between align-items-center mb-2 cursor-pointer"
                      onClick={() => toggleFilterSection('company')}
                    >
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '14px', color: maazColors.dark }}>
                        Company Size
                      </h6>
                      <i className={`ri-arrow-${expandedFilters.company ? 'up' : 'down'}-s-line`}></i>
                    </div>
                    <Collapse isOpen={expandedFilters.company}>
                      {companySizes.map(size => (
                        <FormGroup check key={size} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.companySize.includes(size)}
                              onChange={() => handleArrayFilterChange('companySize', size)}
                              className="me-2"
                            />
                            <span style={{ fontSize: '13px', color: maazColors.dark }}>
                              {size} Employees
                            </span>
                          </Label>
                        </FormGroup>
                      ))}
                    </Collapse>
                  </div>

                  {/* Special Filters */}
                  <div className="mb-4">
                    <h6 className="fw-semibold mb-3" style={{ fontSize: '14px', color: maazColors.dark }}>
                      Special Filters
                    </h6>
                    <FormGroup check className="mb-2">
                      <Label check className="d-flex align-items-center">
                        <Input
                          type="checkbox"
                          name="verifiedOnly"
                          checked={filters.verifiedOnly}
                          onChange={handleFilterChange}
                          className="me-2"
                        />
                        <span style={{ fontSize: '13px', color: maazColors.dark }}>
                          Verified Companies Only
                        </span>
                      </Label>
                    </FormGroup>
                    <FormGroup check>
                      <Label check className="d-flex align-items-center">
                        <Input
                          type="checkbox"
                          name="urgentOnly"
                          checked={filters.urgentOnly}
                          onChange={handleFilterChange}
                          className="me-2"
                        />
                        <span style={{ fontSize: '13px', color: maazColors.dark }}>
                          Urgent Hiring
                        </span>
                      </Label>
                    </FormGroup>
                  </div>
                </CardBody>
              </Card>
            </Col>

            {/* Main Content - Job Listings */}
            <Col lg={9}>
              {/* Results Header */}
              <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                <CardBody className="p-3">
                  <Row className="align-items-center">
                    <Col md={6} className="mb-3 mb-md-0">
                      <div>
                        <h6 className="fw-bold mb-0" style={{ color: maazColors.dark }}>
                          {sortedJobs.length} Jobs Found
                        </h6>
                        <small className="text-muted">
                          {filters.location ? `in ${filters.location}` : 'across Pakistan'}
                          {activeFiltersCount > 0 && ` • ${activeFiltersCount} filter(s) active`}
                        </small>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="d-flex justify-content-md-end align-items-center gap-3">
                        {/* View Toggle */}
                        <div className="btn-group" role="group">
                          <button
                            type="button"
                            className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-light'}`}
                            onClick={() => setViewMode('grid')}
                            style={{
                              border: `1px solid ${maazColors.border}`,
                              borderRight: 'none',
                              borderRadius: '6px 0 0 6px'
                            }}
                          >
                            <i className="ri-grid-fill"></i>
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-light'}`}
                            onClick={() => setViewMode('list')}
                            style={{
                              border: `1px solid ${maazColors.border}`,
                              borderRadius: '0 6px 6px 0'
                            }}
                          >
                            <i className="ri-list-check"></i>
                          </button>
                        </div>

                        {/* Sort Dropdown */}
                        <Dropdown isOpen={dropdownOpen} toggle={() => setDropdownOpen(!dropdownOpen)}>
                          <DropdownToggle 
                            caret
                            size="sm"
                            style={{
                              backgroundColor: maazColors.white,
                              border: `1px solid ${maazColors.border}`,
                              color: maazColors.dark,
                              borderRadius: '6px',
                              padding: '6px 12px'
                            }}
                          >
                            <i className="ri-sort-desc me-2"></i>
                            Sort: {sortBy === 'newest' ? 'Newest' : 
                                   sortBy === 'salary-high' ? 'Salary: High to Low' : 
                                   sortBy === 'salary-low' ? 'Salary: Low to High' : 
                                   'Most Popular'}
                          </DropdownToggle>
                          <DropdownMenu style={{ minWidth: '200px' }}>
                            <DropdownItem onClick={() => handleSortChange('newest')}>
                              Newest First
                            </DropdownItem>
                            <DropdownItem onClick={() => handleSortChange('salary-high')}>
                              Salary: High to Low
                            </DropdownItem>
                            <DropdownItem onClick={() => handleSortChange('salary-low')}>
                              Salary: Low to High
                            </DropdownItem>
                            <DropdownItem onClick={() => handleSortChange('popular')}>
                              Most Popular
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </div>
                    </Col>
                  </Row>
                </CardBody>
              </Card>

              {/* Active Filters Display */}
              {activeFiltersCount > 0 && (
                <div className="mb-4">
                  <div className="d-flex flex-wrap gap-2">
                    {filters.location && (
                      <Badge style={{
                        backgroundColor: `${maazColors.primary}15`,
                        color: maazColors.primary,
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontWeight: '500',
                        fontSize: '13px'
                      }}>
                        Location: {filters.location}
                        <button 
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setFilters(prev => ({ ...prev, location: '' }))}
                          style={{ color: maazColors.primary }}
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </Badge>
                    )}
                    {filters.jobType && (
                      <Badge style={{
                        backgroundColor: `${maazColors.accent}15`,
                        color: maazColors.primary,
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontWeight: '500',
                        fontSize: '13px'
                      }}>
                        Job Type: {filters.jobType}
                        <button 
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setFilters(prev => ({ ...prev, jobType: '' }))}
                          style={{ color: maazColors.primary }}
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </Badge>
                    )}
                    {filters.verifiedOnly && (
                      <Badge style={{
                        backgroundColor: `${maazColors.success}15`,
                        color: maazColors.success,
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontWeight: '500',
                        fontSize: '13px'
                      }}>
                        Verified Only
                        <button 
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setFilters(prev => ({ ...prev, verifiedOnly: false }))}
                          style={{ color: maazColors.success }}
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </Badge>
                    )}
                    {filters.urgentOnly && (
                      <Badge style={{
                        backgroundColor: `${maazColors.danger}15`,
                        color: maazColors.danger,
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontWeight: '500',
                        fontSize: '13px'
                      }}>
                        Urgent Hiring
                        <button 
                          className="btn btn-link p-0 ms-2"
                          onClick={() => setFilters(prev => ({ ...prev, urgentOnly: false }))}
                          style={{ color: maazColors.danger }}
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </Badge>
                    )}
                    {/* Add more filter badges as needed */}
                  </div>
                </div>
              )}

              {/* Job Listings */}
              <Row className="g-4">
                {sortedJobs.length > 0 ? (
                  sortedJobs.map((job) => (
                    <Col key={job.id} lg={viewMode === 'grid' ? 6 : 12}>
                      <Card 
                        className="border-0 shadow-sm h-100" 
                        style={{
                          borderRadius: '12px',
                          border: job.urgent ? `2px solid ${maazColors.danger}` : `1px solid ${maazColors.border}`,
                          transition: 'all 0.3s ease',
                          cursor: 'pointer'
                        }}
                        onClick={() => handleJobClick(job.id)}
                      >
                        <CardBody className="p-3">
                          <div className="d-flex align-items-start justify-content-between">
                            <div className="flex-grow-1">
                              <div className="d-flex align-items-start justify-content-between mb-2">
                                <div>
                                  {/* Job Type Badge */}
                                  <Badge 
                                    className="mb-2" 
                                    style={{
                                      backgroundColor: `${maazColors.primary}15`,
                                      color: maazColors.primary,
                                      fontWeight: '500',
                                      padding: '4px 10px',
                                      borderRadius: '20px',
                                      fontSize: '12px'
                                    }}
                                  >
                                    {job.type}
                                  </Badge>
                                  
                                  {/* Urgent Badge */}
                                  {job.urgent && (
                                    <Badge 
                                      className="ms-2"
                                      style={{
                                        backgroundColor: `${maazColors.danger}15`,
                                        color: maazColors.danger,
                                        fontWeight: '500',
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px'
                                      }}
                                    >
                                      <i className="ri-alarm-warning-line me-1"></i> Urgent
                                    </Badge>
                                  )}
                                </div>
                                
                                {/* Verified Badge */}
                                {job.verified && (
                                  <Badge style={{
                                    backgroundColor: `${maazColors.success}15`,
                                    color: maazColors.success,
                                    fontWeight: '500',
                                    padding: '4px 10px',
                                    borderRadius: '20px',
                                    fontSize: '12px'
                                  }}>
                                    <i className="ri-checkbox-circle-line me-1"></i> Verified
                                  </Badge>
                                )}
                              </div>
                              
                              {/* Job Title */}
                              <h6 className="mb-1" style={{ color: maazColors.dark, fontSize: '16px' }}>
                                {job.title}
                              </h6>
                              
                              {/* Company Info */}
                              <div className="d-flex align-items-center mb-2">
                                <div className="me-2" style={{
                                  width: '32px',
                                  height: '32px',
                                  backgroundColor: `${maazColors.primary}10`,
                                  borderRadius: '8px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}>
                                  <span style={{
                                    color: maazColors.primary,
                                    fontWeight: 'bold',
                                    fontSize: '12px'
                                  }}>
                                    {job.company.charAt(0)}
                                  </span>
                                </div>
                                <div>
                                  <p className="mb-0 fw-medium" style={{ color: maazColors.dark, fontSize: '14px' }}>
                                    {job.company}
                                  </p>
                                  <small className="text-muted" style={{ fontSize: '12px' }}>
                                    <i className="ri-time-line me-1"></i> {job.posted} • 
                                    <i className="ri-eye-line ms-2 me-1"></i> {job.views} views • 
                                    <i className="ri-user-line ms-2 me-1"></i> {job.applications} applicants
                                  </small>
                                </div>
                              </div>
                              
                              {/* Location & Salary & Experience */}
                              <div className="d-flex flex-wrap gap-3 mb-3">
                                <div className="d-flex align-items-center">
                                  <i className="ri-map-pin-2-line me-2" style={{ color: maazColors.primary, fontSize: '14px' }}></i>
                                  <span style={{ color: maazColors.light, fontSize: '13px' }}>{job.location}</span>
                                </div>
                                <div className="d-flex align-items-center">
                                  <i className="ri-money-dollar-circle-line me-2" style={{ color: maazColors.primary, fontSize: '14px' }}></i>
                                  <span style={{ color: maazColors.light, fontSize: '13px' }}>{job.salary}</span>
                                </div>
                                <div className="d-flex align-items-center">
                                  <i className="ri-briefcase-line me-2" style={{ color: maazColors.primary, fontSize: '14px' }}></i>
                                  <span style={{ color: maazColors.light, fontSize: '13px' }}>{job.experience}</span>
                                </div>
                                <div className="d-flex align-items-center">
                                  <i className="ri-building-2-line me-2" style={{ color: maazColors.primary, fontSize: '14px' }}></i>
                                  <span style={{ color: maazColors.light, fontSize: '13px' }}>{job.workMode}</span>
                                </div>
                              </div>
                              
                              {/* Skills */}
                              <div className="d-flex flex-wrap gap-2 mb-3">
                                {job.skills.slice(0, 4).map((skill, index) => (
                                  <span 
                                    key={index}
                                    style={{
                                      backgroundColor: '#F1F5F9',
                                      color: maazColors.dark,
                                      padding: '4px 10px',
                                      borderRadius: '20px',
                                      fontSize: '12px',
                                      fontWeight: '500'
                                    }}
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {job.skills.length > 4 && (
                                  <span style={{
                                    backgroundColor: '#F1F5F9',
                                    color: maazColors.dark,
                                    padding: '4px 10px',
                                    borderRadius: '20px',
                                    fontSize: '12px',
                                    fontWeight: '500'
                                  }}>
                                    +{job.skills.length - 4} more
                                  </span>
                                )}
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="d-flex align-items-center justify-content-between">
                                <Button 
                                  size="sm"
                                  style={{
                                    backgroundColor: maazColors.primary,
                                    borderColor: maazColors.primary,
                                    borderRadius: '6px',
                                    fontWeight: '600',
                                    padding: '6px 16px',
                                    fontSize: '14px'
                                  }}
                                  onClick={(e) => handleApplyClick(job.id, e)}
                                >
                                  Apply Now
                                </Button>
                                
                                <div className="d-flex gap-2">
                                  <button 
                                    className="btn btn-link p-0"
                                    style={{ color: bookmarkedJobs.includes(job.id) ? maazColors.primary : maazColors.light }}
                                    onClick={(e) => toggleBookmark(job.id, e)}
                                  >
                                    <i className={`ri-bookmark${bookmarkedJobs.includes(job.id) ? '-fill' : '-line'} fs-16`}></i>
                                  </button>
                                  <button 
                                    className="btn btn-link p-0"
                                    style={{ color: maazColors.light }}
                                  >
                                    <i className="ri-share-line fs-16"></i>
                                  </button>
                                </div>
                              </div>
                            </div>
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
                    <h5 style={{ color: maazColors.dark, marginBottom: '10px' }}>
                      No jobs found
                    </h5>
                    <p style={{ color: maazColors.light, marginBottom: '20px' }}>
                      Try adjusting your filters or search terms
                    </p>
                    <Button 
                      onClick={clearAllFilters}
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
                <Row className="mt-4">
                  <Col className="text-center">
                    <div className="d-flex justify-content-center gap-2">
                      <Button 
                        size="sm"
                        disabled
                        style={{
                          backgroundColor: 'transparent',
                          border: `1px solid ${maazColors.border}`,
                          color: maazColors.light,
                          borderRadius: '6px',
                          fontWeight: '600',
                          padding: '8px 16px'
                        }}
                      >
                        <i className="ri-arrow-left-s-line"></i> Previous
                      </Button>
                      {[1, 2, 3].map(page => (
                        <Button 
                          key={page}
                          size="sm"
                          style={{
                            backgroundColor: page === 1 ? maazColors.primary : 'transparent',
                            border: `1px solid ${page === 1 ? maazColors.primary : maazColors.border}`,
                            color: page === 1 ? maazColors.white : maazColors.dark,
                            borderRadius: '6px',
                            fontWeight: '600',
                            padding: '8px 16px'
                          }}
                        >
                          {page}
                        </Button>
                      ))}
                      <Button 
                        size="sm"
                        style={{
                          backgroundColor: 'transparent',
                          border: `1px solid ${maazColors.primary}`,
                          color: maazColors.primary,
                          borderRadius: '6px',
                          fontWeight: '600',
                          padding: '8px 16px'
                        }}
                      >
                        Next <i className="ri-arrow-right-s-line"></i>
                      </Button>
                    </div>
                  </Col>
                </Row>
              )}

              {/* Stats Section */}
              <Row className="mt-5">
                <Col>
                  <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                    <CardBody className="p-4">
                      <Row className="text-center">
                        <Col md={3} className="mb-3 mb-md-0">
                          <div>
                            <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                              {jobs.length}+
                            </h2>
                            <p className="mb-0" style={{ color: maazColors.light, fontSize: '14px' }}>Total Jobs</p>
                          </div>
                        </Col>
                        <Col md={3} className="mb-3 mb-md-0">
                          <div>
                            <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                              {jobs.filter(j => j.location === 'Sargodha').length}+
                            </h2>
                            <p className="mb-0" style={{ color: maazColors.light, fontSize: '14px' }}>Jobs in Sargodha</p>
                          </div>
                        </Col>
                        <Col md={3} className="mb-3 mb-md-0">
                          <div>
                            <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                              {jobs.filter(j => j.type === 'Remote').length}+
                            </h2>
                            <p className="mb-0" style={{ color: maazColors.light, fontSize: '14px' }}>Remote Jobs</p>
                          </div>
                        </Col>
                        <Col md={3}>
                          <div>
                            <h2 className="fw-bold mb-1" style={{ color: maazColors.primary }}>
                              {[...new Set(jobs.map(j => j.company))].length}+
                            </h2>
                            <p className="mb-0" style={{ color: maazColors.light, fontSize: '14px' }}>Companies</p>
                          </div>
                        </Col>
                      </Row>
                    </CardBody>
                  </Card>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default AllJobsPage;