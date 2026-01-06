import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardBody,
  Col,
  Row,
  Form,
  Input,
  Badge,
  Button,
  FormGroup,
  Label,
  Offcanvas,
  OffcanvasHeader,
  OffcanvasBody
} from "reactstrap";
import BreadCrumb from "../../../Components/Common/BreadCrumb";

// Job data (same as before)
const jobGrid = [
  {
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    companyLogo: "",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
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
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    companyLogo: "",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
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
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    companyLogo: "",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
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
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    companyLogo: "",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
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
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    companyLogo: "",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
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
    id: 1,
    jobTitle: "Full Stack Developer",
    companyName: "Maaz Informatics",
    location: "Sargodha",
    postDate: "2 days ago",
    description: "Looking for experienced developer with React & Node.js skills.",
    companyLogo: "",
    requirement: ["Full Time", "3-5 years"],
    salary: "PKR 80,000 - 120,000",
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
  // ... rest of job data remains the same
];

// Filter options (same as before)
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
const categories = ["Web Development", "Mobile Development", "Backend Development", "Design", "Testing", "DevOps", "Data Science", "IT Support"];

const AllJobsPage = () => {
  const [jobs] = useState(jobGrid);
  const [filters, setFilters] = useState({
    locations: [],
    jobTypes: [],
    categories: [],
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
  const [viewMode, setViewMode] = useState('grid');
  const [showFilterSidebar, setShowFilterSidebar] = useState(false);
  const navigate = useNavigate();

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

  // Handle array filter changes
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

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      locations: [],
      jobTypes: [],
      categories: [],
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
      job.jobTitle.toLowerCase().includes(filters.search.toLowerCase()) ||
      job.companyName.toLowerCase().includes(filters.search.toLowerCase()) ||
      job.description.toLowerCase().includes(filters.search.toLowerCase());

    // Location filter
    const locationMatch = filters.locations.length === 0 || 
      filters.locations.includes(job.location);

    // Job type filter
    const jobTypeMatch = filters.jobTypes.length === 0 || 
      filters.jobTypes.includes(job.requirement[0]);

    // Category filter
    const categoryMatch = filters.categories.length === 0 || 
      filters.categories.includes(job.category);

    // Experience filter
    const experienceMatch = filters.experience.length === 0 || 
      filters.experience.includes(job.experience);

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
      return new Date(b.postDate) - new Date(a.postDate);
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
  const jobTypes = [...new Set(jobs.map(job => job.requirement[0]))];
  const experienceOptions = [...new Set(jobs.map(job => job.experience))];
  const educationOptions = [...new Set(jobs.map(job => job.education))];

  // Count active filters
  const activeFiltersCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (Array.isArray(value)) {
      return count + value.length;
    } else if (typeof value === 'boolean' && value) {
      return count + 1;
    } else if (typeof value === 'string' && value) {
      return count + 1;
    }
    return count;
  }, 0);

  document.title = "All Jobs | Job Portal";

  return (
    <React.Fragment>
      <div className="page-content">
        <div className="container-fluid">
          <BreadCrumb title="All IT Jobs" pageTitle="Jobs" />
          
          {/* Search and Filter Bar */}
          <Row>
            <Col lg={12}>
              <Card>
                <CardBody className="bg-soft-light">
                  <Form>
                    <Row className="g-3">
                      <Col xxl={5} sm={12}>
                        <div className="search-box">
                          <Input
                            type="text"
                            className="form-control search bg-light border-light"
                            id="searchJob"
                            autoComplete="off"
                            placeholder="Search for jobs, companies or skills..."
                            value={filters.search}
                            onChange={handleSearchChange}
                          />
                          <i className="ri-search-line search-icon"></i>
                        </div>
                      </Col>

                      <Col xxl={2} sm={4}>
                        <div className="input-light">
                          <select
                            className="form-control"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                          >
                            <option value="newest">Newest First</option>
                            <option value="salary-high">Salary: High to Low</option>
                            <option value="salary-low">Salary: Low to High</option>
                            <option value="popular">Most Popular</option>
                          </select>
                        </div>
                      </Col>

                      <Col xxl={2} sm={4}>
                        <div className="input-light">
                          <select
                            className="form-control"
                            value={viewMode}
                            onChange={(e) => setViewMode(e.target.value)}
                          >
                            <option value="grid">Grid View</option>
                            <option value="list">List View</option>
                          </select>
                        </div>
                      </Col>

                      <Col xxl={3} sm={4}>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-primary w-100"
                            onClick={() => setShowFilterSidebar(!showFilterSidebar)}
                          >
                            <i className="ri-equalizer-fill me-1 align-bottom"></i>
                            Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                          </button>
                          {activeFiltersCount > 0 && (
                            <button
                              type="button"
                              className="btn btn-light w-50"
                              onClick={clearAllFilters}
                            >
                              <i className="ri-refresh-line"></i>
                            </button>
                          )}
                        </div>
                      </Col>
                    </Row>
                  </Form>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Filter Sidebar */}
          <Offcanvas
            isOpen={showFilterSidebar}
            toggle={() => setShowFilterSidebar(!showFilterSidebar)}
            direction="end"
            className="filter-sidebar"
            style={{ width: '350px' }}
          >
            <OffcanvasHeader toggle={() => setShowFilterSidebar(false)}>
              <h5 className="mb-0">
                <i className="ri-filter-3-line me-2"></i>
                Filters
                {activeFiltersCount > 0 && (
                  <Badge color="primary" className="ms-2">
                    {activeFiltersCount}
                  </Badge>
                )}
              </h5>
            </OffcanvasHeader>
            <OffcanvasBody className="p-0">
              <div style={{ height: 'calc(100vh - 60px)', overflowY: 'auto' }}>
                <div className="p-3">
                  {/* Clear All Button */}
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0">All Filters</h6>
                    {activeFiltersCount > 0 && (
                      <Button color="link" size="sm" onClick={clearAllFilters} className="text-decoration-none">
                        <i className="ri-refresh-line me-1"></i> Clear All
                      </Button>
                    )}
                  </div>

                  {/* Location Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-map-pin-line me-2"></i> Location
                    </h6>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {locations.map(location => (
                        <FormGroup check key={location} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.locations.includes(location)}
                              onChange={() => handleArrayFilterChange('locations', location)}
                              className="me-2"
                            />
                            <span className="fs-13">{location}</span>
                          </Label>
                        </FormGroup>
                      ))}
                    </div>
                  </div>

                  {/* Job Type Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-time-line me-2"></i> Job Type
                    </h6>
                    {jobTypes.map(type => (
                      <FormGroup check key={type} className="mb-2">
                        <Label check className="d-flex align-items-center">
                          <Input
                            type="checkbox"
                            checked={filters.jobTypes.includes(type)}
                            onChange={() => handleArrayFilterChange('jobTypes', type)}
                            className="me-2"
                          />
                          <span className="fs-13">{type}</span>
                        </Label>
                      </FormGroup>
                    ))}
                  </div>

                  {/* Category Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-briefcase-line me-2"></i> Category
                    </h6>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {categories.map(category => (
                        <FormGroup check key={category} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.categories.includes(category)}
                              onChange={() => handleArrayFilterChange('categories', category)}
                              className="me-2"
                            />
                            <span className="fs-13">{category}</span>
                          </Label>
                        </FormGroup>
                      ))}
                    </div>
                  </div>

                  {/* Salary Range Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-money-dollar-circle-line me-2"></i> Salary Range
                    </h6>
                    {salaryRanges.map(range => (
                      <FormGroup check key={range.value} className="mb-2">
                        <Label check className="d-flex align-items-center">
                          <Input
                            type="checkbox"
                            checked={filters.salary.includes(range.value)}
                            onChange={() => handleArrayFilterChange('salary', range.value)}
                            className="me-2"
                          />
                          <span className="fs-13">{range.label}</span>
                        </Label>
                      </FormGroup>
                    ))}
                  </div>

                  {/* Work Mode Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-home-office-line me-2"></i> Work Mode
                    </h6>
                    {workModes.map(mode => (
                      <FormGroup check key={mode} className="mb-2">
                        <Label check className="d-flex align-items-center">
                          <Input
                            type="checkbox"
                            checked={filters.workMode.includes(mode)}
                            onChange={() => handleArrayFilterChange('workMode', mode)}
                            className="me-2"
                          />
                          <span className="fs-13">{mode}</span>
                        </Label>
                      </FormGroup>
                    ))}
                  </div>

                  {/* Education Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-graduation-cap-line me-2"></i> Education
                    </h6>
                    <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                      {educationOptions.map(edu => (
                        <FormGroup check key={edu} className="mb-2">
                          <Label check className="d-flex align-items-center">
                            <Input
                              type="checkbox"
                              checked={filters.education.includes(edu)}
                              onChange={() => handleArrayFilterChange('education', edu)}
                              className="me-2"
                            />
                            <span className="fs-13">{edu}</span>
                          </Label>
                        </FormGroup>
                      ))}
                    </div>
                  </div>

                  {/* Company Size Filter */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-building-2-line me-2"></i> Company Size
                    </h6>
                    {companySizes.map(size => (
                      <FormGroup check key={size} className="mb-2">
                        <Label check className="d-flex align-items-center">
                          <Input
                            type="checkbox"
                            checked={filters.companySize.includes(size)}
                            onChange={() => handleArrayFilterChange('companySize', size)}
                            className="me-2"
                          />
                          <span className="fs-13">{size} Employees</span>
                        </Label>
                      </FormGroup>
                    ))}
                  </div>

                  {/* Special Filters */}
                  <div className="mb-4">
                    <h6 className="mb-3 fs-14 fw-semibold">
                      <i className="ri-star-line me-2"></i> Special Filters
                    </h6>
                    <FormGroup check className="mb-3">
                      <Label check className="d-flex align-items-center">
                        <Input
                          type="checkbox"
                          checked={filters.verifiedOnly}
                          onChange={(e) => setFilters(prev => ({ ...prev, verifiedOnly: e.target.checked }))}
                          className="me-2"
                        />
                        <span className="fs-13">Verified Companies Only</span>
                      </Label>
                    </FormGroup>
                    <FormGroup check>
                      <Label check className="d-flex align-items-center">
                        <Input
                          type="checkbox"
                          checked={filters.urgentOnly}
                          onChange={(e) => setFilters(prev => ({ ...prev, urgentOnly: e.target.checked }))}
                          className="me-2"
                        />
                        <span className="fs-13">Urgent Hiring</span>
                      </Label>
                    </FormGroup>
                  </div>

                  {/* Apply Filters Button */}
                  <div className="mt-4 pt-3 border-top">
                    <Button 
                      color="primary" 
                      className="w-100"
                      onClick={() => setShowFilterSidebar(false)}
                    >
                      <i className="ri-check-line me-1"></i> Apply Filters
                    </Button>
                  </div>
                </div>
              </div>
            </OffcanvasBody>
          </Offcanvas>

          {/* Results Header */}
          <Row className="mb-4">
            <Col lg={12}>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <p className="text-muted fs-14 mb-0">
                    Showing <span className="fw-semibold">{sortedJobs.length}</span> of <span className="fw-semibold">{jobs.length}</span> jobs
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <div className="d-flex gap-2">
                    {activeFiltersCount > 0 && (
                      <Button color="light" size="sm" onClick={clearAllFilters}>
                        <i className="ri-refresh-line me-1"></i> Clear Filters
                      </Button>
                    )}
                    <Button 
                      color="light" 
                      size="sm" 
                      onClick={() => setShowFilterSidebar(true)}
                    >
                      <i className="ri-equalizer-line me-1"></i> Filter Options
                    </Button>
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* Job Listings (same as before) */}
          <Row id="job-list">
            {sortedJobs.map((item, key) => (
              <Col lg={viewMode === 'grid' ? 4 : 12} md={6} key={key}>
                <Card className="job-card">
                  <CardBody>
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
                          <Link to={`/job-landing/alljobs/job-details/:id`} className="btn btn-soft-success w-100">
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

          {/* No Results State (same as before) */}
          {sortedJobs.length === 0 && (
            <Row>
              <Col lg={12}>
                <Card>
                  <CardBody className="text-center py-5">
                    <div className="avatar-lg mx-auto mb-4">
                      <div className="avatar-title bg-soft-primary text-primary rounded-circle fs-24">
                        <i className="ri-search-line"></i>
                      </div>
                    </div>
                    <h5 className="mb-2">No jobs found</h5>
                    <p className="text-muted mb-4">
                      Try adjusting your filters or search terms
                    </p>
                    <Button color="primary" onClick={clearAllFilters}>
                      <i className="ri-refresh-line me-1"></i> Clear All Filters
                    </Button>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}

          {/* Stats Section (same as before) */}
          <Row className="mt-5">
            <Col lg={12}>
              <Card className="bg-soft-primary border-0">
                <CardBody className="p-4">
                  <Row className="text-center">
                    <Col md={3} className="mb-3 mb-md-0">
                      <div>
                        <h2 className="fw-bold mb-1 text-primary">{jobs.length}+</h2>
                        <p className="text-muted mb-0">Total Jobs</p>
                      </div>
                    </Col>
                    <Col md={3} className="mb-3 mb-md-0">
                      <div>
                        <h2 className="fw-bold mb-1 text-primary">
                          {jobs.filter(j => j.location === 'Sargodha').length}+
                        </h2>
                        <p className="text-muted mb-0">Jobs in Sargodha</p>
                      </div>
                    </Col>
                    <Col md={3} className="mb-3 mb-md-0">
                      <div>
                        <h2 className="fw-bold mb-1 text-primary">
                          {jobs.filter(j => j.workMode === 'Remote').length}+
                        </h2>
                        <p className="text-muted mb-0">Remote Jobs</p>
                      </div>
                    </Col>
                    <Col md={3}>
                      <div>
                        <h2 className="fw-bold mb-1 text-primary">
                          {[...new Set(jobs.map(j => j.companyName))].length}+
                        </h2>
                        <p className="text-muted mb-0">Companies</p>
                      </div>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      </div>
    </React.Fragment>
  );
};

export default AllJobsPage;