import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaCheck, FaTimes, FaEye, FaClock, FaBuilding, FaPhone, FaEnvelope,
  FaUsers, FaPlus, FaSearch, FaChartLine, FaUser, FaDownload, FaCopy
} from 'react-icons/fa';
import { adminClientRequestsAPI } from '../services/api';

const AdminClientRequests = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [passwordModal, setPasswordModal] = useState(null);
  const [creatingClient, setCreatingClient] = useState(false);
  
  // Form state for creating client directly
  const [newClient, setNewClient] = useState({
    company_name: '',
    company_email: '',
    company_phone: '',
    company_website: '',
    industry_type: '',
    company_size: '',
    hr_full_name: '',
    hr_email: '',
    hr_phone: '',
    password: ''
  });

  // Helper function to generate random password
  const generatePassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchRequests();
    fetchStats();
  }, []);

  // Filter requests when status or search changes
  useEffect(() => {
    let filtered = requests;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.request_status === statusFilter);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(request =>
        request.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.company_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.industry_type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRequests(filtered);
  }, [requests, statusFilter, searchTerm]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const result = await adminClientRequestsAPI.getClientRequests();
      
      if (result.success) {
        setRequests(result.data);
        setFilteredRequests(result.data);
      } else {
        error(result.message || 'Failed to fetch client requests');
      }
    } catch (err) {
      error('Failed to fetch client requests: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const result = await adminClientRequestsAPI.getClientRequestsStats();
      if (result.success) {
        setStats(result.data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleApproveRequest = async (requestId) => {
    try {
      const result = await adminClientRequestsAPI.approveClientRequest(requestId);
      
      if (result.success) {
        // Update the request in state
        setRequests(prev => prev.map(request => 
          request.id === requestId 
            ? { 
                ...request, 
                request_status: 'approved', 
                approved_at: new Date().toISOString(),
                approved_by_administrator_id: user.id,
                client_id: result.data.clientId,
                is_client_active: true
              }
            : request
        ));
        
        // Show password modal with generated credentials
        setPasswordModal({
          companyEmail: result.data.companyEmail,
          tempPassword: result.data.tempPassword,
          clientId: result.data.clientId
        });
        
        success('Client request approved successfully!');
        fetchStats(); // Refresh stats
      } else {
        error(result.message || 'Failed to approve request');
      }
    } catch (err) {
      error('Failed to approve request: ' + err.message);
    }
  };

  const handleRejectRequest = async (requestId) => {
    const reason = prompt('Please enter reason for rejection (optional):');
    
    try {
      const result = await adminClientRequestsAPI.rejectClientRequest(requestId, reason);
      
      if (result.success) {
        setRequests(prev => prev.map(request => 
          request.id === requestId 
            ? { 
                ...request, 
                request_status: 'rejected', 
                updated_at: new Date().toISOString(),
                approved_by_administrator_id: user.id
              }
            : request
        ));
        success('Client request rejected successfully!');
        fetchStats(); // Refresh stats
      } else {
        error(result.message || 'Failed to reject request');
      }
    } catch (err) {
      error('Failed to reject request: ' + err.message);
    }
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setCreatingClient(true);
    
    try {
      console.log('📝 Admin creating client with data:', newClient);
      
      // Generate password if not provided
      const password = newClient.password || generatePassword();
      
      // Prepare data for the admin endpoint (snake_case as expected by backend)
      const requestData = {
        company_name: newClient.company_name,
        company_email: newClient.company_email,
        company_phone: newClient.company_phone,
        company_website: newClient.company_website || '',
        industry_type: newClient.industry_type,
        company_size: newClient.company_size,
        hr_full_name: newClient.hr_full_name,
        hr_email: newClient.hr_email,
        hr_phone: newClient.hr_phone || '',
        password: password
      };
      
      console.log('📤 Sending to admin create-direct endpoint:', requestData);
      
      // Use the admin create-direct endpoint
      const result = await adminClientRequestsAPI.createClientDirectly(requestData);
      
      console.log('📥 Admin create-direct response:', result);
      
      if (result.success) {
        // Create a simulated request object for the UI
        const simulatedRequest = {
          id: result.data.requestId || Date.now(),
          company_name: newClient.company_name,
          company_email: newClient.company_email,
          company_phone: newClient.company_phone,
          company_website: newClient.company_website || '',
          industry_type: newClient.industry_type,
          company_size: newClient.company_size,
          request_status: 'approved',
          created_at: new Date().toISOString(),
          approved_at: new Date().toISOString(),
          approved_by_administrator_id: user.id,
          approved_by_name: `${user.first_name} ${user.last_name}`,
          client_id: result.data.clientId,
          is_client_active: true,
          note: 'Created directly by admin'
        };
        
        // Add to the requests list
        setRequests(prev => [simulatedRequest, ...prev]);
        setShowCreateModal(false);
        
        // Show password modal with credentials
        setPasswordModal({
          companyEmail: result.data.companyEmail,
          hrEmail: result.data.hrEmail,
          password: result.data.password,
          clientId: result.data.clientId,
          note: 'Company created successfully by admin'
        });
        
        success('Client created successfully!');
        fetchStats(); // Refresh stats
        
        // Reset form
        setNewClient({
          company_name: '',
          company_email: '',
          company_phone: '',
          company_website: '',
          industry_type: '',
          company_size: '',
          hr_full_name: '',
          hr_email: '',
          hr_phone: '',
          password: ''
        });
      } else {
        error(result.message || 'Failed to create client');
      }
    } catch (err) {
      console.error('❌ Create client error:', err);
      error('Failed to create client: ' + (err.message || 'Unknown error'));
    } finally {
      setCreatingClient(false);
    }
  };

  const handleViewDetails = async (request) => {
    try {
      const result = await adminClientRequestsAPI.getClientRequestDetails(request.id);
      
      if (result.success) {
        setSelectedRequest(result.data);
        setShowDetailsModal(true);
      } else {
        error(result.message || 'Failed to fetch request details');
      }
    } catch (err) {
      error('Failed to fetch request details: ' + err.message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      success('Copied to clipboard!');
    }).catch(err => {
      error('Failed to copy: ' + err.message);
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return FaClock;
      case 'approved': return FaCheck;
      case 'rejected': return FaTimes;
      default: return FaClock;
    }
  };

  const statusCounts = {
    all: requests.length,
    pending: requests.filter(r => r.request_status === 'pending').length,
    approved: requests.filter(r => r.request_status === 'approved').length,
    rejected: requests.filter(r => r.request_status === 'rejected').length
  };

  const handleExportRequests = () => {
    const dataToExport = filteredRequests.map(request => ({
      'Company Name': request.company_name,
      'Company Email': request.company_email,
      'Phone': request.company_phone,
      'Industry': request.industry_type,
      'Company Size': request.company_size,
      'Status': request.request_status,
      'Request Date': new Date(request.created_at).toLocaleDateString(),
      'Reviewed Date': request.approved_at ? new Date(request.approved_at).toLocaleDateString() : '',
      'Reviewed By': request.approved_by_name || '',
      'Notes': request.note || ''
    }));

    const csvContent = [
      Object.keys(dataToExport[0] || {}).join(','),
      ...dataToExport.map(row => Object.values(row).map(value => `"${value}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `client-requests-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    success('Data exported successfully!');
  };

  return (
    <DashboardLayout title="Client Requests">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Client Requests Management</h2>
            <p className="text-slate-600">Review and manage company registration requests</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExportRequests}
              disabled={filteredRequests.length === 0}
              className="flex items-center gap-2 px-4 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              <FaDownload />
              Export
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              <FaPlus />
              Create Client Directly
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Requests</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                </div>
                <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
                  <FaChartLine className="text-white text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Pending Review</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <FaClock className="text-yellow-600 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Approved</p>
                  <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaCheck className="text-green-600 text-xl" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Rejected</p>
                  <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <FaTimes className="text-red-600 text-xl" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by company name, email, or industry..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Status ({statusCounts.all})</option>
              <option value="pending">Pending ({statusCounts.pending})</option>
              <option value="approved">Approved ({statusCounts.approved})</option>
              <option value="rejected">Rejected ({statusCounts.rejected})</option>
            </select>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="border-b border-slate-200">
            <nav className="flex overflow-x-auto">
              {[
                { id: 'all', label: 'All Requests', count: statusCounts.all },
                { id: 'pending', label: 'Pending Review', count: statusCounts.pending },
                { id: 'approved', label: 'Approved', count: statusCounts.approved },
                { id: 'rejected', label: 'Rejected', count: statusCounts.rejected }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    statusFilter === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    statusFilter === tab.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading client requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <FaBuilding className="text-4xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No requests found</h3>
            <p className="text-slate-600 mb-4">
              {statusFilter === 'all' 
                ? 'No client requests available at the moment.'
                : `No ${statusFilter} requests found.`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((request) => {
              const StatusIcon = getStatusIcon(request.request_status);
              
              return (
                <div key={request.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {request.company_name[0]}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-xl font-semibold text-slate-900">{request.company_name}</h3>
                            <p className="text-slate-600">{request.industry_type}</p>
                          </div>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.request_status)}`}>
                            <StatusIcon className="text-xs" />
                            {request.request_status.charAt(0).toUpperCase() + request.request_status.slice(1)}
                          </span>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaEnvelope />
                            <span>{request.company_email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaPhone />
                            <span>{request.company_phone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaUsers />
                            <span>{request.company_size}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaClock />
                            <span>Requested {new Date(request.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleViewDetails(request)}
                            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                          >
                            <FaEye />
                            View Details
                          </button>
                          
                          {request.request_status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApproveRequest(request.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                              >
                                <FaCheck />
                                Approve
                              </button>
                              <button
                                onClick={() => handleRejectRequest(request.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                              >
                                <FaTimes />
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create Client Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Client</h2>
              
              <form onSubmit={handleCreateClient} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Name *</label>
                    <input
                      type="text"
                      value={newClient.company_name}
                      onChange={(e) => setNewClient(prev => ({ ...prev, company_name: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Email *</label>
                    <input
                      type="email"
                      value={newClient.company_email}
                      onChange={(e) => setNewClient(prev => ({ ...prev, company_email: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      value={newClient.company_phone}
                      onChange={(e) => setNewClient(prev => ({ ...prev, company_phone: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Website</label>
                    <input
                      type="url"
                      value={newClient.company_website}
                      onChange={(e) => setNewClient(prev => ({ ...prev, company_website: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                      placeholder="https://example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Industry Type *</label>
                    <select
                      value={newClient.industry_type}
                      onChange={(e) => setNewClient(prev => ({ ...prev, industry_type: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Industry</option>
                      <option value="Technology">Technology</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Finance">Finance</option>
                      <option value="Education">Education</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Retail">Retail</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Size *</label>
                    <select
                      value={newClient.company_size}
                      onChange={(e) => setNewClient(prev => ({ ...prev, company_size: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-500">201-500 employees</option>
                      <option value="500+">500+ employees</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">HR Contact Name *</label>
                    <input
                      type="text"
                      value={newClient.hr_full_name}
                      onChange={(e) => setNewClient(prev => ({ ...prev, hr_full_name: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">HR Email *</label>
                    <input
                      type="email"
                      value={newClient.hr_email}
                      onChange={(e) => setNewClient(prev => ({ ...prev, hr_email: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">HR Phone</label>
                    <input
                      type="tel"
                      value={newClient.hr_phone}
                      onChange={(e) => setNewClient(prev => ({ ...prev, hr_phone: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Initial Password</label>
                    <input
                      type="text"
                      value={newClient.password}
                      onChange={(e) => setNewClient(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                      placeholder="Leave empty to auto-generate"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      If left empty, a secure password will be generated automatically
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={creatingClient}
                    className="flex-1 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creatingClient ? 'Creating...' : 'Create Client'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creatingClient}
                    className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Request Details Modal */}
        {showDetailsModal && selectedRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Request Details</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                    <p className="text-slate-900 font-semibold">{selectedRequest.company_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedRequest.request_status)}`}>
                      {selectedRequest.request_status.charAt(0).toUpperCase() + selectedRequest.request_status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <p className="text-slate-900">{selectedRequest.company_email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                    <p className="text-slate-900">{selectedRequest.company_phone}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                    <p className="text-slate-900">{selectedRequest.industry_type}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Company Size</label>
                    <p className="text-slate-900">{selectedRequest.company_size}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Requested Date</label>
                    <p className="text-slate-900">{new Date(selectedRequest.created_at).toLocaleDateString()}</p>
                  </div>
                  {selectedRequest.approved_at && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Reviewed Date</label>
                      <p className="text-slate-900">{new Date(selectedRequest.approved_at).toLocaleDateString()}</p>
                    </div>
                  )}
                  {selectedRequest.approved_by_name && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Reviewed By</label>
                      <p className="text-slate-900">{selectedRequest.approved_by_name}</p>
                    </div>
                  )}
                  {selectedRequest.client_id && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Client ID</label>
                      <p className="text-slate-900 font-mono">{selectedRequest.client_id}</p>
                    </div>
                  )}
                  {selectedRequest.hr_user && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">HR Contact</label>
                        <p className="text-slate-900">{selectedRequest.hr_user.full_name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">HR Email</label>
                        <p className="text-slate-900">{selectedRequest.hr_user.email}</p>
                      </div>
                    </>
                  )}
                </div>

                {selectedRequest.request_status === 'pending' && (
                  <div className="flex gap-4 pt-4 border-t border-slate-200">
                    <button
                      onClick={() => {
                        handleApproveRequest(selectedRequest.id);
                        setShowDetailsModal(false);
                      }}
                      className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                    >
                      Approve Request
                    </button>
                    <button
                      onClick={() => {
                        handleRejectRequest(selectedRequest.id);
                        setShowDetailsModal(false);
                      }}
                      className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                    >
                      Reject Request
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Password Modal */}
        {passwordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Credentials Generated</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 text-sm mb-2">Please save these credentials securely:</p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-green-700 mb-1">Email</label>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 bg-white px-3 py-2 rounded border border-green-200 text-green-900">
                          {passwordModal.companyEmail || passwordModal.hrEmail}
                        </code>
                        <button
                          onClick={() => copyToClipboard(passwordModal.companyEmail || passwordModal.hrEmail)}
                          className="p-2 text-green-600 hover:text-green-800"
                          title="Copy to clipboard"
                        >
                          <FaCopy />
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-green-700 mb-1">Password</label>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 bg-white px-3 py-2 rounded border border-green-200 text-green-900 font-mono">
                          {passwordModal.tempPassword || passwordModal.password}
                        </code>
                        <button
                          onClick={() => copyToClipboard(passwordModal.tempPassword || passwordModal.password)}
                          className="p-2 text-green-600 hover:text-green-800"
                          title="Copy to clipboard"
                        >
                          <FaCopy />
                        </button>
                      </div>
                    </div>
                    
                    {passwordModal.clientId && (
                      <div>
                        <label className="block text-xs font-medium text-green-700 mb-1">Client ID</label>
                        <code className="bg-white px-3 py-2 rounded border border-green-200 text-green-900 font-mono">
                          {passwordModal.clientId}
                        </code>
                      </div>
                    )}
                    {passwordModal.note && (
                      <div className="p-2 bg-blue-50 border border-blue-100 rounded">
                        <p className="text-blue-800 text-xs">{passwordModal.note}</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm">
                    <strong>Important:</strong> This password will not be shown again. Please provide it to the client securely.
                  </p>
                </div>
                
                <button
                  onClick={() => setPasswordModal(null)}
                  className="w-full px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold"
                >
                  I've Saved the Credentials
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminClientRequests;