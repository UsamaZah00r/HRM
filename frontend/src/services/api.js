import axios from "axios"
// api.js - Updated to match backend routes
const API_URL = 'http://localhost:5000/api';

// Utility function to check if token is expired (FIXED)
export const isTokenExpired = () => {
  const token = localStorage.getItem('hrm_token');
  
  if (!token) {
    return true;
  }
  
  try {
    // Decode the JWT token to check expiry
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    const decoded = JSON.parse(jsonPayload);
    const currentTime = Math.floor(Date.now() / 1000);
    
    // FIXED: Check if token is expired
    if (decoded.exp && decoded.exp < currentTime) {
      console.log('Token expired at:', new Date(decoded.exp * 1000));
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error decoding token:', error);
    return true;
  }
};

// SINGLE consistent function for getting headers (FIXED - No auto-redirect)
export const getAuthHeaders = () => {
  const token = localStorage.getItem('hrm_token');
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

// IMPROVED handleResponse with better error handling
export const handleResponse = async (response) => {
  // First check if response is ok
  if (response.ok) {
    // Try to parse JSON, but handle empty responses
    try {
      const data = await response.json();
      return data;
    } catch (error) {
      // Response is ok but no JSON body
      return { success: true, message: 'Operation successful' };
    }
  }
  
  // Handle error responses
  let errorData = {};
  try {
    const text = await response.text();
    errorData = text ? JSON.parse(text) : {};
  } catch (e) {
    console.error('Failed to parse error response:', e);
  }
  
  // Create meaningful error messages based on status
  let errorMessage = errorData.message || 'An error occurred';
  
  switch (response.status) {
    case 400:
      errorMessage = errorData.message || 'Bad request';
      break;
    case 401:
      // Check if it's a database timeout causing auth failure
      if (errorData.message && errorData.message.includes('Database connection error')) {
        errorMessage = 'Authentication failed due to database connection. Please try again in a moment.';
      } else {
        errorMessage = errorData.message || 'Authentication required. Please login again.';
      }
      break;
    case 403:
      errorMessage = errorData.message || 'Access forbidden';
      break;
    case 404:
      errorMessage = errorData.message || 'Resource not found';
      break;
    case 408:
      errorMessage = 'Request timeout. Please check your internet connection and try again.';
      break;
    case 409:
      errorMessage = errorData.message || 'Conflict occurred';
      break;
    case 422:
      errorMessage = errorData.message || 'Validation failed';
      break;
    case 500:
      errorMessage = errorData.message || 'Internal server error';
      break;
    case 503:
      errorMessage = 'Database connection error. Please check your internet connection and try again in a moment.';
      break;
    default:
      errorMessage = errorData.message || `HTTP error! status: ${response.status}`;
  }
  
  // Log detailed error for debugging
  console.error('API Error:', {
    status: response.status,
    url: response.url,
    message: errorMessage,
    details: errorData.details || errorData
  });
  
  // Create error object with status for better handling
  const error = new Error(errorMessage);
  error.status = response.status;
  error.data = errorData;
  throw error;
};

// Enhanced fetch helper with token validation
const apiFetch = async (url, options = {}) => {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: { ...getAuthHeaders(), ...options.headers },
    credentials: 'include'
  });
  
  return handleResponse(response);
};

// API object for making requests
export const api = {
  get: async (url, params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    return apiFetch(`${url}${queryParams ? `?${queryParams}` : ''}`, {
      method: 'GET'
    });
  },

  post: async (url, data = {}) => {
    return apiFetch(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  put: async (url, data = {}) => {
    return apiFetch(url, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  patch: async (url, data = {}) => {
    return apiFetch(url, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  delete: async (url, data = {}) => {
    return apiFetch(url, {
      method: 'DELETE',
      body: data ? JSON.stringify(data) : undefined
    });
  }
};

// Auth API
export const authAPI = {
  login: async (email, password, userType) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, userType }),
    });
    return handleResponse(response);
  },

  registerCandidate: async (data) => {
    const response = await fetch(`${API_URL}/auth/register/candidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  registerCompany: async (data) => {
    const response = await fetch(`${API_URL}/auth/register/company`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  getCurrentUser: async () => {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  refreshToken: async () => {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  logout: async () => {
    try {
      // Try to call backend logout
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
    } catch (error) {
      console.warn('Backend logout failed, clearing local storage only');
    } finally {
      // Always clear local storage
      localStorage.removeItem('hrm_token');
      localStorage.removeItem('hrm_user');
    }
    
    return { success: true, message: 'Logged out successfully' };
  },

  forgotPassword: async (email, userType) => {
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, userType }),
    });
    return handleResponse(response);
  },
  
  resetPassword: async (token, newPassword, userType) => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword, userType }),
    });
    return handleResponse(response);
  },
  
  changePassword: async (currentPassword, newPassword) => {
    const token = localStorage.getItem('hrm_token');
    const response = await fetch(`${API_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return handleResponse(response);
  }
};

// Admin API
export const adminAPI = {
  getDashboard: async () => {
    const response = await fetch(`${API_URL}/admin/dashboard`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getClients: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/admin/clients${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getClientDetails: async (id) => {
    const response = await fetch(`${API_URL}/admin/clients/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  updateClientStatus: async (id, data) => {
    const response = await fetch(`${API_URL}/admin/clients/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  getClientRequests: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/admin/client-requests${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  approveClientRequest: async (id) => {
    const response = await fetch(`${API_URL}/admin/client-requests/${id}/approve`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  rejectClientRequest: async (id, reason) => {
    const response = await fetch(`${API_URL}/admin/client-requests/${id}/reject`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    });
    return handleResponse(response);
  },

  deleteClient: async (id) => {
    const response = await fetch(`${API_URL}/admin/clients/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
};

// Client API - UPDATED TO MATCH BACKEND
export const clientAPI = {
  // === These routes are in clientRoutes.js ===
  getDashboard: async () => {
    const response = await fetch(`${API_URL}/client/dashboard`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getProfile: async () => {
    const response = await fetch(`${API_URL}/client/profile`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  updateProfile: async (data) => {
    const response = await fetch(`${API_URL}/client/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  // === These routes are in clientJobsRoutes.js ===
  // FIXED: Changed from /client/jobs to /client/jobs (this is correct)
  getJobs: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/client/jobs${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  createJob: async (data) => {
    const response = await fetch(`${API_URL}/client/jobs`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  
  updateJob: async (id, data) => {
    const response = await fetch(`${API_URL}/client/jobs/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  
  deleteJob: async (id) => {
    const response = await fetch(`${API_URL}/client/jobs/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
  
  // FIXED: These endpoints likely don't exist in backend
  bulkUpdateJobs: async (data) => {
    const response = await fetch(`${API_URL}/client/jobs/bulk`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  
  bulkDeleteJobs: async (data) => {
    const response = await fetch(`${API_URL}/client/jobs/bulk`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  
  // FIXED: Applications routes are in clientJobsRoutes.js
  getApplications: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    // CHANGED: From /client/applications to /client/jobs/applications
    const response = await fetch(`${API_URL}/client/jobs/applications${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  updateApplicationStatus: async (applicationId, data) => {
    // CHANGED: From /client/applications/ to /client/jobs/applications/
    const response = await fetch(`${API_URL}/client/jobs/applications/${applicationId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  getJobStats: async (clientId) => {
    const response = await fetch(`${API_URL}/client/jobs/stats/${clientId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
  
  getJobApplicationsCount: async (jobIds) => {
    const queryParams = new URLSearchParams({ job_ids: jobIds.join(',') }).toString();
    const response = await fetch(`${API_URL}/client/jobs/applications/count${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getJobDetails: async (jobId) => {
    const response = await fetch(`${API_URL}/client/jobs/${jobId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
};

// Candidate API - IMPROVED WITH BETTER ERROR HANDLING
export const candidateAPI = {
  getDashboard: async () => {
    const response = await fetch(`${API_URL}/candidate/dashboard`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getProfile: async () => {
    const response = await fetch(`${API_URL}/candidate/profile`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getCompleteProfile: async () => {
    const response = await fetch(`${API_URL}/candidate/profile/complete`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  updateBasicProfile: async (data) => {
    const response = await fetch(`${API_URL}/candidate/profile/basic`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updatePersonalInfo: async (data) => {
    const response = await fetch(`${API_URL}/candidate/profile/personal`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateFamilyInfo: async (data) => {
    const response = await fetch(`${API_URL}/candidate/profile/family`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateBankInfo: async (data) => {
    const response = await fetch(`${API_URL}/candidate/profile/bank`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateVehicleInfo: async (data) => {
    const response = await fetch(`${API_URL}/candidate/profile/vehicle`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  uploadPhoto: async (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    
    const token = localStorage.getItem('hrm_token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/candidate/profile/photo`, {
      method: 'POST',
      headers: headers,
      body: formData,
    });
    return handleResponse(response);
  },

  // Education endpoints
  addEducation: async (data) => {
    const response = await fetch(`${API_URL}/candidate/education`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateEducation: async (id, data) => {
    const response = await fetch(`${API_URL}/candidate/education/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  deleteEducation: async (id) => {
    const response = await fetch(`${API_URL}/candidate/education/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Experience endpoints
  addExperience: async (data) => {
    const response = await fetch(`${API_URL}/candidate/experience`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateExperience: async (id, data) => {
    const response = await fetch(`${API_URL}/candidate/experience/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  deleteExperience: async (id) => {
    const response = await fetch(`${API_URL}/candidate/experience/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Project endpoints
  addProject: async (data) => {
    const response = await fetch(`${API_URL}/candidate/projects`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateProject: async (id, data) => {
    const response = await fetch(`${API_URL}/candidate/projects/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  deleteProject: async (id) => {
    const response = await fetch(`${API_URL}/candidate/projects/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Skills endpoints
  getSkills: async () => {
    const response = await fetch(`${API_URL}/candidate/skills`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  addSkill: async (data) => {
    const response = await fetch(`${API_URL}/candidate/skills`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateSkill: async (id, data) => {
    const response = await fetch(`${API_URL}/candidate/skills/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  deleteSkill: async (id) => {
    const response = await fetch(`${API_URL}/candidate/skills/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Job-related endpoints
  getJobs: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/candidate/jobs${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getJob: async (jobId) => {
    const response = await fetch(`${API_URL}/candidate/jobs/${jobId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  applyForJob: async (jobId) => {
    const response = await fetch(`${API_URL}/candidate/jobs/${jobId}/apply`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getApplications: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/candidate/applications${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  withdrawApplication: async (applicationId) => {
    const response = await fetch(`${API_URL}/candidate/application/${applicationId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  uploadCV: async (file) => {
    const formData = new FormData();
    formData.append('cv', file);
    
    const token = localStorage.getItem('hrm_token'); // FIXED: Use hrm_token instead of token
    console.log('Uploading CV with token:', token ? token.substring(0, 20) + '...' : 'No token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    try {
      const response = await axios.post(`${API_URL}/candidate/profile/cv`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
        timeout: 30000 // 30 second timeout for file upload
      });
      return response.data;
    } catch (error) {
      console.error('CV upload error details:', error);
      if (error.response) {
        // The request was made and the server responded with a status code
        throw new Error(error.response.data?.message || `Upload failed: ${error.response.status}`);
      } else if (error.request) {
        // The request was made but no response was received
        throw new Error('No response from server. Please check your connection.');
      } else {
        // Something happened in setting up the request
        throw new Error(error.message || 'Failed to upload CV');
      }
    }
  },
  
  getCVInfo: async () => {
    const token = localStorage.getItem('hrm_token'); // FIXED: Use hrm_token
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    try {
      const response = await axios.get(`${API_URL}/candidate/profile/cv`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Get CV info error:', error);
      if (error.response) {
        throw new Error(error.response.data?.message || 'Failed to fetch CV info');
      }
      throw new Error('Network error while fetching CV info');
    }
  },
  
  deleteCV: async () => {
    const token = localStorage.getItem('hrm_token'); // FIXED: Use hrm_token
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    try {
      const response = await axios.delete(`${API_URL}/candidate/profile/cv`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Delete CV error:', error);
      if (error.response) {
        throw new Error(error.response.data?.message || 'Failed to delete CV');
      }
      throw new Error('Network error while deleting CV');
    }
  },
  
  downloadCV: async () => {
    const token = localStorage.getItem('hrm_token'); // FIXED: Use hrm_token
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    try {
      const response = await axios.get(`${API_URL}/candidate/download/cv`, {
        headers: { 'Authorization': `Bearer ${token}` },
        responseType: 'blob',
        timeout: 30000
      });
      return response.data;
    } catch (error) {
      console.error('Download CV error:', error);
      if (error.response) {
        throw new Error(error.response.data?.message || 'Failed to download CV');
      }
      throw new Error('Network error while downloading CV');
    }
  }

};

// Admin Client Requests API
export const adminClientRequestsAPI = {
  getClientRequests: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/admin/client-requests${queryParams ? `?${queryParams}` : ''}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getClientRequestDetails: async (id) => {
    const response = await fetch(`${API_URL}/admin/client-requests/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  approveClientRequest: async (id) => {
    const response = await fetch(`${API_URL}/admin/client-requests/${id}/approve`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  rejectClientRequest: async (id, reason) => {
    const response = await fetch(`${API_URL}/admin/client-requests/${id}/reject`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    });
    return handleResponse(response);
  },

  createClientDirectly: async (data) => {
    const response = await fetch(`${API_URL}/admin/client-requests/create-direct`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  getClientRequestsStats: async () => {
    const response = await fetch(`${API_URL}/admin/client-requests/stats`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    try {
      const response = await fetch(`${API_URL.replace('/api', '')}/health`);
      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }
      return response.json();
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  },
};

// Admin Management API
export const adminManagementAPI = {
  getAdmins: async () => {
    const response = await fetch(`${API_URL}/admin/management`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getAdminRoles: async () => {
    const response = await fetch(`${API_URL}/admin/management/roles`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  createAdmin: async (data) => {
    const response = await fetch(`${API_URL}/admin/management`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  updateAdminStatus: async (id, isActive) => {
    const response = await fetch(`${API_URL}/admin/management/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isActive }),
    });
    return handleResponse(response);
  },

  deleteAdmin: async (id) => {
    const response = await fetch(`${API_URL}/admin/management/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  resetAdminPassword: async (id, password) => {
    const response = await fetch(`${API_URL}/admin/management/${id}/reset-password`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ password }),
    });
    return handleResponse(response);
  },
};

// Job Service - UPDATED
export const jobService = {
  getJobsByClient: async (clientId, filters = {}) => {
    try {
      return await clientAPI.getJobs({ client_id: clientId, ...filters });
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw error;
    }
  },

  createJob: async (jobData) => {
    try {
      return await clientAPI.createJob(jobData);
    } catch (error) {
      console.error('Error creating job:', error);
      throw error;
    }
  },

  updateJob: async (jobId, jobData) => {
    try {
      return await clientAPI.updateJob(jobId, jobData);
    } catch (error) {
      console.error('Error updating job:', error);
      throw error;
    }
  },

  deleteJob: async (jobId) => {
    try {
      return await clientAPI.deleteJob(jobId);
    } catch (error) {
      console.error('Error deleting job:', error);
      throw error;
    }
  },

  // NOTE: These bulk endpoints likely don't exist in backend
  bulkUpdateJobs: async (jobIds, updateData) => {
    try {
      return await clientAPI.bulkUpdateJobs({
        job_ids: jobIds,
        ...updateData
      });
    } catch (error) {
      console.error('Error bulk updating jobs:', error);
      throw error;
    }
  },

  bulkDeleteJobs: async (jobIds) => {
    try {
      return await clientAPI.bulkDeleteJobs({ job_ids: jobIds });
    } catch (error) {
      console.error('Error bulk deleting jobs:', error);
      throw error;
    }
  },

  getJobStats: async (clientId) => {
    try {
      return await clientAPI.getJobStats(clientId);
    } catch (error) {
      console.error('Error fetching job stats:', error);
      throw error;
    }
  },

  getJobApplicationsCount: async (jobIds) => {
    try {
      return await clientAPI.getJobApplicationsCount(jobIds);
    } catch (error) {
      console.error('Error fetching applications count:', error);
      throw error;
    }
  },

  getJobById: async (jobId) => {
    try {
      return await clientAPI.getJobDetails(jobId);
    } catch (error) {
      console.error('Error fetching job details:', error);
      throw error;
    }
  }
};

// Export all APIs as default object
export default {
  api,
  authAPI,
  adminAPI,
  clientAPI,
  candidateAPI,
  adminClientRequestsAPI,
  healthAPI,
  adminManagementAPI,
  jobService,
  getAuthHeaders,
  handleResponse,
  isTokenExpired
};