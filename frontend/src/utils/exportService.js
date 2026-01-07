// Export service for generating CSV and PDF files
import { mockData } from '../data/mockData';

// CSV Export Functions
export const generateCSV = (data, headers) => {
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      // Handle values that might contain commas or quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value || '';
    }).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
};

// Export clients data
export const exportClients = (format = 'csv', filters = {}) => {
  let clients = [...mockData.clients];
  
  // Apply filters
  if (filters.status) {
    if (filters.status === 'active') {
      clients = clients.filter(c => c.is_active);
    } else if (filters.status === 'inactive') {
      clients = clients.filter(c => !c.is_active);
    }
  }
  
  if (filters.verified !== undefined) {
    clients = clients.filter(c => c.is_verified === filters.verified);
  }
  
  if (filters.startDate) {
    clients = clients.filter(c => new Date(c.created_at) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    clients = clients.filter(c => new Date(c.created_at) <= new Date(filters.endDate));
  }

  const headers = [
    'id', 'company_name', 'email', 'phone', 'business_type', 
    'employees_count', 'is_active', 'is_verified', 'created_at', 'updated_at'
  ];

  if (format === 'csv') {
    const csvData = generateCSV(clients, headers);
    return {
      data: csvData,
      filename: `clients_export_${new Date().toISOString().split('T')[0]}.csv`,
      mimeType: 'text/csv'
    };
  }
  
  // For PDF, return structured data
  return {
    data: clients,
    headers,
    filename: `clients_export_${new Date().toISOString().split('T')[0]}.pdf`,
    mimeType: 'application/pdf'
  };
};

// Export jobs data
export const exportJobs = (format = 'csv', filters = {}) => {
  let jobs = [...mockData.jobs];
  
  // Apply filters
  if (filters.status) {
    jobs = jobs.filter(j => j.status === filters.status);
  }
  
  if (filters.clientId) {
    jobs = jobs.filter(j => j.client_id === parseInt(filters.clientId));
  }
  
  if (filters.startDate) {
    jobs = jobs.filter(j => new Date(j.posted_at) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    jobs = jobs.filter(j => new Date(j.posted_at) <= new Date(filters.endDate));
  }

  // Enrich with client information
  const enrichedJobs = jobs.map(job => {
    const client = mockData.clients.find(c => c.id === job.client_id);
    const location = mockData.locations.find(l => l.id === job.location_id);
    const category = mockData.job_categories.find(c => c.id === job.category_id);
    
    return {
      ...job,
      client_name: client?.company_name || 'Unknown',
      location_name: location ? `${location.city}, ${location.state}` : 'Unknown',
      category_name: category?.name || 'Unknown'
    };
  });

  const headers = [
    'id', 'title', 'client_name', 'location_name', 'category_name', 
    'job_type', 'salary_min', 'salary_max', 'status', 'posted_at', 'expires_at'
  ];

  if (format === 'csv') {
    const csvData = generateCSV(enrichedJobs, headers);
    return {
      data: csvData,
      filename: `jobs_export_${new Date().toISOString().split('T')[0]}.csv`,
      mimeType: 'text/csv'
    };
  }
  
  return {
    data: enrichedJobs,
    headers,
    filename: `jobs_export_${new Date().toISOString().split('T')[0]}.pdf`,
    mimeType: 'application/pdf'
  };
};

// Export candidates data
export const exportCandidates = (format = 'csv', filters = {}) => {
  let candidates = [...mockData.candidates];
  
  // Apply filters
  if (filters.status) {
    candidates = candidates.filter(c => c.status === filters.status);
  }
  
  if (filters.verified !== undefined) {
    candidates = candidates.filter(c => c.is_verified === filters.verified);
  }
  
  if (filters.startDate) {
    candidates = candidates.filter(c => new Date(c.created_at) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    candidates = candidates.filter(c => new Date(c.created_at) <= new Date(filters.endDate));
  }

  const headers = [
    'id', 'first_name', 'last_name', 'email', 'phone', 'current_designation',
    'current_company', 'is_active', 'is_verified', 'status', 'created_at', 'last_time'
  ];

  if (format === 'csv') {
    const csvData = generateCSV(candidates, headers);
    return {
      data: csvData,
      filename: `candidates_export_${new Date().toISOString().split('T')[0]}.csv`,
      mimeType: 'text/csv'
    };
  }
  
  return {
    data: candidates,
    headers,
    filename: `candidates_export_${new Date().toISOString().split('T')[0]}.pdf`,
    mimeType: 'application/pdf'
  };
};

// Export audit logs
export const exportAuditLogs = (format = 'csv', filters = {}) => {
  let logs = [...mockData.audit_logs];
  
  // Apply filters
  if (filters.entityType) {
    logs = logs.filter(l => l.entityType === filters.entityType);
  }
  
  if (filters.action) {
    logs = logs.filter(l => l.action === filters.action);
  }
  
  if (filters.userId) {
    logs = logs.filter(l => l.userId === filters.userId.toString());
  }
  
  if (filters.startDate) {
    logs = logs.filter(l => new Date(l.timestamp) >= new Date(filters.startDate));
  }
  
  if (filters.endDate) {
    logs = logs.filter(l => new Date(l.timestamp) <= new Date(filters.endDate));
  }

  // Flatten the logs for CSV export
  const flattenedLogs = logs.map(log => ({
    id: log.id,
    entityType: log.entityType,
    entityId: log.entityId,
    action: log.action,
    userId: log.userId,
    userRole: log.userRole,
    timestamp: log.timestamp,
    changes_count: log.changes.length,
    changes_summary: log.changes.map(c => `${c.field}: ${c.oldValue} → ${c.newValue}`).join('; ')
  }));

  const headers = [
    'id', 'entityType', 'entityId', 'action', 'userId', 'userRole', 
    'timestamp', 'changes_count', 'changes_summary'
  ];

  if (format === 'csv') {
    const csvData = generateCSV(flattenedLogs, headers);
    return {
      data: csvData,
      filename: `audit_logs_export_${new Date().toISOString().split('T')[0]}.csv`,
      mimeType: 'text/csv'
    };
  }
  
  return {
    data: flattenedLogs,
    headers,
    filename: `audit_logs_export_${new Date().toISOString().split('T')[0]}.pdf`,
    mimeType: 'application/pdf'
  };
};

// Download file helper
export const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

// Generate secure download link (simulated)
export const generateSecureDownloadLink = async (exportData) => {
  // In a real application, this would upload to a secure server
  // and return a time-limited download URL
  const linkId = Date.now().toString(36) + Math.random().toString(36).substr(2);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    linkId,
    downloadUrl: `#download/${linkId}`,
    expiresAt: expiresAt.toISOString(),
    filename: exportData.filename,
    size: new Blob([exportData.data]).size
  };
};

// Background export processing (simulated)
export const processLargeExport = async (exportType, filters, format, onProgress) => {
  const totalSteps = 5;
  let currentStep = 0;
  
  const updateProgress = (step, message) => {
    currentStep = step;
    onProgress({
      step: currentStep,
      total: totalSteps,
      percentage: Math.round((currentStep / totalSteps) * 100),
      message
    });
  };
  
  updateProgress(1, 'Preparing export...');
  await new Promise(resolve => setTimeout(resolve, 500));
  
  updateProgress(2, 'Filtering data...');
  await new Promise(resolve => setTimeout(resolve, 800));
  
  updateProgress(3, 'Generating export file...');
  let exportData;
  switch (exportType) {
    case 'clients':
      exportData = exportClients(format, filters);
      break;
    case 'jobs':
      exportData = exportJobs(format, filters);
      break;
    case 'candidates':
      exportData = exportCandidates(format, filters);
      break;
    case 'audit_logs':
      exportData = exportAuditLogs(format, filters);
      break;
    default:
      throw new Error('Unknown export type');
  }
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  updateProgress(4, 'Creating secure download link...');
  const downloadLink = await generateSecureDownloadLink(exportData);
  
  updateProgress(5, 'Export complete!');
  
  return {
    ...downloadLink,
    exportData
  };
};