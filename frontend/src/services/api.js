const API_URL = 'http://localhost:5000/api';

// SINGLE consistent function for getting headers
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
      errorMessage = errorData.message || 'Authentication required';
      break;
    case 403:
      errorMessage = errorData.message || 'Access forbidden';
      break;
    case 404:
      errorMessage = errorData.message || 'Resource not found';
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
  
  throw new Error(errorMessage);
};

// Generic fetch helper function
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

// Client API
export const clientAPI = {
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
  }
};

// Candidate API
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

  updateBasicProfile: async (data) => {
    const response = await fetch(`${API_URL}/candidate/profile/basic`, {
      method: 'PUT',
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

  getJobs: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/candidate/jobs${queryParams ? `?${queryParams}` : ''}`, {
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
};

// Admin Client Requests API (for the new routes)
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

// Job Service (now using the clientAPI or direct fetch)
export const jobService = {
  // Get all jobs for a client
  getJobsByClient: async (clientId, filters = {}) => {
    try {
      return await clientAPI.getJobs({ client_id: clientId, ...filters });
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw error;
    }
  },

  // Create a new job
  createJob: async (jobData) => {
    try {
      return await clientAPI.createJob(jobData);
    } catch (error) {
      console.error('Error creating job:', error);
      throw error;
    }
  },

  // Update a job
  updateJob: async (jobId, jobData) => {
    try {
      return await clientAPI.updateJob(jobId, jobData);
    } catch (error) {
      console.error('Error updating job:', error);
      throw error;
    }
  },

  // Delete a job
  deleteJob: async (jobId) => {
    try {
      return await clientAPI.deleteJob(jobId);
    } catch (error) {
      console.error('Error deleting job:', error);
      throw error;
    }
  },

  // Bulk update jobs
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

  // Bulk delete jobs
  bulkDeleteJobs: async (jobIds) => {
    try {
      return await clientAPI.bulkDeleteJobs({ job_ids: jobIds });
    } catch (error) {
      console.error('Error bulk deleting jobs:', error);
      throw error;
    }
  },

  // Get job statistics
  getJobStats: async (clientId) => {
    try {
      return await clientAPI.getJobStats(clientId);
    } catch (error) {
      console.error('Error fetching job stats:', error);
      throw error;
    }
  },

  // Get job applications count
  getJobApplicationsCount: async (jobIds) => {
    try {
      return await clientAPI.getJobApplicationsCount(jobIds);
    } catch (error) {
      console.error('Error fetching applications count:', error);
      throw error;
    }
  },

  // Get single job details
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
  handleResponse
};