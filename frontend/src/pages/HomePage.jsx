import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { candidateAPI } from '../services/api'
import {
  FaBriefcase, FaArrowRight, FaPlayCircle, FaUserTie, FaBuilding, FaChartLine,
  FaUserCircle, FaCheck, FaBolt, FaMobileAlt, FaUsers,
  FaPhone, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaTwitter, FaLinkedin, FaInstagram,
  FaTimes, FaEye, FaEyeSlash, FaSearch, FaFilter, FaMapMarkerAlt as FaMapMarkerAlt2,
  FaClock, FaDollarSign, FaHeart, FaRegHeart, FaBookmark, FaStar, FaLaptopCode,
  FaChartBar, FaBullhorn, FaPencilAlt, FaCalculator, FaCogs, FaShieldAlt, FaSpinner
} from 'react-icons/fa'

function HomePage() {
  const navigate = useNavigate()
  const { login, register, isAuthenticated, user } = useAuth()
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('candidate')
  const [loginActiveTab, setLoginActiveTab] = useState('candidate')
  const [registerActiveTab, setRegisterActiveTab] = useState('candidate')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [savedJobs, setSavedJobs] = useState(new Set())
  const [searchTerm, setSearchTerm] = useState('')
  const [redirectAfterLogin, setRedirectAfterLogin] = useState(null)
  const [jobs, setJobs] = useState([])
  const [loadingJobs, setLoadingJobs] = useState(false)
  const [jobCategories, setJobCategories] = useState([])
  const [popularLocations, setPopularLocations] = useState([])
  const [jobStats, setJobStats] = useState({
    totalJobs: 0,
    totalCompanies: 0,
    totalCandidates: 0,
    satisfactionRate: 98
  })
  
  // Company registration form
  const [companyRegisterForm, setCompanyRegisterForm] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyWebsite: '',
    industryType: '',
    companySize: '',
    hrFullName: '',
    hrEmail: '',
    hrPassword: '',
    hrPhone: ''
  })
  
  const heroRef = useRef(null)

  const [loginFormData, setLoginFormData] = useState({
    email: '',
    password: ''
  })

  const [candidateRegisterForm, setCandidateRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: ''
  })

  // Load real jobs data
  const loadJobs = async () => {
    try {
      setLoadingJobs(true)
      const response = await candidateAPI.getJobs({ limit: 6 })
      if (response.success) {
        setJobs(response.data || [])
        setJobStats(prev => ({ ...prev, totalJobs: response.pagination?.total || 0 }))
      }
    } catch (err) {
      console.error('Failed to load jobs:', err)
      setJobs([])
    } finally {
      setLoadingJobs(false)
    }
  }

  // Load job categories (from API or generate from jobs)
  const loadJobCategories = async () => {
    try {
      // Try to fetch categories from API if endpoint exists
      // If not, we'll generate from jobs data
      const response = await candidateAPI.getJobs({ limit: 100 })
      if (response.success && response.data) {
        // Extract unique categories from jobs
        const categoriesMap = new Map()
        response.data.forEach(job => {
          if (job.categories && job.categories.length) {
            job.categories.forEach(cat => {
              if (!categoriesMap.has(cat)) {
                categoriesMap.set(cat, { name: cat, count: 1 })
              } else {
                categoriesMap.get(cat).count++
              }
            })
          }
        })
        
        const categories = Array.from(categoriesMap.values())
          .sort((a, b) => b.count - a.count)
          .slice(0, 8)
          .map(cat => ({
            name: cat.name,
            count: cat.count.toString(),
            icon: getCategoryIcon(cat.name),
            color: getCategoryColor(cat.name)
          }))
        
        setJobCategories(categories.length ? categories : getDefaultCategories())
      }
    } catch (err) {
      console.error('Failed to load categories:', err)
      setJobCategories(getDefaultCategories())
    }
  }

  // Helper function to get icon based on category
  const getCategoryIcon = (category) => {
    const icons = {
      'Technology': FaLaptopCode,
      'Finance': FaChartBar,
      'Marketing': FaBullhorn,
      'Design': FaPencilAlt,
      'Accounting': FaCalculator,
      'Engineering': FaCogs,
      'Security': FaShieldAlt,
      'HR': FaUsers,
      'Development': FaLaptopCode,
      'Product': FaChartBar,
      'Management': FaUsers,
      'Infrastructure': FaCogs
    }
    return icons[category] || FaBriefcase
  }

  // Helper function to get color based on category
  const getCategoryColor = (category) => {
    const colors = {
      'Technology': 'from-blue-500 to-cyan-500',
      'Finance': 'from-green-500 to-emerald-500',
      'Marketing': 'from-purple-500 to-pink-500',
      'Design': 'from-yellow-500 to-orange-500',
      'Accounting': 'from-indigo-500 to-blue-500',
      'Engineering': 'from-red-500 to-rose-500',
      'Security': 'from-gray-700 to-gray-900',
      'HR': 'from-teal-500 to-cyan-500',
      'Development': 'from-blue-500 to-cyan-500',
      'Product': 'from-green-500 to-emerald-500',
      'Management': 'from-purple-500 to-pink-500',
      'Infrastructure': 'from-red-500 to-rose-500'
    }
    return colors[category] || 'from-indigo-500 to-purple-500'
  }

  // Get default categories if API fails
  const getDefaultCategories = () => {
    return [
      { icon: FaLaptopCode, name: "Technology", count: "2,345", color: "from-blue-500 to-cyan-500" },
      { icon: FaChartBar, name: "Finance", count: "1,234", color: "from-green-500 to-emerald-500" },
      { icon: FaBullhorn, name: "Marketing", count: "987", color: "from-purple-500 to-pink-500" },
      { icon: FaPencilAlt, name: "Design", count: "756", color: "from-yellow-500 to-orange-500" },
      { icon: FaCalculator, name: "Accounting", count: "543", color: "from-indigo-500 to-blue-500" },
      { icon: FaCogs, name: "Engineering", count: "1,876", color: "from-red-500 to-rose-500" },
      { icon: FaShieldAlt, name: "Security", count: "432", color: "from-gray-700 to-gray-900" },
      { icon: FaUsers, name: "HR", count: "321", color: "from-teal-500 to-cyan-500" }
    ]
  }

  // Load popular locations from jobs data
  const loadPopularLocations = async () => {
    try {
      const response = await candidateAPI.getJobs({ limit: 200 })
      if (response.success && response.data) {
        const locationCounts = new Map()
        response.data.forEach(job => {
          if (job.location) {
            const location = job.location.split(',')[0] // Get city only
            locationCounts.set(location, (locationCounts.get(location) || 0) + 1)
          }
        })
        
        const locations = Array.from(locationCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([location]) => location)
        
        setPopularLocations(locations.length ? locations : [
          "San Francisco, CA", "New York, NY", "Remote", "Austin, TX", 
          "Seattle, WA", "Chicago, IL", "Boston, MA", "Los Angeles, CA"
        ])
      }
    } catch (err) {
      console.error('Failed to load locations:', err)
      setPopularLocations([
        "San Francisco, CA", "New York, NY", "Remote", "Austin, TX", 
        "Seattle, WA", "Chicago, IL", "Boston, MA", "Los Angeles, CA"
      ])
    }
  }

  // Load job statistics
  const loadJobStats = async () => {
    try {
      // Get total jobs count
      const jobsResponse = await candidateAPI.getJobs({ limit: 1 })
      if (jobsResponse.success) {
        setJobStats(prev => ({ 
          ...prev, 
          totalJobs: jobsResponse.pagination?.total || 0,
          totalCompanies: Math.floor((jobsResponse.pagination?.total || 0) * 0.5) // Estimate
        }))
      }
    } catch (err) {
      console.error('Failed to load stats:', err)
    }
  }

  // Load saved jobs from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('savedJobs') || '[]')
    setSavedJobs(new Set(saved))
    
    // Load real data
    loadJobs()
    loadJobCategories()
    loadPopularLocations()
    loadJobStats()
  }, [])

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated() && user) {
      const redirectUrl = localStorage.getItem('redirectAfterLogin')
      if (redirectUrl) {
        localStorage.removeItem('redirectAfterLogin')
        navigate(redirectUrl)
        return
      }
      
      switch (user.role) {
        case 'ADMIN':
          navigate('/admin/dashboard')
          break
        case 'CLIENT':
          navigate('/client/dashboard')
          break
        case 'CANDIDATE':
          navigate('/candidate/dashboard')
          break
        default:
          break
      }
    }
  }, [isAuthenticated, user, navigate])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowLoginModal(false)
        setShowRegisterModal(false)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
      if (heroRef.current) {
        const scrolled = window.pageYOffset
        if (scrolled < window.innerHeight) {
          heroRef.current.style.transform = `translateY(${scrolled * 0.5}px)`
        }
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (e, href) => {
    e.preventDefault()
    if (href.startsWith('#')) {
      const element = document.querySelector(href)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }
    setMobileMenuOpen(false)
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const result = await login(loginFormData.email, loginFormData.password, loginActiveTab)
      
      if (result.success) {
        setShowLoginModal(false)
        setLoginFormData({ email: '', password: '' })
        
        if (redirectAfterLogin) {
          navigate(redirectAfterLogin)
          setRedirectAfterLogin(null)
        }
      } else {
        setError(result.error || 'Login failed')
      }
    } catch (err) {
      setError('An error occurred during login')
    } finally {
      setLoading(false)
    }
  }

  const handleCandidateRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const result = await register({
        firstName: candidateRegisterForm.firstName,
        lastName: candidateRegisterForm.lastName,
        email: candidateRegisterForm.email,
        password: candidateRegisterForm.password,
        phone: candidateRegisterForm.phone
      }, 'candidate')
      
      if (result.success) {
        setShowRegisterModal(false)
        setCandidateRegisterForm({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          phone: ''
        })
        alert('Registration successful! You have been logged in.')
        
        if (redirectAfterLogin) {
          navigate(redirectAfterLogin)
          setRedirectAfterLogin(null)
        }
      } else {
        setError(result.error || 'Registration failed')
      }
    } catch (err) {
      setError('An error occurred during registration')
    } finally {
      setLoading(false)
    }
  }

  const handleCompanyRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const registrationData = {
        companyName: companyRegisterForm.companyName.trim(),
        companyEmail: companyRegisterForm.companyEmail.trim(),
        companyPhone: companyRegisterForm.companyPhone.trim(),
        companyWebsite: companyRegisterForm.companyWebsite.trim() || '',
        industryType: companyRegisterForm.industryType.trim(),
        companySize: companyRegisterForm.companySize,
        hrFullName: companyRegisterForm.hrFullName.trim(),
        hrEmail: companyRegisterForm.hrEmail.trim(),
        hrPassword: companyRegisterForm.hrPassword,
        hrPhone: companyRegisterForm.hrPhone.trim() || ''
      }
      
      const result = await register(registrationData, 'company')
      
      if (result.success) {
        setShowRegisterModal(false)
        setCompanyRegisterForm({
          companyName: '',
          companyEmail: '',
          companyPhone: '',
          companyWebsite: '',
          industryType: '',
          companySize: '',
          hrFullName: '',
          hrEmail: '',
          hrPassword: '',
          hrPhone: ''
        })
        alert('Company registration submitted! Admin approval is required. You will be contacted via email once approved.')
      } else {
        if (result.requiresApproval) {
          setShowRegisterModal(false)
          alert('Company registration submitted! Admin approval is required. You will be contacted via email once approved.')
        } else {
          setError(result.error || 'Registration failed')
        }
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError(err.message || 'An error occurred during registration')
    } finally {
      setLoading(false)
    }
  }

  const toggleSaveJob = (jobId) => {
    const newSaved = new Set(savedJobs)
    if (newSaved.has(jobId)) {
      newSaved.delete(jobId)
    } else {
      newSaved.add(jobId)
    }
    setSavedJobs(newSaved)
    localStorage.setItem('savedJobs', JSON.stringify([...newSaved]))
  }

  const handleViewDetails = (jobId) => {
    if (isAuthenticated() && user?.role === 'CANDIDATE') {
      navigate(`/candidate/jobs/${jobId}`)
    } else {
      setRedirectAfterLogin(`/candidate/jobs/${jobId}`)
      setLoginActiveTab('candidate')
      setShowLoginModal(true)
    }
  }

  const handleSearch = () => {
    if (searchTerm.trim()) {
      if (isAuthenticated() && user?.role === 'CANDIDATE') {
        navigate(`/candidate/jobs?search=${encodeURIComponent(searchTerm)}`)
      } else {
        setRedirectAfterLogin(`/candidate/jobs?search=${encodeURIComponent(searchTerm)}`)
        setLoginActiveTab('candidate')
        setShowLoginModal(true)
      }
    }
  }

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handlePopularSearch = (term) => {
    setSearchTerm(term)
    if (isAuthenticated() && user?.role === 'CANDIDATE') {
      navigate(`/candidate/jobs?search=${encodeURIComponent(term)}`)
    } else {
      setRedirectAfterLogin(`/candidate/jobs?search=${encodeURIComponent(term)}`)
      setLoginActiveTab('candidate')
      setShowLoginModal(true)
    }
  }

  const handleCategoryClick = (category) => {
    if (isAuthenticated() && user?.role === 'CANDIDATE') {
      navigate(`/candidate/jobs?category=${encodeURIComponent(category)}`)
    } else {
      setRedirectAfterLogin(`/candidate/jobs?category=${encodeURIComponent(category)}`)
      setLoginActiveTab('candidate')
      setShowLoginModal(true)
    }
  }

  const handleLocationClick = (location) => {
    if (isAuthenticated() && user?.role === 'CANDIDATE') {
      navigate(`/candidate/jobs?location=${encodeURIComponent(location)}`)
    } else {
      setRedirectAfterLogin(`/candidate/jobs?location=${encodeURIComponent(location)}`)
      setLoginActiveTab('candidate')
      setShowLoginModal(true)
    }
  }

  const handleBrowseAllJobs = () => {
    if (isAuthenticated() && user?.role === 'CANDIDATE') {
      navigate('/candidate/jobs')
    } else {
      setRedirectAfterLogin('/candidate/jobs')
      setLoginActiveTab('candidate')
      setShowLoginModal(true)
    }
  }

  const handleCandidatePortalClick = () => {
    if (isAuthenticated() && user?.role === 'CANDIDATE') {
      navigate('/candidate/dashboard')
    } else {
      setRedirectAfterLogin('/candidate/dashboard')
      setLoginActiveTab('candidate')
      setShowLoginModal(true)
    }
  }

  const handleCompanyPortalClick = () => {
    if (isAuthenticated() && user?.role === 'CLIENT') {
      navigate('/client/dashboard')
    } else {
      setShowRegisterModal(true)
      setRegisterActiveTab('company')
    }
  }

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `From $${min.toLocaleString()}`
    if (max) return `Up to $${max.toLocaleString()}`
    return 'Not specified'
  }

  const getJobTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'full-time': return 'bg-green-100 text-green-800 border-green-200'
      case 'part-time': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'contract': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'internship': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'remote': return 'bg-cyan-100 text-cyan-800 border-cyan-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getDaysAgo = (dateString) => {
    if (!dateString) return 'Recently'
    const postedDate = new Date(dateString)
    const currentDate = new Date()
    const diffTime = Math.abs(currentDate - postedDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const features = [
    {
      icon: FaUserCircle,
      title: 'Candidate Portal',
      description: 'Self-service platform for job seekers to manage profiles, browse opportunities, and apply for positions.',
      items: ['Profile Management', 'Job Browsing & Search', 'Easy Application Process', 'Real-time Notifications'],
      linkText: 'Join as Candidate',
      iconBg: 'from-indigo-500 to-purple-600',
      featured: false,
      onClick: () => {
        setShowRegisterModal(true)
        setRegisterActiveTab('candidate')
      }
    },      
    {
      icon: FaBuilding,
      title: 'Company Portal',
      description: 'Complete hiring solution for companies to post jobs, review applications, and manage interviews.',
      items: ['Job Posting & Management', 'Application Review System', 'Candidate Shortlisting', 'Interview Scheduling'],
      linkText: 'Post Jobs Now',
      iconBg: 'from-pink-500 to-red-500',
      featured: true,
      onClick: () => {
        setShowRegisterModal(true)
        setRegisterActiveTab('company')
      }
    }
  ]

  const candidateSteps = [
    { number: '01', title: 'Register & Login', description: 'Create your account with email and password. Access your personalized dashboard instantly.' },
    { number: '02', title: 'Complete Your Profile', description: 'Enter your personal details, education, experience, and skills. Pull detailed information anytime.' },
    { number: '03', title: 'Browse & Apply', description: 'Explore thousands of job vacancies. Search, filter, and apply for positions that match your skills.' },
    { number: '04', title: 'Get Hired', description: 'Receive notifications when shortlisted. Schedule interviews and land your dream job!' }
  ]

  const companySteps = [
    { number: '01', title: 'Company Registration', description: 'Register your company with business details. Get verified and start posting jobs immediately.' },
    { number: '02', title: 'Post Job Vacancies', description: 'Create compelling job posts with detailed descriptions, requirements, and benefits.' },
    { number: '03', title: 'Review Applications', description: 'View all applications for your posted jobs. Review candidate profiles and qualifications.' },
    { number: '04', title: 'Hire Top Talent', description: 'Shortlist candidates, schedule interviews automatically, and hire the best fit for your team.' }
  ]

  const benefits = [
    { icon: FaBolt, title: 'Automated Workflows', description: 'Save time with automated email notifications, interview scheduling, and candidate updates.' },
    { icon: FaUsers, title: 'Secure & Reliable', description: 'Enterprise-grade security with data encryption and privacy protection for all users.' },
    { icon: FaMobileAlt, title: 'Fully Responsive', description: 'Access your dashboard from any device - desktop, tablet, or mobile. Work from anywhere.' },
    { icon: FaChartLine, title: 'Real-time Analytics', description: 'Track applications, monitor performance, and make data-driven hiring decisions.' }
  ]

  const industryTypes = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing', 'Retail',
    'Construction', 'Transportation', 'Hospitality', 'Consulting', 'Real Estate',
    'Marketing', 'Entertainment', 'Energy', 'Telecommunications', 'Other'
  ]

  return (
    <div className="min-h-screen">
      {/* Navigation - Same as before */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-lg shadow-md' : 'bg-white/95 backdrop-blur-sm shadow-sm'
      }`}>
        <div className="container mx-auto px-5">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-2 text-xl font-bold text-indigo-600">
              <FaBriefcase className="text-2xl" />
              <span>Maaz Informatics HRM</span>
            </div>
            <ul className="hidden md:flex items-center gap-8">
              <li><a href="#home" onClick={(e) => handleNavClick(e, '#home')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors relative group">Home<span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all group-hover:w-full"></span></a></li>
              <li><a href="#job-theme" onClick={(e) => handleNavClick(e, '#job-theme')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors relative group">Browse Jobs<span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all group-hover:w-full"></span></a></li>
              <li><a href="#features" onClick={(e) => handleNavClick(e, '#features')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors relative group">Features<span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all group-hover:w-full"></span></a></li>
              <li><a href="#how-it-works" onClick={(e) => handleNavClick(e, '#how-it-works')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors relative group">How It Works<span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all group-hover:w-full"></span></a></li>
              <li><a href="#benefits" onClick={(e) => handleNavClick(e, '#benefits')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors relative group">Benefits<span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all group-hover:w-full"></span></a></li>
              <li><a href="#contact" onClick={(e) => handleNavClick(e, '#contact')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors relative group">Contact<span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all group-hover:w-full"></span></a></li>
            </ul>
            <div className="hidden md:flex items-center gap-4">
              <button onClick={() => setShowLoginModal(true)} className="text-slate-800 font-semibold hover:text-indigo-600 transition-colors">Login</button>
              <button onClick={() => setShowRegisterModal(true)} className="px-6 py-3 rounded-lg font-semibold text-white gradient-primary shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">Get Started</button>
            </div>
            <button className="md:hidden flex flex-col gap-1.5" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <span className={`w-6 h-0.5 bg-slate-800 transition-all ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-slate-800 transition-all ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-slate-800 transition-all ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </button>
          </div>
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-slate-200">
              <ul className="flex flex-col gap-4">
                <li><a href="#home" onClick={(e) => handleNavClick(e, '#home')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors block">Home</a></li>
                <li><a href="#job-theme" onClick={(e) => handleNavClick(e, '#job-theme')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors block">Browse Jobs</a></li>
                <li><a href="#features" onClick={(e) => handleNavClick(e, '#features')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors block">Features</a></li>
                <li><a href="#how-it-works" onClick={(e) => handleNavClick(e, '#how-it-works')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors block">How It Works</a></li>
                <li><a href="#benefits" onClick={(e) => handleNavClick(e, '#benefits')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors block">Benefits</a></li>
                <li><a href="#contact" onClick={(e) => handleNavClick(e, '#contact')} className="text-slate-800 font-medium hover:text-indigo-600 transition-colors block">Contact</a></li>
                <li className="pt-4 flex flex-col gap-2">
                  <button onClick={() => { setShowLoginModal(true); setMobileMenuOpen(false) }} className="text-slate-800 font-semibold hover:text-indigo-600 transition-colors text-left">Login</button>
                  <button onClick={() => { setShowRegisterModal(true); setMobileMenuOpen(false) }} className="px-6 py-3 rounded-lg font-semibold text-white gradient-primary shadow-lg w-full text-left">Get Started</button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section - Same as before */}
      <section id="home" className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden bg-slate-50">
        <div ref={heroRef} className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/30 to-purple-600/30 rounded-full blur-[80px] -top-48 -right-48 animate-float"></div>
          <div className="absolute w-[400px] h-[400px] bg-gradient-to-br from-pink-500/30 to-red-500/30 rounded-full blur-[80px] -bottom-36 -left-36 animate-float" style={{ animationDelay: '5s' }}></div>
          <div className="absolute w-[300px] h-[300px] bg-gradient-to-br from-blue-400/30 to-cyan-400/30 rounded-full blur-[80px] top-1/2 left-1/2 animate-float" style={{ animationDelay: '10s' }}></div>
        </div>
        <div className="container mx-auto px-5 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6 text-slate-900">
                Transform Your <span className="gradient-text">Recruitment</span> Journey
              </h1>
              <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                Connect talented candidates with leading companies through our intelligent HRM platform. 
                Streamline hiring, automate workflows, and find perfect match.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <button onClick={() => setShowRegisterModal(true)} className="px-8 py-4 rounded-lg font-semibold text-white gradient-primary shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 flex items-center justify-center gap-2">
                  <span>Start Hiring Today</span>
                  <FaArrowRight />
                </button>
                <button onClick={() => { const element = document.querySelector('#features'); element?.scrollIntoView({ behavior: 'smooth' }) }} className="px-8 py-4 rounded-lg font-semibold text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2">
                  <FaPlayCircle />
                  <span>Watch Demo</span>
                </button>
              </div>
              <div className="flex flex-wrap justify-center md:justify-start gap-8">
                <div className="text-left"><div className="text-3xl font-bold gradient-text">{jobStats.totalJobs.toLocaleString()}+</div><div className="text-sm text-slate-500 mt-1">Active Jobs</div></div>
                <div className="text-left"><div className="text-3xl font-bold gradient-text">{jobStats.totalCandidates.toLocaleString()}+</div><div className="text-sm text-slate-500 mt-1">Candidates</div></div>
                <div className="text-left"><div className="text-3xl font-bold gradient-text">{jobStats.totalCompanies.toLocaleString()}+</div><div className="text-sm text-slate-500 mt-1">Companies</div></div>
              </div>
            </div>
            <div className="hidden md:block relative h-[500px]">
              <div className="absolute top-0 left-0 bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 animate-float-card">
                <FaUserTie className="text-4xl text-indigo-600" />
                <span className="font-semibold text-slate-800">Candidate Portal</span>
              </div>
              <div className="absolute top-1/2 right-0 -translate-y-1/2 bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 animate-float-card" style={{ animationDelay: '2s' }}>
                <FaBuilding className="text-4xl text-pink-600" />
                <span className="font-semibold text-slate-800">Company Portal</span>
              </div>
              <div className="absolute bottom-0 left-1/4 bg-white p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4 animate-float-card" style={{ animationDelay: '4s' }}>
                <FaChartLine className="text-4xl text-cyan-600" />
                <span className="font-semibold text-slate-800">Analytics</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* JOB THEME SECTION - With Real API Data */}
      <section id="job-theme" className="py-20 bg-white">
        <div className="container mx-auto px-5">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full text-sm font-semibold mb-4">
              Browse Opportunities
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-slate-900">
              Find Your <span className="gradient-text">Dream Job</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              Explore {jobStats.totalJobs.toLocaleString()}+ job opportunities from top companies around the world
            </p>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 mb-12">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search jobs, companies, or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  className="w-full pl-10 pr-4 py-4 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
                />
              </div>
              <button 
                onClick={handleSearch}
                className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <FaSearch />
                Search Jobs
              </button>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <span className="text-sm text-slate-500">Popular:</span>
              {['React Developer', 'Product Manager', 'UX Designer', 'DevOps', 'Data Scientist'].map((term, index) => (
                <button 
                  key={index} 
                  onClick={() => handlePopularSearch(term)}
                  className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* Job Categories - Real Data */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <FaFilter className="text-indigo-600" />
                Browse by Category
              </h3>
              <button 
                onClick={handleBrowseAllJobs}
                className="text-indigo-600 font-semibold hover:text-indigo-800 flex items-center gap-2"
              >
                View All Categories
                <FaArrowRight className="text-sm" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {jobCategories.map((category, index) => {
                const Icon = category.icon
                return (
                  <button 
                    key={index} 
                    onClick={() => handleCategoryClick(category.name)}
                    className="group bg-white p-4 rounded-xl border border-slate-200 hover:border-transparent hover:shadow-xl transition-all hover:-translate-y-1 text-center"
                  >
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-lg bg-gradient-to-br ${category.color} bg-opacity-10 group-hover:scale-110 transition-transform flex items-center justify-center`}>
                      <Icon className="text-white text-xl" />
                    </div>
                    <h4 className="font-semibold text-slate-800 text-sm mb-1">{category.name}</h4>
                    <p className="text-xs text-slate-500">{category.count} jobs</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Featured Jobs - Real API Data */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <FaStar className="text-yellow-500" />
                  Featured Jobs
                </h3>
                <p className="text-slate-600 mt-1">Hand-picked opportunities for you</p>
              </div>
              <button 
                onClick={handleBrowseAllJobs}
                className="text-indigo-600 font-semibold hover:text-indigo-800 flex items-center gap-2"
              >
                Browse All Jobs
                <FaArrowRight className="text-sm" />
              </button>
            </div>
            
            {loadingJobs ? (
              <div className="flex justify-center items-center py-12">
                <FaSpinner className="animate-spin text-4xl text-indigo-600" />
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500">No jobs available at the moment. Check back soon!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map((job) => (
                  <div 
                    key={job.id} 
                    className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-xl transition-all hover:-translate-y-1 hover:border-indigo-200 group cursor-pointer"
                    onClick={() => handleViewDetails(job.id)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold">
                          {job.company_name?.charAt(0) || 'J'}
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {job.job_title}
                          </h4>
                          <p className="text-sm text-slate-600">{job.company_name}</p>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleSaveJob(job.id)
                        }}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        {savedJobs.has(job.id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <FaMapMarkerAlt2 className="text-indigo-400" />
                        <span className="line-clamp-1">{job.location || 'Remote'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <FaDollarSign className="text-green-500" />
                        <span>{formatSalary(job.salary_min, job.salary_max)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <FaClock className="text-blue-500" />
                        <span>{getDaysAgo(job.created_at)} days ago</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getJobTypeColor(job.job_type)}`}>
                        {job.job_type?.replace('-', ' ').toUpperCase() || 'FULL-TIME'}
                      </span>
                      {job.categories?.slice(0, 2).map((category, idx) => (
                        <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-700 rounded-full text-xs border border-slate-200">
                          {category}
                        </span>
                      ))}
                    </div>
                    
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                      {job.job_description || 'No description available'}
                    </p>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <FaBookmark className="text-xs" />
                        Posted {getDaysAgo(job.created_at)} days ago
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          handleViewDetails(job.id)
                        }}
                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                      >
                        View Details
                        <FaArrowRight className="text-xs" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Popular Locations - Real Data */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FaMapMarkerAlt2 className="text-indigo-600" />
                Popular Locations
              </h3>
              <span className="text-sm text-indigo-600 font-semibold">{jobStats.totalJobs.toLocaleString()}+ jobs available</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {popularLocations.map((location, index) => (
                <button 
                  key={index}
                  onClick={() => handleLocationClick(location)}
                  className="px-4 py-2 bg-white rounded-full border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 transition-all flex items-center gap-2 text-sm"
                >
                  <FaMapMarkerAlt2 className="text-indigo-400 text-xs" />
                  {location}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats - Real Data */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            <div className="bg-white p-6 rounded-xl border border-slate-200 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl font-bold gradient-text mb-2">{jobStats.totalJobs.toLocaleString()}+</div>
              <div className="text-sm text-slate-600">Active Jobs</div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl font-bold gradient-text mb-2">{jobStats.totalCompanies.toLocaleString()}+</div>
              <div className="text-sm text-slate-600">Companies</div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl font-bold gradient-text mb-2">{jobStats.totalCandidates.toLocaleString()}+</div>
              <div className="text-sm text-slate-600">Candidates</div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 text-center hover:shadow-md transition-shadow">
              <div className="text-3xl font-bold gradient-text mb-2">{jobStats.satisfactionRate}%</div>
              <div className="text-sm text-slate-600">Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Same as before */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="container mx-auto px-5">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full text-sm font-semibold mb-4">Features</span>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-slate-900">Two Powerful Portals, One Platform</h2>
            <p className="text-lg text-slate-600 leading-relaxed">Experience seamless recruitment with dedicated portals for candidates and companies</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className={`relative bg-white p-8 rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl border-2 ${feature.featured ? 'border-indigo-500 bg-gradient-to-br from-indigo-50/50 to-purple-50/50' : 'border-transparent hover:border-indigo-500'}`}>
                  {feature.featured && <div className="absolute -top-3 right-8 px-4 py-1 gradient-primary text-white rounded-full text-xs font-semibold">Most Popular</div>}
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.iconBg} flex items-center justify-center text-white text-2xl mb-6`}><Icon /></div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900">{feature.title}</h3>
                  <p className="text-slate-600 mb-6 leading-relaxed">{feature.description}</p>
                  <ul className="space-y-3 mb-8">
                    {feature.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-slate-700">
                        <FaCheck className="text-green-500 text-sm flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={feature.onClick}
                    className="flex items-center gap-2 text-indigo-600 font-semibold hover:gap-4 transition-all"
                  >
                    {feature.linkText}
                    <FaArrowRight />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section - Same as before */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="container mx-auto px-5">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full text-sm font-semibold mb-4">Process</span>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-slate-900">How It Works</h2>
            <p className="text-lg text-slate-600 leading-relaxed">Simple, efficient, and automated recruitment process</p>
          </div>
          <div className="flex justify-center gap-4 mb-12">
            <button onClick={() => setActiveTab('candidate')} className={`px-8 py-3 rounded-lg font-semibold transition-all ${activeTab === 'candidate' ? 'gradient-primary text-white shadow-lg' : 'bg-white text-slate-800 border-2 border-slate-200 hover:border-indigo-500'}`}>For Candidates</button>
            <button onClick={() => setActiveTab('company')} className={`px-8 py-3 rounded-lg font-semibold transition-all ${activeTab === 'company' ? 'gradient-primary text-white shadow-lg' : 'bg-white text-slate-800 border-2 border-slate-200 hover:border-indigo-500'}`}>For Companies</button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(activeTab === 'candidate' ? candidateSteps : companySteps).map((step, index) => (
              <div key={index} className="bg-slate-50 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="text-5xl font-extrabold gradient-text mb-4">{step.number}</div>
                <h3 className="text-xl font-bold mb-3 text-slate-900">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section - Same as before */}
      <section id="benefits" className="py-24 bg-slate-50">
        <div className="container mx-auto px-5">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full text-sm font-semibold mb-4">Why Choose Us</span>
              <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-slate-900">Streamlined Recruitment Made Simple</h2>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">Experience the future of hiring with automated workflows, intelligent matching, and seamless communication.</p>
              <div className="space-y-6">
                {benefits.map((benefit, index) => {
                  const Icon = benefit.icon
                  return (
                    <div key={index} className="flex gap-6">
                      <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white text-xl flex-shrink-0"><Icon /></div>
                      <div>
                        <h4 className="text-xl font-bold mb-2 text-slate-900">{benefit.title}</h4>
                        <p className="text-slate-600 leading-relaxed">{benefit.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="flex justify-center">
              <div className="gradient-primary p-12 rounded-3xl text-white text-center shadow-2xl max-w-md w-full">
                <FaUsers className="text-6xl mx-auto mb-8 opacity-90" />
                <div className="grid grid-cols-2 gap-8">
                  <div><div className="text-4xl font-extrabold mb-2">98%</div><div className="text-sm opacity-90">Satisfaction Rate</div></div>
                  <div><div className="text-4xl font-extrabold mb-2">24/7</div><div className="text-sm opacity-90">Support Available</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Same as before */}
      <section className="py-24 gradient-primary text-white">
        <div className="container mx-auto px-5 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4">Ready to Transform Your Hiring Process?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">Join thousands of companies and candidates already using Maaz Informatics HRM</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => setShowRegisterModal(true)} className="px-8 py-4 rounded-lg font-semibold bg-white text-indigo-600 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 flex items-center justify-center gap-2">
              <span>Get Started Free</span>
              <FaArrowRight />
            </button>
            <button onClick={() => { const element = document.querySelector('#contact'); element?.scrollIntoView({ behavior: 'smooth' }) }} className="px-8 py-4 rounded-lg font-semibold bg-transparent border-2 border-white text-white hover:bg-white hover:text-indigo-600 transition-all flex items-center justify-center gap-2">
              <FaPhone />
              <span>Contact Sales</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer - Same as before */}
      <footer id="contact" className="bg-slate-900 text-white pt-16 pb-8">
        <div className="container mx-auto px-5">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 text-xl font-bold mb-4">
                <FaBriefcase className="text-2xl" />
                <span>Maaz Informatics HRM</span>
              </div>
              <p className="text-slate-400 mb-6 leading-relaxed">Streamlining recruitment through intelligent automation and seamless user experience.</p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-indigo-600 flex items-center justify-center transition-all hover:-translate-y-1"><FaFacebook /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-indigo-600 flex items-center justify-center transition-all hover:-translate-y-1"><FaTwitter /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-indigo-600 flex items-center justify-center transition-all hover:-translate-y-1"><FaLinkedin /></a>
                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-indigo-600 flex items-center justify-center transition-all hover:-translate-y-1"><FaInstagram /></a>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">Platform</h4>
              <ul className="space-y-3">
                <li><a href="#features" onClick={(e) => handleNavClick(e, '#features')} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">Features</a></li>
                <li><a href="#job-theme" onClick={(e) => handleNavClick(e, '#job-theme')} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">Browse Jobs</a></li>
                <li><a href="#how-it-works" onClick={(e) => handleNavClick(e, '#how-it-works')} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">How It Works</a></li>
                <li><a href="#benefits" onClick={(e) => handleNavClick(e, '#benefits')} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">Benefits</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">For Users</h4>
              <ul className="space-y-3">
                <li>
                  <button 
                    onClick={handleCandidatePortalClick}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                  >
                    Candidate Portal
                  </button>
                </li>
                <li>
                  <button 
                    onClick={handleCompanyPortalClick}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                  >
                    Company Portal
                  </button>
                </li>
                <li><a href="#contact" onClick={(e) => handleNavClick(e, '#contact')} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-4">Contact</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-slate-400"><FaEnvelope className="text-sm" /><span>info@maazinformatics.com</span></li>
                <li className="flex items-center gap-2 text-slate-400"><FaPhone className="text-sm" /><span>+1 (555) 123-4567</span></li>
                <li className="flex items-center gap-2 text-slate-400"><FaMapMarkerAlt className="text-sm" /><span>123 Business St, City, Country</span></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 text-center text-slate-400">
            <p>&copy; 2024 Maaz Informatics HRM. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Login Modal - Same as before */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowLoginModal(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl animate-[modalSlideIn_0.3s_ease] relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowLoginModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
              <FaTimes className="text-2xl" />
            </button>
            <h2 className="text-3xl font-bold mb-6 text-slate-900">Login to Your Account</h2>
            <div className="flex gap-1 mb-6 bg-slate-100 p-1 rounded-lg">
              <button onClick={() => setLoginActiveTab('candidate')} className={`flex-1 py-2 px-3 rounded-md font-semibold transition-all text-sm ${loginActiveTab === 'candidate' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>Candidate</button>
              <button onClick={() => setLoginActiveTab('client')} className={`flex-1 py-2 px-3 rounded-md font-semibold transition-all text-sm ${loginActiveTab === 'client' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>Company</button>
              <button onClick={() => setLoginActiveTab('admin')} className={`flex-1 py-2 px-3 rounded-md font-semibold transition-all text-sm ${loginActiveTab === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>Admin</button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <input 
                type="email" 
                name="email" 
                placeholder="Email Address" 
                value={loginFormData.email} 
                onChange={(e) => setLoginFormData({...loginFormData, email: e.target.value})} 
                required 
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
              />
              <input 
                type="password" 
                name="password" 
                placeholder="Password" 
                value={loginFormData.password} 
                onChange={(e) => setLoginFormData({...loginFormData, password: e.target.value})} 
                required 
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
              />
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginModal(false);
                    navigate('/forgot-password');
                  }}
                  className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full px-6 py-3 rounded-lg font-semibold text-white gradient-primary shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
            <p className="text-center mt-6 text-slate-600">
              Don't have an account? 
              <button 
                onClick={() => { 
                  setShowLoginModal(false); 
                  setShowRegisterModal(true); 
                  setError('') 
                }} 
                className="text-indigo-600 font-semibold hover:underline ml-1"
              >
                Register here
              </button>
            </p>
            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
              <h4 className="font-semibold text-slate-900 mb-2">Demo Credentials:</h4>
              <div className="text-sm text-slate-600 space-y-1">
                <div><strong>Admin:</strong> admin@maazinformatics.com / Admin@123</div>
                <div><strong>Tip:</strong> Use real credentials for company login</div>
                <div><strong>Tip:</strong> Register as candidate for instant access</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Register Modal - Same as before */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm overflow-y-auto" onClick={() => setShowRegisterModal(false)}>
          <div className="min-h-screen flex items-start justify-center p-4 py-8">
            <div className="bg-white rounded-2xl shadow-2xl animate-[modalSlideIn_0.3s_ease] relative w-full max-w-4xl my-8" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowRegisterModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10">
                <FaTimes className="text-2xl" />
              </button>
              
              <div className="p-6 md:p-8">
                <h2 className="text-3xl font-bold mb-6 text-slate-900 text-center">Create Your Account</h2>
                
                <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-lg max-w-md mx-auto">
                  <button 
                    onClick={() => { 
                      setRegisterActiveTab('candidate'); 
                      setError(''); 
                    }} 
                    className={`flex-1 py-3 rounded-md font-semibold transition-all ${registerActiveTab === 'candidate' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}
                  >
                    Candidate
                  </button>
                  <button 
                    onClick={() => { 
                      setRegisterActiveTab('company'); 
                      setError(''); 
                    }} 
                    className={`flex-1 py-3 rounded-md font-semibold transition-all ${registerActiveTab === 'company' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}
                  >
                    Company
                  </button>
                </div>
                
                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
                    <strong>Error:</strong> {error}
                  </div>
                )}
                
                {registerActiveTab === 'candidate' ? (
                  <div className="max-w-md mx-auto">
                    <form onSubmit={handleCandidateRegister} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                          <input 
                            type="text" 
                            name="firstName" 
                            placeholder="First Name" 
                            value={candidateRegisterForm.firstName} 
                            onChange={(e) => setCandidateRegisterForm({...candidateRegisterForm, firstName: e.target.value})} 
                            required 
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
                          <input 
                            type="text" 
                            name="lastName" 
                            placeholder="Last Name" 
                            value={candidateRegisterForm.lastName} 
                            onChange={(e) => setCandidateRegisterForm({...candidateRegisterForm, lastName: e.target.value})} 
                            required 
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
                        <input 
                          type="email" 
                          name="email" 
                          placeholder="Email Address" 
                          value={candidateRegisterForm.email} 
                          onChange={(e) => setCandidateRegisterForm({...candidateRegisterForm, email: e.target.value})} 
                          required 
                          className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                        <div className="relative">
                          <input 
                            type={showPassword ? "text" : "password"} 
                            name="password" 
                            placeholder="Password (min. 6 characters)" 
                            value={candidateRegisterForm.password} 
                            onChange={(e) => setCandidateRegisterForm({...candidateRegisterForm, password: e.target.value})} 
                            required 
                            minLength="6" 
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                          />
                          <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)} 
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                          >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number (optional)</label>
                        <input 
                          type="tel" 
                          name="phone" 
                          placeholder="Phone Number" 
                          value={candidateRegisterForm.phone} 
                          onChange={(e) => setCandidateRegisterForm({...candidateRegisterForm, phone: e.target.value})} 
                          className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                        />
                      </div>
                      
                      <button 
                        type="submit" 
                        disabled={loading} 
                        className="w-full px-6 py-3 rounded-lg font-semibold text-white gradient-primary shadow-lg hover:shadow-xl transition-all disabled:opacity-50 mt-6"
                      >
                        {loading ? 'Creating Account...' : 'Register as Candidate'}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto">
                    <form onSubmit={handleCompanyRegister} className="space-y-6">
                      <div className="bg-slate-50 p-6 rounded-xl">
                        <h4 className="font-semibold text-slate-900 text-xl mb-4 flex items-center gap-2">
                          <FaBuilding className="text-indigo-600" />
                          Company Information
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
                            <input 
                              type="text" 
                              name="companyName" 
                              placeholder="Company Name" 
                              value={companyRegisterForm.companyName} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, companyName: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company Email *</label>
                            <input 
                              type="email" 
                              name="companyEmail" 
                              placeholder="Company Email" 
                              value={companyRegisterForm.companyEmail} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, companyEmail: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company Phone *</label>
                            <input 
                              type="tel" 
                              name="companyPhone" 
                              placeholder="Company Phone" 
                              value={companyRegisterForm.companyPhone} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, companyPhone: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company Website (optional)</label>
                            <input 
                              type="url" 
                              name="companyWebsite" 
                              placeholder="https://example.com" 
                              value={companyRegisterForm.companyWebsite} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, companyWebsite: e.target.value})} 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Industry Type *</label>
                            <select 
                              name="industryType" 
                              value={companyRegisterForm.industryType} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, industryType: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors"
                            >
                              <option value="">Select Industry</option>
                              {industryTypes.map((industry) => (
                                <option key={industry} value={industry}>{industry}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company Size *</label>
                            <select 
                              name="companySize" 
                              value={companyRegisterForm.companySize} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, companySize: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors"
                            >
                              <option value="">Select Company Size</option>
                              <option value="1-10">1-10 employees</option>
                              <option value="11-50">11-50 employees</option>
                              <option value="51-200">51-200 employees</option>
                              <option value="201-500">201-500 employees</option>
                              <option value="501-1000">501-1000 employees</option>
                              <option value="1000+">1000+ employees</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-slate-50 p-6 rounded-xl">
                        <h4 className="font-semibold text-slate-900 text-xl mb-4 flex items-center gap-2">
                          <FaUserTie className="text-indigo-600" />
                          HR Contact Information
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">HR Full Name *</label>
                            <input 
                              type="text" 
                              name="hrFullName" 
                              placeholder="HR Full Name" 
                              value={companyRegisterForm.hrFullName} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, hrFullName: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">HR Email *</label>
                            <input 
                              type="email" 
                              name="hrEmail" 
                              placeholder="HR Email" 
                              value={companyRegisterForm.hrEmail} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, hrEmail: e.target.value})} 
                              required 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">HR Password *</label>
                            <div className="relative">
                              <input 
                                type={showPassword ? "text" : "password"} 
                                name="hrPassword" 
                                placeholder="HR Password (min. 6 characters)" 
                                value={companyRegisterForm.hrPassword} 
                                onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, hrPassword: e.target.value})} 
                                required 
                                minLength="6"
                                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                              />
                              <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)} 
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                              >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                              </button>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">HR Phone (optional)</label>
                            <input 
                              type="tel" 
                              name="hrPhone" 
                              placeholder="HR Phone" 
                              value={companyRegisterForm.hrPhone} 
                              onChange={(e) => setCompanyRegisterForm({...companyRegisterForm, hrPhone: e.target.value})} 
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors" 
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-4 mt-6">
                        <button 
                          type="submit" 
                          disabled={loading} 
                          className="flex-1 px-8 py-4 rounded-lg font-semibold text-white gradient-primary shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {loading ? 'Submitting Request...' : 'Register Company'}
                          <FaArrowRight />
                        </button>
                        
                        <button 
                          type="button"
                          onClick={() => setShowRegisterModal(false)}
                          className="px-8 py-4 rounded-lg font-semibold text-slate-700 border-2 border-slate-300 hover:border-slate-400 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                    
                    <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <strong>Note:</strong> Company registrations require admin approval. 
                        You'll be contacted via email once your request is reviewed. 
                        This process typically takes 1-2 business days.
                      </p>
                    </div>
                  </div>
                )}
                
                <p className="text-center mt-8 text-slate-600">
                  Already have an account? 
                  <button 
                    onClick={() => { 
                      setShowRegisterModal(false); 
                      setShowLoginModal(true); 
                      setError('') 
                    }} 
                    className="text-indigo-600 font-semibold hover:underline ml-1"
                  >
                    Login here
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomePage