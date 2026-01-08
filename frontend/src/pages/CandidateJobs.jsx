import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaSearch, FaFilter, FaMapMarkerAlt, FaClock, FaDollarSign,
  FaBuilding, FaBookmark, FaEye, FaHeart, FaRegHeart, FaTimes,
  FaChevronDown, FaChevronUp, FaSlidersH, FaCheck
} from 'react-icons/fa';
import { getJobs, mockData } from '../data/mockData';

const CandidateJobs = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    categories: [],
    locations: [],
    jobTypes: [],
    salaryRanges: [],
    experienceLevels: [],
    companySizes: [],
    postedWithin: [],
    workModes: []
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage] = useState(10);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [sortBy, setSortBy] = useState('recent');
  const [showFilterSidebar, setShowFilterSidebar] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    location: true,
    jobType: true,
    salary: true,
    experience: false,
    company: false,
    posted: false,
    workMode: false
  });

  useEffect(() => {
    // Load all jobs
    const allJobs = getJobs();
    
    // Enhance jobs with additional data
    const enhancedJobs = allJobs.map(job => {
      const category = mockData.job_categories.find(cat => cat.id === job.category_id);
      const location = mockData.locations.find(loc => loc.id === job.location_id);
      const client = mockData.clients.find(client => client.id === job.client_id);
      
      return {
        ...job,
        category_name: category?.name || 'General',
        location_name: location ? `${location.city}, ${location.state}` : 'Remote',
        company_name: client?.company_name || 'Company'
      };
    });
    
    setJobs(enhancedJobs);
    setFilteredJobs(enhancedJobs);
  }, []);

  useEffect(() => {
    // Apply filters and search
    let filtered = jobs;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.requirements.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filters.categories.length > 0) {
      filtered = filtered.filter(job => filters.categories.includes(job.category_name));
    }

    // Location filter
    if (filters.locations.length > 0) {
      filtered = filtered.filter(job => 
        filters.locations.some(location => job.location_name.includes(location))
      );
    }

    // Job type filter
    if (filters.jobTypes.length > 0) {
      filtered = filtered.filter(job => filters.jobTypes.includes(job.job_type));
    }

    // Salary range filter
    if (filters.salaryRanges.length > 0) {
      filtered = filtered.filter(job => {
        return filters.salaryRanges.some(range => {
          const [min, max] = range.split('-').map(Number);
          return job.salary_min >= min && (max === 999999 ? true : job.salary_max <= max);
        });
      });
    }

    // Experience level filter
    if (filters.experienceLevels.length > 0) {
      filtered = filtered.filter(job => 
        filters.experienceLevels.some(level => 
          job.requirements.toLowerCase().includes(level.toLowerCase())
        )
      );
    }

    // Posted within filter
    if (filters.postedWithin.length > 0) {
      filtered = filtered.filter(job => {
        return filters.postedWithin.some(period => {
          const days = parseInt(period);
          const cutoffDate = new Date();
          cutoffDate.setDate(cutoffDate.getDate() - days);
          return new Date(job.posted_at) >= cutoffDate;
        });
      });
    }

    // Work mode filter
    if (filters.workModes.length > 0) {
      // For demo purposes, we'll randomly assign work modes to jobs
      filtered = filtered.filter((job, index) => {
        const workModes = ['Remote', 'On-site', 'Hybrid'];
        const jobWorkMode = workModes[index % 3];
        return filters.workModes.includes(jobWorkMode);
      });
    }

    setFilteredJobs(filtered);
  }, [searchTerm, filters, jobs]);

  const toggleSaveJob = (jobId) => {
    setSavedJobs(prev => {
      const newSaved = new Set(prev);
      if (newSaved.has(jobId)) {
        newSaved.delete(jobId);
      } else {
        newSaved.add(jobId);
      }
      return newSaved;
    });
  };

  const handleViewDetails = (jobId) => {
    navigate(`/candidate/jobs/${jobId}`);
  };

  const toggleFilterSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleFilterChange = (filterType, value, checked) => {
    setFilters(prev => {
      const currentValues = prev[filterType] || [];
      if (checked) {
        return {
          ...prev,
          [filterType]: [...currentValues, value]
        };
      } else {
        return {
          ...prev,
          [filterType]: currentValues.filter(item => item !== value)
        };
      }
    });
  };

  const clearAllFilters = () => {
    setFilters({
      categories: [],
      locations: [],
      jobTypes: [],
      salaryRanges: [],
      experienceLevels: [],
      companySizes: [],
      postedWithin: [],
      workModes: []
    });
    setSearchTerm('');
  };

  const getJobTypeColor = (type) => {
    switch (type) {
      case 'full-time': return 'bg-green-100 text-green-800';
      case 'part-time': return 'bg-blue-100 text-blue-800';
      case 'contract': return 'bg-purple-100 text-purple-800';
      case 'internship': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleApplyJob = async (jobId) => {
    try {
      // Check if already applied
      const existingApplication = mockData.job_applications.find(app => 
        app.job_id === jobId && app.candidate_id === user.id
      );
      
      if (existingApplication) {
        error('You have already applied to this job');
        return;
      }

      // Create new application
      const newApplication = {
        id: Date.now(),
        job_id: jobId,
        candidate_id: user.id,
        status: 'applied',
        cover_letter: '',
        applied_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Add to mock data
      mockData.job_applications.push(newApplication);
      
      success('Application submitted successfully!');
      
      // Navigate to applications page
      navigate('/candidate/applications');
    } catch (err) {
      error('Failed to submit application. Please try again.');
    }
  };

  // Pagination calculations
  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = [...new Set(jobs.map(job => job.category_name))];
  const locations = [...new Set(jobs.map(job => job.location_name))];

  const renderFilterSidebar = () => (
    <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
      showFilterSidebar ? 'translate-x-0' : '-translate-x-full'
    } lg:relative lg:translate-x-0 lg:shadow-none lg:border-r lg:border-slate-200`}>
      <div className="h-full flex flex-col">
        {/* Filter Header */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <FaSlidersH />
              Filters
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={clearAllFilters}
                className="text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilterSidebar(false)}
                className="lg:hidden p-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <FaTimes />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Category Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('category')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Category
              {expandedSections.category ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.category && (
              <div className="space-y-2">
                {categories.map(category => (
                  <label key={category} className="flex items-center">
                    <input
                      type="checkbox"
                      value={category}
                      checked={filters.categories.includes(category)}
                      onChange={(e) => handleFilterChange('categories', category, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">{category}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Location Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('location')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Location
              {expandedSections.location ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.location && (
              <div className="space-y-2">
                {locations.map(location => (
                  <label key={location} className="flex items-center">
                    <input
                      type="checkbox"
                      value={location}
                      checked={filters.locations.includes(location)}
                      onChange={(e) => handleFilterChange('locations', location, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">{location}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Job Type Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('jobType')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Job Type
              {expandedSections.jobType ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.jobType && (
              <div className="space-y-2">
                {['full-time', 'part-time', 'contract', 'internship'].map(type => (
                  <label key={type} className="flex items-center">
                    <input
                      type="checkbox"
                      value={type}
                      checked={filters.jobTypes.includes(type)}
                      onChange={(e) => handleFilterChange('jobTypes', type, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700 capitalize">{type.replace('-', ' ')}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Salary Range Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('salary')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Salary Range
              {expandedSections.salary ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.salary && (
              <div className="space-y-2">
                {[
                  { label: 'Under $50K', value: '0-50000' },
                  { label: '$50K - $80K', value: '50000-80000' },
                  { label: '$80K - $120K', value: '80000-120000' },
                  { label: '$120K - $150K', value: '120000-150000' },
                  { label: 'Above $150K', value: '150000-999999' }
                ].map(range => (
                  <label key={range.value} className="flex items-center">
                    <input
                      type="checkbox"
                      value={range.value}
                      checked={filters.salaryRanges.includes(range.value)}
                      onChange={(e) => handleFilterChange('salaryRanges', range.value, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">{range.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Experience Level Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('experience')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Experience Level
              {expandedSections.experience ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.experience && (
              <div className="space-y-2">
                {[
                  { label: 'Entry Level (0-2 years)', value: '0-2 years' },
                  { label: 'Mid Level (2-5 years)', value: '2-5 years' },
                  { label: 'Senior Level (5+ years)', value: '5+ years' },
                  { label: 'Executive Level', value: 'executive' }
                ].map(level => (
                  <label key={level.value} className="flex items-center">
                    <input
                      type="checkbox"
                      value={level.value}
                      checked={filters.experienceLevels.includes(level.value)}
                      onChange={(e) => handleFilterChange('experienceLevels', level.value, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">{level.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Posted Within Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('posted')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Posted Within
              {expandedSections.posted ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.posted && (
              <div className="space-y-2">
                {[
                  { label: 'Last 24 hours', value: '1' },
                  { label: 'Last 3 days', value: '3' },
                  { label: 'Last week', value: '7' },
                  { label: 'Last month', value: '30' }
                ].map(period => (
                  <label key={period.value} className="flex items-center">
                    <input
                      type="checkbox"
                      value={period.value}
                      checked={filters.postedWithin.includes(period.value)}
                      onChange={(e) => handleFilterChange('postedWithin', period.value, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">{period.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Work Mode Filter */}
          <div>
            <button
              onClick={() => toggleFilterSection('workMode')}
              className="flex items-center justify-between w-full text-left font-medium text-slate-900 mb-3"
            >
              Work Mode
              {expandedSections.workMode ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            {expandedSections.workMode && (
              <div className="space-y-2">
                {['Remote', 'On-site', 'Hybrid'].map(mode => (
                  <label key={mode} className="flex items-center">
                    <input
                      type="checkbox"
                      value={mode}
                      checked={filters.workModes.includes(mode)}
                      onChange={(e) => handleFilterChange('workModes', mode, e.target.checked)}
                      className="mr-2 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">{mode}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout title="Browse Jobs">
      <div className="flex h-full">
        {/* Filter Sidebar */}
        {renderFilterSidebar()}
        
        {/* Sidebar Overlay for Mobile */}
        {showFilterSidebar && (
          <div 
            className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
            onClick={() => setShowFilterSidebar(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          <div className="space-y-6 p-6">
            {/* Search and Filter Toggle */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Input */}
                <div className="flex-1 relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search jobs, companies, or keywords..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Filter Toggle for Mobile */}
                <button
                  onClick={() => setShowFilterSidebar(!showFilterSidebar)}
                  className="lg:hidden flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <FaFilter />
                  Filters
                </button>
              </div>
            </div>

            {/* Results Summary and Active Filters */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-slate-600">
                  Showing {filteredJobs.length} of {jobs.length} jobs
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600">Sort by:</span>
                  <select className="px-3 py-1 border border-slate-200 rounded text-sm focus:border-indigo-500 focus:outline-none">
                    <option>Most Recent</option>
                    <option>Salary: High to Low</option>
                    <option>Salary: Low to High</option>
                    <option>Company Name</option>
                  </select>
                </div>
              </div>

              {/* Active Filters */}
              {(filters.categories.length > 0 || filters.locations.length > 0 || filters.jobTypes.length > 0 || 
                filters.salaryRanges.length > 0 || filters.experienceLevels.length > 0 || filters.postedWithin.length > 0 || 
                filters.workModes.length > 0) && (
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-slate-900">Active Filters:</h4>
                    <button
                      onClick={clearAllFilters}
                      className="text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {filters.categories.map(category => (
                      <span key={category} className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
                        {category}
                        <button
                          onClick={() => handleFilterChange('categories', category, false)}
                          className="ml-1 hover:text-indigo-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                    {filters.locations.map(location => (
                      <span key={location} className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {location}
                        <button
                          onClick={() => handleFilterChange('locations', location, false)}
                          className="ml-1 hover:text-green-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                    {filters.jobTypes.map(type => (
                      <span key={type} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {type.replace('-', ' ')}
                        <button
                          onClick={() => handleFilterChange('jobTypes', type, false)}
                          className="ml-1 hover:text-blue-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                    {filters.salaryRanges.map(range => (
                      <span key={range} className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        {range === '0-50000' ? 'Under $50K' : 
                         range === '50000-80000' ? '$50K-$80K' :
                         range === '80000-120000' ? '$80K-$120K' :
                         range === '120000-150000' ? '$120K-$150K' : 'Above $150K'}
                        <button
                          onClick={() => handleFilterChange('salaryRanges', range, false)}
                          className="ml-1 hover:text-purple-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                    {filters.experienceLevels.map(level => (
                      <span key={level} className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                        {level}
                        <button
                          onClick={() => handleFilterChange('experienceLevels', level, false)}
                          className="ml-1 hover:text-yellow-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                    {filters.postedWithin.map(period => (
                      <span key={period} className="inline-flex items-center gap-1 px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-sm">
                        Last {period} day{period !== '1' ? 's' : ''}
                        <button
                          onClick={() => handleFilterChange('postedWithin', period, false)}
                          className="ml-1 hover:text-pink-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                    {filters.workModes.map(mode => (
                      <span key={mode} className="inline-flex items-center gap-1 px-3 py-1 bg-cyan-100 text-cyan-800 rounded-full text-sm">
                        {mode}
                        <button
                          onClick={() => handleFilterChange('workModes', mode, false)}
                          className="ml-1 hover:text-cyan-600"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Jobs List */}
            <div className="space-y-4">
              {currentJobs.map((job) => {
                const hasApplied = mockData.job_applications.some(app => 
                  app.job_id === job.id && app.candidate_id === user?.id
                );
                
                return (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        {/* Company Logo Placeholder */}
                        <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold flex-shrink-0">
                          {job.company_name[0]}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-xl font-semibold text-slate-900 mb-1">{job.title}</h3>
                              <p className="text-slate-600 mb-2">{job.company_name}</p>
                            </div>
                            <button
                              onClick={() => toggleSaveJob(job.id)}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              {savedJobs.has(job.id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 mb-3">
                            <div className="flex items-center gap-1 text-sm text-slate-500">
                              <FaMapMarkerAlt />
                              {job.location_name}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-slate-500">
                              <FaClock />
                              {new Date(job.posted_at).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-slate-500">
                              <FaDollarSign />
                              ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobTypeColor(job.job_type)}`}>
                              {job.job_type.replace('-', ' ').toUpperCase()}
                            </span>
                          </div>

                          <p className="text-slate-600 mb-4 line-clamp-2">{job.description}</p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-sm">
                                {job.category_name}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <button 
                                onClick={() => handleViewDetails(job.id)}
                                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
                              >
                                <FaEye />
                                View Details
                              </button>
                              {hasApplied ? (
                                <span className="flex items-center gap-2 px-6 py-2 bg-green-100 text-green-700 rounded-lg font-medium">
                                  <FaCheck />
                                  Applied
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleApplyJob(job.id)}
                                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                  Apply Now
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
              })}
            </div>

            {/* No Results */}
            {currentJobs.length === 0 && filteredJobs.length === 0 && (
              <div className="text-center py-12">
                <FaSearch className="text-4xl text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No jobs found</h3>
                <p className="text-slate-600 mb-4">Try adjusting your search criteria or filters</p>
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {filteredJobs.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNumber => (
                  <button 
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentPage === pageNumber 
                        ? 'bg-indigo-600 text-white' 
                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
                
                <button 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CandidateJobs;