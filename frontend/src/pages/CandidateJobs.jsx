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
import { candidateAPI } from '../services/api'; // Import the API

const CandidateJobs = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const navigate = useNavigate();
  
  // State management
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
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);

  // Fetch jobs from API
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await candidateAPI.getJobs({
          page: currentPage,
          limit: jobsPerPage,
          search: searchTerm,
          // Add other filter parameters as needed
        });
        
        if (response.success) {
          setJobs(response.data);
          setFilteredJobs(response.data);
          
          // Extract unique categories and locations for filters
          const uniqueCategories = [...new Set(response.data.map(job => 
            job.categories?.[0] || job.category_name || 'General'
          ))];
          const uniqueLocations = [...new Set(response.data.map(job => 
            job.location || job.location_name || 'Remote'
          ))];
          
          setCategories(uniqueCategories);
          setLocations(uniqueLocations);
        }
      } catch (err) {
        error('Failed to load jobs. Please try again.');
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [currentPage, searchTerm, error]);

  // Fetch saved jobs for current user
  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!user?.id) return;
      
      try {
        // You'll need to create this API endpoint
        // const response = await candidateAPI.getSavedJobs(user.id);
        // if (response.success) {
        //   setSavedJobs(new Set(response.data.map(job => job.id)));
        // }
        
        // For now, using localStorage as fallback
        const saved = JSON.parse(localStorage.getItem('savedJobs') || '[]');
        setSavedJobs(new Set(saved));
      } catch (err) {
        console.error('Error fetching saved jobs:', err);
      }
    };

    fetchSavedJobs();
  }, [user]);

  // Apply filters locally (or you can send them to API)
  useEffect(() => {
    if (!jobs.length) return;

    let filtered = [...jobs];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.job_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.requirements?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply other filters
    if (filters.categories.length > 0) {
      filtered = filtered.filter(job => 
        filters.categories.includes(job.category_name || job.categories?.[0])
      );
    }

    if (filters.locations.length > 0) {
      filtered = filtered.filter(job => 
        filters.locations.some(location => 
          (job.location || job.location_name || '').includes(location)
        )
      );
    }

    if (filters.jobTypes.length > 0) {
      filtered = filtered.filter(job => 
        filters.jobTypes.includes(job.job_type)
      );
    }

    if (filters.salaryRanges.length > 0) {
      filtered = filtered.filter(job => {
        const salary = job.salary_min || job.salary;
        return filters.salaryRanges.some(range => {
          const [min, max] = range.split('-').map(Number);
          return salary >= min && (max === 999999 ? true : salary <= max);
        });
      });
    }

    setFilteredJobs(filtered);
  }, [searchTerm, filters, jobs]);

  const toggleSaveJob = async (jobId) => {
    try {
      const newSaved = new Set(savedJobs);
      
      if (newSaved.has(jobId)) {
        // Remove from saved
        newSaved.delete(jobId);
        // await candidateAPI.unsaveJob(jobId);
      } else {
        // Add to saved
        newSaved.add(jobId);
        // await candidateAPI.saveJob(jobId);
      }
      
      setSavedJobs(newSaved);
      localStorage.setItem('savedJobs', JSON.stringify([...newSaved]));
      
      success(savedJobs.has(jobId) ? 'Removed from saved jobs' : 'Added to saved jobs');
    } catch (err) {
      error('Failed to update saved jobs');
      console.error('Error saving job:', err);
    }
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
      case 'remote': return 'bg-cyan-100 text-cyan-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleApplyJob = async (jobId) => {
    try {
      // Check if already applied
      const applicationsResponse = await candidateAPI.getApplications();
      const existingApplication = applicationsResponse.data?.find(app => 
        app.job_id === jobId
      );
      
      if (existingApplication) {
        error('You have already applied to this job');
        return;
      }

      // Apply for the job
      const response = await candidateAPI.applyForJob(jobId);
      
      if (response.success) {
        success('Application submitted successfully!');
        // Refresh jobs or update UI
      } else {
        error(response.message || 'Failed to submit application');
      }
    } catch (err) {
      error('Failed to submit application. Please try again.');
      console.error('Error applying for job:', err);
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

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `From $${min.toLocaleString()}`;
    if (max) return `Up to $${max.toLocaleString()}`;
  };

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
                {['full-time', 'part-time', 'contract', 'internship', 'remote'].map(type => (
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
        </div>
      </div>
    </div>
  );

  // Loading state
  if (loading && !jobs.length) {
    return (
      <DashboardLayout title="Browse Jobs">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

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
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-1 border border-slate-200 rounded text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="salary_high">Salary: High to Low</option>
                    <option value="salary_low">Salary: Low to High</option>
                    <option value="company">Company Name</option>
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
                  </div>
                </div>
              )}
            </div>

            {/* Jobs List */}
            <div className="space-y-4">
              {currentJobs.map((job) => {
                const hasApplied = false; // You would fetch this from API
                
                return (
                  <div key={job.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          {/* Company Logo Placeholder */}
                          <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {job.company_name?.[0] || 'C'}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-xl font-semibold text-slate-900 mb-1">
                                  {job.job_title || job.title}
                                </h3>
                                <p className="text-slate-600 mb-2">
                                  {job.company_name || 'Company'}
                                </p>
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
                                {job.location || job.location_name || 'Remote'}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-slate-500">
                                <FaClock />
                                {new Date(job.created_at || job.posted_at).toLocaleDateString()}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-slate-500">
                                <FaDollarSign />
                                {formatSalary(job.salary_min, job.salary_max)}
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobTypeColor(job.job_type)}`}>
                                {job.job_type?.replace('-', ' ').toUpperCase() || 'FULL-TIME'}
                              </span>
                            </div>

                            <p className="text-slate-600 mb-4 line-clamp-2">
                              {job.job_description || job.description || 'No description available'}
                            </p>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {(job.categories || [job.category_name]).filter(Boolean).map((category, index) => (
                                  <span key={index} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-sm">
                                    {category}
                                  </span>
                                ))}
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
            {!loading && currentJobs.length === 0 && filteredJobs.length === 0 && (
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
            {!loading && filteredJobs.length > 0 && totalPages > 1 && (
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