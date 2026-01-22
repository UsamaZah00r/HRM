import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import { 
  FaBuilding, FaUsers, FaEye, FaToggleOn, FaToggleOff, FaPhone, FaEnvelope,
  FaCalendar, FaSearch, FaEdit, FaCheck, FaTimes, FaTrash, FaDownload,
  FaSpinner
} from 'react-icons/fa';

const AdminClients = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1
  });

  // Stats for dashboard
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    verified: 0,
    unverified: 0
  });

  useEffect(() => {
    fetchClients();
  }, [statusFilter, searchTerm, pagination.page]);

  const fetchClients = async () => {
    try {
      console.log('📡 Fetching clients...');
      console.log('🔧 Filters:', { statusFilter, searchTerm, page: pagination.page });
      
      setLoading(true);
      setError('');
      
      // Build query parameters matching backend expectations
      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      // Add status filter if not 'all'
      if (statusFilter !== 'all') {
        params.status = statusFilter; // 'active', 'inactive'
      }

      // Add verification filter
      if (statusFilter === 'verified') {
        params.verified = 'true';
      } else if (statusFilter === 'unverified') {
        params.verified = 'false';
      }

      // Add search term if exists
      if (searchTerm) {
        params.search = searchTerm;
      }

      console.log('📤 Sending params:', params);
      
      const result = await adminAPI.getClients(params);
      
      console.log('📥 API Response:', result);
      
      if (result.success) {
        console.log('✅ Data received:', result.data);
        setClients(result.data);
        setFilteredClients(result.data);
        
        // Use backend pagination if available
        if (result.pagination) {
          setPagination(result.pagination);
        }
        
        // Calculate stats from the data
        const total = result.data.length;
        const active = result.data.filter(c => c.is_active).length;
        const inactive = result.data.filter(c => !c.is_active).length;
        const verified = result.data.filter(c => c.is_verified).length;
        const unverified = result.data.filter(c => !c.is_verified).length;
        
        setStats({ total, active, inactive, verified, unverified });
      } else {
        console.error('❌ API Error:', result.message);
        setError(result.message || 'Failed to fetch clients');
        // Set empty arrays on error
        setClients([]);
        setFilteredClients([]);
      }
    } catch (err) {
      console.error('❌ Fetch error:', err);
      setError(err.message || 'Failed to fetch clients. Please check your connection.');
      setClients([]);
      setFilteredClients([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (clientId, field) => {
    try {
      console.log(`🔄 Toggling ${field} for client ${clientId}`);
      
      setUpdating(true);
      setError('');
      setSuccess('');
      
      const client = clients.find(c => c.id === clientId);
      if (!client) {
        setError('Client not found');
        return;
      }
      
      const updatedData = { [field]: !client[field] };
      
      console.log('📤 Sending update:', updatedData);
      
      const result = await adminAPI.updateClientStatus(clientId, updatedData);
      
      console.log('📥 Update response:', result);
      
      if (result.success) {
        // Update local state
        setClients(prev => prev.map(client => 
          client.id === clientId 
            ? { ...client, ...updatedData }
            : client
        ));
        
        setFilteredClients(prev => prev.map(client => 
          client.id === clientId 
            ? { ...client, ...updatedData }
            : client
        ));
        
        const statusText = field === 'is_active' ? 'status' : 'verification';
        const newValue = updatedData[field] ? 'activated' : 'deactivated';
        setSuccess(`Client ${statusText} ${newValue} successfully`);
        
        // Refresh stats
        fetchClients();
      } else {
        setError(result.message || 'Failed to update status');
      }
    } catch (err) {
      console.error('❌ Update error:', err);
      setError(err.message || 'Failed to update client');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteClient = async (clientId) => {
    if (!window.confirm('Are you sure you want to deactivate this client? This will deactivate all their users.')) {
      return;
    }

    try {
      console.log(`🗑️ Deleting client ${clientId}`);
      
      setDeleting(true);
      setError('');
      setSuccess('');
      
      const result = await adminAPI.deleteClient(clientId);
      
      console.log('📥 Delete response:', result);
      
      if (result.success) {
        // Update local state - mark as inactive
        setClients(prev => prev.map(client => 
          client.id === clientId 
            ? { ...client, is_active: false }
            : client
        ));
        
        setFilteredClients(prev => prev.map(client => 
          client.id === clientId 
            ? { ...client, is_active: false }
            : client
        ));
        
        setSuccess('Client deactivated successfully');
        
        // Refresh data
        fetchClients();
      } else {
        setError(result.message || 'Failed to delete client');
      }
    } catch (err) {
      console.error('❌ Delete error:', err);
      setError(err.message || 'Failed to delete client');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusColor = (isActive, isVerified) => {
    if (isActive && isVerified) return 'text-green-600 bg-green-100';
    if (isActive && !isVerified) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getStatusText = (isActive, isVerified) => {
    if (isActive && isVerified) return 'Active & Verified';
    if (isActive && !isVerified) return 'Active (Unverified)';
    return 'Inactive';
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value === '') {
      setFilteredClients(clients);
    } else {
      const filtered = clients.filter(client => {
        const companyName = client.company_name || client.companyName || '';
        const companyEmail = client.company_email || client.companyEmail || '';
        const industryType = client.industry_type || client.industryType || '';
        
        return (
          companyName.toLowerCase().includes(value.toLowerCase()) ||
          companyEmail.toLowerCase().includes(value.toLowerCase()) ||
          industryType.toLowerCase().includes(value.toLowerCase())
        );
      });
      setFilteredClients(filtered);
    }
  };

  const handleExport = async () => {
    try {
      // Create CSV content
      const headers = ['Company Name', 'Email', 'Phone', 'Industry', 'Status', 'Verified', 'Jobs', 'Created At'];
      const rows = filteredClients.map(client => {
        const companyName = client.company_name || client.companyName || '';
        const companyEmail = client.company_email || client.companyEmail || '';
        const companyPhone = client.company_phone || client.companyPhone || '';
        const industryType = client.industry_type || client.industryType || '';
        
        return [
          companyName,
          companyEmail,
          companyPhone,
          industryType,
          client.is_active ? 'Active' : 'Inactive',
          client.is_verified ? 'Yes' : 'No',
          client.total_jobs || client.active_jobs || 0,
          new Date(client.created_at).toLocaleDateString()
        ];
      });
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clients_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      setSuccess('Clients exported successfully');
    } catch (err) {
      console.error('❌ Export error:', err);
      setError('Failed to export clients: ' + err.message);
    }
  };

  // Map backend field names to frontend expectations
  const mapClientData = (client) => {
    return {
      ...client,
      // Use whichever field name exists
      company_name: client.company_name || client.companyName,
      company_email: client.company_email || client.companyEmail,
      company_phone: client.company_phone || client.companyPhone,
      industry_type: client.industry_type || client.industryType,
      // Ensure boolean fields are properly typed
      is_active: Boolean(client.is_active),
      is_verified: Boolean(client.is_verified)
    };
  };

  const mappedClients = clients.map(mapClientData);
  const mappedFilteredClients = filteredClients.map(mapClientData);

  return (
    <DashboardLayout title="Clients Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Client Companies</h2>
            <p className="text-slate-600">Manage registered companies and their status</p>
          </div>
          <button
            onClick={handleExport}
            disabled={mappedFilteredClients.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaDownload />
            Export Data
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
            <span className="block sm:inline">{error}</span>
            <button onClick={() => setError('')} className="absolute top-0 bottom-0 right-0 px-4 py-3">
              <FaTimes />
            </button>
          </div>
        )}
        
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
            <span className="block sm:inline">{success}</span>
            <button onClick={() => setSuccess('')} className="absolute top-0 bottom-0 right-0 px-4 py-3">
              <FaTimes />
            </button>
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
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Clients ({stats.total})</option>
              <option value="active">Active ({stats.active})</option>
              <option value="inactive">Inactive ({stats.inactive})</option>
              <option value="verified">Verified ({stats.verified})</option>
              <option value="unverified">Unverified ({stats.unverified})</option>
            </select>
          </div>
        </div>

        {/* Status Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Clients</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <FaBuilding className="text-white text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Clients</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FaCheck className="text-green-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Verified</p>
                <p className="text-2xl font-bold text-blue-600">{stats.verified}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaCheck className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Inactive</p>
                <p className="text-2xl font-bold text-red-600">{stats.inactive}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <FaTimes className="text-red-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Unverified</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.unverified}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <FaTimes className="text-yellow-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Clients List */}
        <div className="space-y-4">
          {/* Loading State */}
          {loading ? (
            <div className="text-center py-12">
              <FaSpinner className="animate-spin text-4xl text-indigo-600 mx-auto mb-4" />
              <p className="text-slate-600">Loading clients...</p>
            </div>
          ) : mappedFilteredClients.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-slate-200">
              <FaBuilding className="text-4xl text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No clients found</h3>
              <p className="text-slate-600">
                {searchTerm ? 'No clients match your search criteria.' : 'No clients available at the moment.'}
              </p>
            </div>
          ) : (
            mappedFilteredClients.map((client) => (
              <div key={client.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold text-xl flex-shrink-0">
                      {(client.company_name || client.companyName || 'C')[0].toUpperCase()}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-900">{client.company_name || client.companyName || 'Unnamed Company'}</h3>
                          <p className="text-slate-600">{client.industry_type || client.industryType || 'Not specified'}</p>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(client.is_active, client.is_verified)}`}>
                          {getStatusText(client.is_active, client.is_verified)}
                        </span>
                      </div>

                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaEnvelope />
                          <span>{client.company_email || client.companyEmail || 'No email'}</span>
                        </div>
                        {(client.company_phone || client.companyPhone) && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaPhone />
                            <span>{client.company_phone || client.companyPhone}</span>
                          </div>
                        )}
                        {(client.total_jobs || client.active_jobs) && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <FaBuilding />
                            <span>{client.total_jobs || client.active_jobs} job(s)</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaCalendar />
                          <span>Joined {new Date(client.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => handleToggleStatus(client.id, 'is_active')}
                          disabled={updating}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
                            client.is_active 
                              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {updating ? <FaSpinner className="animate-spin" /> : client.is_active ? <FaToggleOff /> : <FaToggleOn />}
                          {client.is_active ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          onClick={() => handleToggleStatus(client.id, 'is_verified')}
                          disabled={updating}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
                            client.is_verified 
                              ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
                              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          }`}
                        >
                          <FaCheck />
                          {client.is_verified ? 'Unverify' : 'Verify'}
                        </button>

                        <button
                          onClick={() => handleDeleteClient(client.id)}
                          disabled={deleting}
                          className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {deleting ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                          Deactivate
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              disabled={pagination.page === 1}
              className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="text-slate-600">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.min(pagination.pages, prev.page + 1) }))}
              disabled={pagination.page === pagination.pages}
              className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminClients;