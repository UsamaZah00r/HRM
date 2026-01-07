// Mock data following the database schema relationships
// This simulates the backend data structure

export const mockData = {
  // Administrators table
  administrators: [
    {
      id: 1,
      name: "Super Admin",
      email: "admin@maazinformatics.com",
      password_hash: "admin123",
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z"
    }
  ],

  // Administrator roles
  administrator_roles: [
    {
      id: 1,
      name: "Super Admin",
      permissions: ["manage_clients", "manage_requests", "view_analytics", "manage_admin_roles"],
      created_at: "2024-01-01T00:00:00Z"
    }
  ],

  // Administrators to roles mapping
  administrators_roles: [
    {
      id: 1,
      administrator_id: 1,
      role_id: 1,
      assigned_at: "2024-01-01T00:00:00Z"
    }
  ],

  // Client requests (companies requesting HRM access)
  clients_requests: [
    {
      id: 1,
      company_name: "TechCorp Solutions",
      contact_email: "hr@techcorp.com",
      contact_phone: "+1-555-0101",
      business_type: "Technology",
      employees_count: "50-100",
      status: "pending", // pending, approved, rejected
      requested_at: "2024-01-05T10:00:00Z",
      reviewed_at: null,
      reviewed_by: null,
      notes: "Looking for comprehensive HRM solution for growing tech team"
    },
    {
      id: 2,
      company_name: "Global Marketing Inc",
      contact_email: "admin@globalmarketing.com",
      contact_phone: "+1-555-0102",
      business_type: "Marketing",
      employees_count: "100-500",
      status: "approved",
      requested_at: "2024-01-03T14:30:00Z",
      reviewed_at: "2024-01-04T09:15:s00Z",
      reviewed_by: 1,
      notes: "Approved for full HRM access"
    },
    {
      id: 3,
      company_name: "StartupHub",
      contact_email: "founder@startuphub.com",
      contact_phone: "+1-555-0103",
      business_type: "Startup Incubator",
      employees_count: "10-50",
      status: "rejected",
      requested_at: "2024-01-02T16:45:00Z",
      reviewed_at: "2024-01-03T11:20:00Z",
      reviewed_by: 1,
      notes: "Insufficient business documentation provided"
    }
  ],

  // Clients (approved companies)
  clients: [
    {
      id: 1,
      company_name: "Global Marketing Inc",
      email: "admin@globalmarketing.com",
      password_hash: "client123",
      phone: "+1-555-0102",
      address: "123 Marketing Street, Business City, BC 12345",
      business_type: "Marketing",
      employees_count: "100-500",
      logo_url: null,
      is_verified: true,
      is_active: true,
      created_at: "2024-01-04T09:15:00Z",
      updated_at: "2024-01-04T09:15:00Z"
    },
    {
      id: 2,
      company_name: "InnovateTech Ltd",
      email: "hr@innovatetech.com",
      password_hash: "client456",
      phone: "+1-555-0104",
      address: "456 Innovation Ave, Tech Valley, TV 67890",
      business_type: "Technology",
      employees_count: "50-100",
      logo_url: null,
      is_verified: true,
      is_active: true,
      created_at: "2024-01-06T14:20:00Z",
      updated_at: "2024-01-06T14:20:00Z"
    }
  ],

  // Client roles
  client_roles: [
    {
      id: 1,
      name: "HR Manager",
      permissions: ["manage_jobs", "view_applications", "manage_users", "company_settings"],
      created_at: "2024-01-01T00:00:00Z"
    },
    {
      id: 2,
      name: "HR Assistant",
      permissions: ["view_jobs", "view_applications"],
      created_at: "2024-01-01T00:00:00Z"
    }
  ],

  // Client users (HR staff within companies)
  client_users: [
    {
      id: 1,
      client_id: 1,
      name: "Sarah Johnson",
      email: "sarah.johnson@globalmarketing.com",
      password_hash: "user123",
      role_id: 1,
      is_active: true,
      created_at: "2024-01-04T10:00:00Z",
      updated_at: "2024-01-04T10:00:00Z"
    },
    {
      id: 2,
      client_id: 1,
      name: "Mike Chen",
      email: "mike.chen@globalmarketing.com",
      password_hash: "user456",
      role_id: 2,
      is_active: true,
      created_at: "2024-01-04T11:00:00Z",
      updated_at: "2024-01-04T11:00:00Z"
    },
    {
      id: 3,
      client_id: 2,
      name: "Emily Rodriguez",
      email: "emily.rodriguez@innovatetech.com",
      password_hash: "user789",
      role_id: 1,
      is_active: true,
      created_at: "2024-01-06T15:00:00Z",
      updated_at: "2024-01-06T15:00:00Z"
    }
  ],

  // Job categories
  job_categories: [
    { id: 1, name: "Technology", description: "Software, IT, and tech roles" },
    { id: 2, name: "Marketing", description: "Marketing and advertising positions" },
    { id: 3, name: "Sales", description: "Sales and business development" },
    { id: 4, name: "Finance", description: "Accounting and financial roles" },
    { id: 5, name: "Human Resources", description: "HR and people operations" }
  ],

  // Locations
  locations: [
    { id: 1, city: "New York", state: "NY", country: "USA" },
    { id: 2, city: "San Francisco", state: "CA", country: "USA" },
    { id: 3, city: "Chicago", state: "IL", country: "USA" },
    { id: 4, city: "Austin", state: "TX", country: "USA" },
    { id: 5, city: "Seattle", state: "WA", country: "USA" }
  ],

  // Jobs
  jobs: [
    {
      id: 1,
      client_id: 1,
      title: "Senior Marketing Manager",
      description: "Lead marketing campaigns and strategy for growing company. Manage team of 5+ marketers.",
      requirements: "5+ years marketing experience, MBA preferred, team leadership skills",
      salary_min: 80000,
      salary_max: 120000,
      job_type: "full-time",
      location_id: 1,
      category_id: 2,
      status: "active",
      posted_at: "2024-01-05T09:00:00Z",
      expires_at: "2024-02-05T09:00:00Z",
      created_at: "2024-01-05T09:00:00Z",
      updated_at: "2024-01-05T09:00:00Z"
    },
    {
      id: 2,
      client_id: 1,
      title: "Digital Marketing Specialist",
      description: "Execute digital marketing campaigns across multiple channels. Focus on social media and content marketing.",
      requirements: "2+ years digital marketing experience, social media expertise, content creation skills",
      salary_min: 50000,
      salary_max: 70000,
      job_type: "full-time",
      location_id: 1,
      category_id: 2,
      status: "active",
      posted_at: "2024-01-06T14:00:00Z",
      expires_at: "2024-02-06T14:00:00Z",
      created_at: "2024-01-06T14:00:00Z",
      updated_at: "2024-01-06T14:00:00Z"
    },
    {
      id: 3,
      client_id: 2,
      title: "Full Stack Developer",
      description: "Build and maintain web applications using React, Node.js, and cloud technologies.",
      requirements: "3+ years full stack development, React, Node.js, AWS experience preferred",
      salary_min: 90000,
      salary_max: 130000,
      job_type: "full-time",
      location_id: 2,
      category_id: 1,
      status: "active",
      posted_at: "2024-01-07T10:00:00Z",
      expires_at: "2024-02-07T10:00:00Z",
      created_at: "2024-01-07T10:00:00Z",
      updated_at: "2024-01-07T10:00:00Z"
    }
  ],

  // Skills
  skills: [
    { id: 1, name: "JavaScript", category: "Programming" },
    { id: 2, name: "React", category: "Frontend" },
    { id: 3, name: "Node.js", category: "Backend" },
    { id: 4, name: "Digital Marketing", category: "Marketing" },
    { id: 5, name: "Social Media", category: "Marketing" },
    { id: 6, name: "Project Management", category: "Management" },
    { id: 7, name: "Team Leadership", category: "Management" },
    { id: 8, name: "AWS", category: "Cloud" },
    { id: 9, name: "SQL", category: "Database" },
    { id: 10, name: "Content Creation", category: "Marketing" }
  ],

  // Candidates
  candidates: [
    {
      id: 1,
      email: "john.doe@email.com",
      password_hash: "candidate123",
      first_name: "John",
      mid_name: "Michael",
      last_name: "Doe",
      phone: "+1-555-1001",
      current_designation: "Frontend Developer",
      current_company: "TechStart Inc",
      portfolio_url: "https://johndoe.dev",
      linkedin_url: "https://linkedin.com/in/johndoe",
      photo: null,
      is_active: true,
      is_verified: true,
      status: "active",
      created_at: "2024-01-03T12:00:00Z",
      updated_at: "2024-01-07T16:30:00Z",
      last_time: "2024-01-07T16:30:00Z"
    },
    {
      id: 2,
      email: "jane.smith@email.com",
      password_hash: "candidate456",
      first_name: "Jane",
      mid_name: "Elizabeth",
      last_name: "Smith",
      phone: "+1-555-1002",
      current_designation: "Marketing Specialist",
      current_company: "Creative Agency",
      portfolio_url: "https://janesmith.portfolio.com",
      linkedin_url: "https://linkedin.com/in/janesmith",
      photo: null,
      is_active: true,
      is_verified: false,
      status: "active",
      created_at: "2024-01-06T08:15:00Z",
      updated_at: "2024-01-06T08:15:00Z",
      last_time: "2024-01-06T08:15:00Z"
    }
  ],

  // Candidate Personal Info
  candidate_personal_info: [
    {
      id: 1,
      candidate_id: 1,
      date_of_birth: "1990-05-15",
      religion: "Christianity",
      cnic_no: "12345-6789012-3",
      cnic_issue_date: "2008-05-15",
      cnic_expiry_date: "2028-05-15",
      home_town: "Springfield",
      city: "New York",
      country: "USA",
      postal_code: "10001",
      created_at: "2024-01-03T12:30:00Z",
      updated_at: "2024-01-03T12:30:00Z"
    }
  ],

  // Candidate Family Info
  candidate_family_info: [
    {
      id: 1,
      candidate_id: 1,
      father_name: "Robert Doe",
      father_contact_no: "+1-555-2001",
      father_occupation: "Engineer",
      father_cnic_no: "12345-6789012-1",
      mother_name: "Mary Doe",
      mother_contact_no: "+1-555-2002",
      mother_occupation: "Teacher",
      mother_cnic_no: "12345-6789012-2",
      created_at: "2024-01-03T12:45:00Z"
    }
  ],

  // Candidate Bank Info
  candidate_bank_info: [
    {
      id: 1,
      candidate_id: 1,
      account_title: "John Michael Doe",
      bank_name: "Chase Bank",
      bank_account_no: "1234567890123456",
      branch_code: "001",
      bank_address: "123 Banking St, New York, NY 10001",
      created_at: "2024-01-03T13:00:00Z"
    }
  ],

  // Candidate Vehicle Info
  candidate_vehicle_info: [
    {
      id: 1,
      candidate_id: 1,
      vehicle_type: "Car",
      vehicle_no: "ABC-123",
      license_no: "DL123456789",
      created_at: "2024-01-03T13:15:00Z"
    }
  ],

  // Candidate education
  candidate_education: [
    {
      id: 1,
      candidate_id: 1,
      class: "Bachelor of Science",
      institute_name: "University of Technology",
      marks_obtained: 3.8,
      total_marks: 4.0,
      start_date: "2008-09-01",
      end_date: "2012-06-15",
      created_at: "2024-01-03T12:30:00Z"
    },
    {
      id: 2,
      candidate_id: 1,
      class: "High School Diploma",
      institute_name: "Springfield High School",
      marks_obtained: 85.5,
      total_marks: 100.0,
      start_date: "2004-09-01",
      end_date: "2008-06-15",
      created_at: "2024-01-03T12:35:00Z"
    }
  ],

  // Candidate experiences
  candidate_experiences: [
    {
      id: 1,
      candidate_id: 1,
      job_title: "Frontend Developer",
      company_name: "TechStart Inc",
      location: "New York, NY",
      start_date: "2020-01-15",
      end_date: "2023-12-31",
      is_current_job: false,
      description: "Developed React applications and improved user experience. Led a team of 3 junior developers.",
      created_at: "2024-01-03T12:45:00Z"
    },
    {
      id: 2,
      candidate_id: 1,
      job_title: "Junior Developer",
      company_name: "StartupHub",
      location: "San Francisco, CA",
      start_date: "2018-06-01",
      end_date: "2019-12-31",
      is_current_job: false,
      description: "Built web applications using JavaScript and Node.js. Collaborated with design team.",
      created_at: "2024-01-03T12:50:00Z"
    }
  ],

  // Candidate projects
  candidate_projects: [
    {
      id: 1,
      candidate_id: 1,
      project_title: "E-commerce Platform",
      project_url: "https://github.com/johndoe/ecommerce",
      description: "Full-stack e-commerce platform built with React, Node.js, and MongoDB. Features include user authentication, payment processing, and admin dashboard.",
      start_date: "2023-01-01",
      end_date: "2023-06-30",
      created_at: "2024-01-03T13:00:00Z"
    },
    {
      id: 2,
      candidate_id: 1,
      project_title: "Task Management App",
      project_url: "https://github.com/johndoe/taskmanager",
      description: "React-based task management application with drag-and-drop functionality and real-time updates.",
      start_date: "2022-08-01",
      end_date: "2022-12-31",
      created_at: "2024-01-03T13:05:00Z"
    }
  ],

  // Candidate Application Status
  candidate_application_status: [
    {
      candidate_id: 1,
      status: "active",
      created_at: "2024-01-03T12:00:00Z",
      updated_at: "2024-01-07T16:30:00Z"
    },
    {
      candidate_id: 2,
      status: "incomplete_profile",
      created_at: "2024-01-06T08:15:00Z",
      updated_at: "2024-01-06T08:15:00Z"
    }
  ],

  // Candidate Skills Map
  candidate_skills_map: [
    {
      id: 1,
      candidate_id: 1,
      candidate_skill_id: 1, // JavaScript
      proficiency_level: "expert"
    },
    {
      id: 2,
      candidate_id: 1,
      candidate_skill_id: 2, // React
      proficiency_level: "expert"
    },
    {
      id: 3,
      candidate_id: 1,
      candidate_skill_id: 3, // Node.js
      proficiency_level: "intermediate"
    },
    {
      id: 4,
      candidate_id: 1,
      candidate_skill_id: 8, // AWS
      proficiency_level: "beginner"
    }
  ],

  // Job applications
  job_applications: [
    {
      id: 1,
      job_id: 1,
      candidate_id: 1,
      status: "applied",
      cover_letter: "I am excited to apply for the Senior Marketing Manager position...",
      applied_at: "2024-01-05T15:30:00Z",
      updated_at: "2024-01-05T15:30:00Z"
    },
    {
      id: 2,
      job_id: 3,
      candidate_id: 1,
      status: "shortlisted",
      cover_letter: "As a full stack developer with 5 years of experience...",
      applied_at: "2024-01-07T11:45:00Z",
      updated_at: "2024-01-07T14:20:00Z"
    }
  ],

  // Platform statistics (for admin dashboard)
  platform_stats: {
    total_clients: 2,
    pending_requests: 1,
    active_jobs: 3,
    total_candidates: 2,
    total_applications: 2,
    jobs_posted_this_month: 3,
    new_candidates_this_month: 2
  },

  // Audit logs
  audit_logs: []
};

// Helper functions to simulate database queries
export const findUserByEmail = (email, userType) => {
  switch (userType) {
    case 'admin':
      return mockData.administrators.find(admin => admin.email === email);
    case 'client':
      return mockData.clients.find(client => client.email === email);
    case 'candidate':
      return mockData.candidates.find(candidate => candidate.email === email);
    default:
      return null;
  }
};

export const authenticateUser = (email, password, userType) => {
  let user = null;
  
  switch (userType) {
    case 'admin':
      user = mockData.administrators.find(admin => admin.email === email);
      if (user && user.password_hash === password) {
        const { password_hash: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
      break;
    case 'client':
      user = mockData.clients.find(client => client.email === email);
      if (user && user.password_hash === password) {
        const { password_hash: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
      break;
    case 'candidate':
      user = mockData.candidates.find(candidate => candidate.email === email);
      if (user && user.password_hash === password) {
        const { password_hash: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
      break;
    default:
      return null;
  }
  
  return null;
};

export const getClientRequests = () => mockData.clients_requests;
export const getClients = () => mockData.clients;
export const getJobs = () => mockData.jobs;
export const getCandidates = () => mockData.candidates;
export const getPlatformStats = () => mockData.platform_stats;

// Get jobs for a specific client
export const getJobsByClient = (clientId) => {
  return mockData.jobs.filter(job => job.client_id === clientId);
};

// Get applications for a specific job
export const getApplicationsByJob = (jobId) => {
  return mockData.job_applications.filter(app => app.job_id === jobId);
};

// Get applications for a specific candidate
export const getApplicationsByCandidate = (candidateId) => {
  return mockData.job_applications.filter(app => app.candidate_id === candidateId);
};

// Get client users for a specific client
export const getClientUsers = (clientId) => {
  return mockData.client_users.filter(user => user.client_id === clientId);
};
// Get candidate profile data
export const getCandidatePersonalInfo = (candidateId) => {
  return mockData.candidate_personal_info.find(info => info.candidate_id === candidateId);
};

export const getCandidateFamilyInfo = (candidateId) => {
  return mockData.candidate_family_info.find(info => info.candidate_id === candidateId);
};

export const getCandidateBankInfo = (candidateId) => {
  return mockData.candidate_bank_info.find(info => info.candidate_id === candidateId);
};

export const getCandidateVehicleInfo = (candidateId) => {
  return mockData.candidate_vehicle_info.find(info => info.candidate_id === candidateId);
};

export const getCandidateEducation = (candidateId) => {
  return mockData.candidate_education.filter(edu => edu.candidate_id === candidateId);
};

export const getCandidateExperiences = (candidateId) => {
  return mockData.candidate_experiences.filter(exp => exp.candidate_id === candidateId);
};

export const getCandidateProjects = (candidateId) => {
  return mockData.candidate_projects.filter(project => project.candidate_id === candidateId);
};

export const getCandidateSkills = (candidateId) => {
  const candidateSkills = mockData.candidate_skills_map.filter(cs => cs.candidate_id === candidateId);
  return candidateSkills.map(cs => {
    const skill = mockData.skills.find(s => s.id === cs.candidate_skill_id);
    return {
      ...cs,
      skill_name: skill?.name || 'Unknown Skill',
      skill_category: skill?.category || 'General'
    };
  });
};

export const getCandidateApplicationStatus = (candidateId) => {
  return mockData.candidate_application_status.find(status => status.candidate_id === candidateId);
};

// Audit logging functions
export const createAuditLog = (entityType, entityId, action, userId, userRole, changes, metadata = {}) => {
  const auditLog = {
    id: Date.now() + Math.random(),
    entityType,
    entityId: entityId.toString(),
    action,
    userId: userId.toString(),
    userRole,
    timestamp: new Date().toISOString(),
    changes: changes || [],
    metadata
  };
  
  mockData.audit_logs.push(auditLog);
  return auditLog;
};

export const getAuditLogs = (filters = {}) => {
  let logs = [...mockData.audit_logs];
  
  // Filter by entity type
  if (filters.entityType) {
    logs = logs.filter(log => log.entityType === filters.entityType);
  }
  
  // Filter by action
  if (filters.action) {
    logs = logs.filter(log => log.action === filters.action);
  }
  
  // Filter by user
  if (filters.userId) {
    logs = logs.filter(log => log.userId === filters.userId.toString());
  }
  
  // Filter by date range
  if (filters.startDate) {
    logs = logs.filter(log => new Date(log.timestamp) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    logs = logs.filter(log => new Date(log.timestamp) <= new Date(filters.endDate));
  }
  
  // Sort by timestamp (newest first)
  logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  return logs;
};

export const getAuditLogById = (id) => {
  return mockData.audit_logs.find(log => log.id === id);
};