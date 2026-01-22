import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaUserPlus, FaUser, FaEnvelope, FaLock, FaCheck, FaTimes,
  FaEdit, FaTrash, FaKey, FaSearch, FaFilter, FaUserShield,
  FaCalendar, FaUserCheck, FaUserSlash, FaPhone, FaIdCard, FaBriefcase
} from 'react-icons/fa';
import { adminManagementAPI } from '../services/api';

const AdminManagement = () => {
  const { user, logout } = useAuth();
  const { success, error } = useNotification();
  const [admins, setAdmins] = useState([]);
  const [filteredAdmins, setFilteredAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [adminRoles, setAdminRoles] = useState([]);
  const [authError, setAuthError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [newAdmin, setNewAdmin] = useState({
    email: '',
    password: '',
    firstName: '',
    midName: '',
    lastName: '',
    username: '',
    phone: '',
    roleId: 1,
    designation: '',
    isActive: true
  });

  // Helper function to generate random password
  const generatePassword = () => {
    const length = 10;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  };

  // Fetch admins on component mount
  useEffect(() => {
    if (!user) {
      setAuthError(true);
      error('Please login to access admin management');
      return;
    }
    
    fetchAdmins();
    fetchAdminRoles();
  }, [user, retryCount]);

  // Filter admins when search or status changes
  useEffect(() => {
    let filtered = admins;

    if (statusFilter !== 'all') {
      const isActive = statusFilter === 'active';
      filtered = filtered.filter(admin => admin.is_active === isActive);
    }

    if (searchTerm) {
      filtered = filtered.filter(admin =>
        admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.designation?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredAdmins(filtered);
  }, [admins, statusFilter, searchTerm]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setAuthError(false);
      
      // Add debugging
      console.log('🔍 Starting fetchAdmins...');
      const token = localStorage.getItem('hrm_token');
      console.log('Token exists:', !!token);
      console.log('Token length:', token?.length);
      
      if (!token) {
        setAuthError(true);
        error('Authentication token not found. Please login again.');
        setLoading(false);
        return;
      }
      
      // Test the token first with a simple endpoint
      try {
        console.log('🧪 Testing token with /auth/me...');
        const testResponse = await fetch('http://localhost:5000/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        console.log('Token test status:', testResponse.status);
        
        if (testResponse.status === 401) {
          throw new Error('Token is invalid or expired');
        }
      } catch (testErr) {
        console.error('Token test failed:', testErr);
        setAuthError(true);
        error('Your session has expired. Please login again.');
        setLoading(false);
        return;
      }
      
      console.log('📡 Fetching admin data...');
      const result = await adminManagementAPI.getAdmins();
      console.log('Admin data received:', result);
      
      if (result && Array.isArray(result)) {
        setAdmins(result);
        setFilteredAdmins(result);
      } else if (result && result.data) {
        setAdmins(result.data);
        setFilteredAdmins(result.data);
      } else if (result && result.success !== undefined) {
        if (result.success) {
          setAdmins(result.data || []);
          setFilteredAdmins(result.data || []);
        } else {
          error(result.message || 'Failed to fetch admins');
        }
      } else {
        setAdmins([]);
        setFilteredAdmins([]);
      }
    } catch (err) {
      console.error('❌ Fetch admins error:', err);
      
      // Handle specific error types
      if (err.message.includes('401') || 
          err.message.includes('Authentication') ||
          err.message.includes('Unauthorized')) {
        setAuthError(true);
        error('Your session has expired. Please login again.');
      } else if (err.message.includes('403') || 
                 err.message.includes('Access forbidden') ||
                 err.message.includes('permission')) {
        setAuthError(true);
        error('You do not have permission to access admin management.');
      } else if (err.message.includes('500') || 
                 err.message.includes('Server error')) {
        error('Server error. Please try again later.');
      } else {
        error('Failed to fetch admins: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminRoles = async () => {
    try {
      const token = localStorage.getItem('hrm_token');
      if (!token) {
        console.warn('No token found, skipping admin roles fetch');
        return;
      }
      
      const result = await adminManagementAPI.getAdminRoles();
      console.log('Admin roles:', result);
      
      if (result && Array.isArray(result)) {
        setAdminRoles(result);
      } else if (result && result.data) {
        setAdminRoles(result.data);
      } else if (result && result.success) {
        setAdminRoles(result.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch admin roles:', err);
      // Don't show error for roles fetch
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('hrm_token');
      if (!token) {
        error('Authentication token not found. Please login again.');
        setAuthError(true);
        return;
      }
      
      console.log('Creating admin with data:', newAdmin);
      const result = await adminManagementAPI.createAdmin(newAdmin);
      console.log('Create admin result:', result);
      
      if (result && (result.success || result.id)) {
        // Determine the new admin data
        const newAdminData = result.data || result;
        
        // Add new admin to list
        setAdmins(prev => [newAdminData, ...prev]);
        setShowCreateModal(false);
        
        // Show password modal
        setShowPasswordModal({
          email: newAdmin.email,
          password: newAdmin.password,
          note: 'New admin created successfully'
        });
        
        success('Admin created successfully!');
        
        // Reset form
        setNewAdmin({
          email: '',
          password: '',
          firstName: '',
          midName: '',
          lastName: '',
          username: '',
          phone: '',
          roleId: 1,
          designation: '',
          isActive: true
        });
      } else {
        error(result?.message || 'Failed to create admin');
      }
    } catch (err) {
      console.error('Create admin error:', err);
      
      if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        error('Your session has expired. Please login again.');
        setAuthError(true);
      } else if (err.message.includes('409')) {
        error('An admin with this email already exists.');
      } else {
        error('Failed to create admin: ' + err.message);
      }
    }
  };

  const handleToggleStatus = async (adminId, currentStatus) => {
    const newStatus = !currentStatus;
    const confirmMessage = newStatus 
      ? 'Are you sure you want to activate this admin?' 
      : 'Are you sure you want to deactivate this admin?';
    
    if (!window.confirm(confirmMessage)) return;
    
    try {
      const token = localStorage.getItem('hrm_token');
      if (!token) {
        error('Authentication token not found. Please login again.');
        setAuthError(true);
        return;
      }
      
      const result = await adminManagementAPI.updateAdminStatus(adminId, newStatus);
      
      if (result && (result.success || result.message)) {
        // Update admin in list
        setAdmins(prev => prev.map(admin => 
          admin.id === adminId 
            ? { ...admin, is_active: newStatus, status: newStatus ? 'active' : 'inactive' }
            : admin
        ));
        
        success(`Admin ${newStatus ? 'activated' : 'deactivated'} successfully!`);
      } else {
        error(result?.message || 'Failed to update admin status');
      }
    } catch (err) {
      console.error('Toggle status error:', err);
      
      if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        error('Your session has expired. Please login again.');
        setAuthError(true);
      } else {
        error('Failed to update admin status: ' + err.message);
      }
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (!window.confirm('Are you sure you want to deactivate this admin? This action cannot be undone.')) return;
    
    try {
      const token = localStorage.getItem('hrm_token');
      if (!token) {
        error('Authentication token not found. Please login again.');
        setAuthError(true);
        return;
      }
      
      const result = await adminManagementAPI.deleteAdmin(adminId);
      
      if (result && (result.success || result.message)) {
        // Remove admin from list
        setAdmins(prev => prev.filter(admin => admin.id !== adminId));
        success('Admin deactivated successfully!');
      } else {
        error(result?.message || 'Failed to delete admin');
      }
    } catch (err) {
      console.error('Delete admin error:', err);
      
      if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        error('Your session has expired. Please login again.');
        setAuthError(true);
      } else {
        error('Failed to delete admin: ' + err.message);
      }
    }
  };

  const handleResetPassword = async (adminId) => {
    const newPassword = generatePassword();
    
    try {
      const token = localStorage.getItem('hrm_token');
      if (!token) {
        error('Authentication token not found. Please login again.');
        setAuthError(true);
        return;
      }
      
      const result = await adminManagementAPI.resetAdminPassword(adminId, newPassword);
      
      if (result && (result.success || result.message)) {
        // Show password modal
        const admin = admins.find(a => a.id === adminId);
        setShowPasswordModal({
          email: admin.email,
          password: newPassword,
          note: 'Admin password reset successfully'
        });
        
        success('Password reset successfully!');
      } else {
        error(result?.message || 'Failed to reset password');
      }
    } catch (err) {
      console.error('Reset password error:', err);
      
      if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        error('Your session has expired. Please login again.');
        setAuthError(true);
      } else {
        error('Failed to reset password: ' + err.message);
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      success('Copied to clipboard!');
    }).catch(err => {
      error('Failed to copy: ' + err.message);
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid date';
    }
  };

  const getStatusColor = (isActive) => {
    return isActive 
      ? 'text-green-600 bg-green-100' 
      : 'text-red-600 bg-red-100';
  };

  const getStatusIcon = (isActive) => {
    return isActive ? FaUserCheck : FaUserSlash;
  };

  const statusCounts = {
    all: admins.length,
    active: admins.filter(a => a.is_active).length,
    inactive: admins.filter(a => !a.is_active).length
  };

  const generateUsernameFromEmail = (email) => {
    if (!email) return '';
    return email.split('@')[0];
  };

  const handleRetryLogin = () => {
    window.location.href = '/login';
  };

  const handleRetryFetch = () => {
    setRetryCount(prev => prev + 1);
  };

  // Show login prompt if auth error
  if (authError) {
    return (
      <DashboardLayout title="Admin Management">
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center p-8 max-w-md bg-white rounded-xl shadow-lg">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaUserSlash className="text-red-600 text-3xl" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Authentication Required</h2>
            <p className="text-slate-600 mb-6">
              Your session has expired or you don't have permission to access this page.
              Please login again to continue.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleRetryLogin}
                className="px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold"
              >
                Go to Login
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Render loading state
  if (loading && admins.length === 0) {
    return (
      <DashboardLayout title="Admin Management">
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading admin data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Admin Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Admin Management</h2>
            <p className="text-slate-600">Manage administrator accounts and permissions</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleRetryFetch}
              className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-2"
            >
              <FaSearch /> Refresh
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              <FaUserPlus />
              Add New Admin
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm">Total Admins</p>
                <p className="text-3xl font-bold text-slate-900">{statusCounts.all}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <FaUserShield className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm">Active Admins</p>
                <p className="text-3xl font-bold text-green-600">{statusCounts.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FaUserCheck className="text-green-600 text-xl" />
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm">Inactive Admins</p>
                <p className="text-3xl font-bold text-red-600">{statusCounts.inactive}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <FaUserSlash className="text-red-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search admins by name, email, or designation..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-lg">
                <FaFilter className="text-slate-600" />
                <select
                  className="bg-transparent focus:outline-none text-slate-700"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Admins Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 text-left text-slate-600 font-medium">Admin</th>
                  <th className="py-3 px-4 text-left text-slate-600 font-medium">Contact</th>
                  <th className="py-3 px-4 text-left text-slate-600 font-medium">Role</th>
                  <th className="py-3 px-4 text-left text-slate-600 font-medium">Status</th>
                  <th className="py-3 px-4 text-left text-slate-600 font-medium">Last Login</th>
                  <th className="py-3 px-4 text-left text-slate-600 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500">
                      <FaUser className="text-4xl mx-auto mb-2 text-slate-300" />
                      <p>No admins found</p>
                      {searchTerm && (
                        <p className="text-sm mt-2">Try a different search term</p>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin) => {
                    const StatusIcon = getStatusIcon(admin.is_active);
                    return (
                      <tr key={admin.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <FaUser className="text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">
                                {admin.first_name} {admin.last_name}
                              </p>
                              <p className="text-sm text-slate-500">@{admin.username || admin.email.split('@')[0]}</p>
                              {admin.designation && (
                                <p className="text-xs text-slate-400 mt-1">{admin.designation}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <FaEnvelope className="text-slate-400 text-sm" />
                              <span className="text-sm text-slate-700">{admin.email}</span>
                            </div>
                            {admin.phone && (
                              <div className="flex items-center gap-2">
                                <FaPhone className="text-slate-400 text-sm" />
                                <span className="text-sm text-slate-700">{admin.phone}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                            {admin.role || 'Admin'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${getStatusColor(admin.is_active)}`}>
                            <StatusIcon className="text-xs" />
                            <span className="text-sm font-medium">
                              {admin.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-600">
                          {formatDate(admin.last_login_at)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleStatus(admin.id, admin.is_active)}
                              className={`p-2 rounded-lg ${admin.is_active ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                              title={admin.is_active ? 'Deactivate' : 'Activate'}
                            >
                              {admin.is_active ? <FaTimes /> : <FaCheck />}
                            </button>
                            <button
                              onClick={() => handleResetPassword(admin.id)}
                              className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                              title="Reset Password"
                            >
                              <FaKey />
                            </button>
                            <button
                              onClick={() => handleDeleteAdmin(admin.id)}
                              className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                              title="Deactivate Admin"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Admin Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Add New Admin</h3>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <FaTimes />
                  </button>
                </div>
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAdmin.email}
                      onChange={(e) => {
                        setNewAdmin({
                          ...newAdmin,
                          email: e.target.value,
                          username: generateUsernameFromEmail(e.target.value)
                        });
                      }}
                      placeholder="admin@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Password *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newAdmin.password}
                        onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                        placeholder="Enter password"
                      />
                      <button
                        type="button"
                        onClick={() => setNewAdmin({...newAdmin, password: generatePassword()})}
                        className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newAdmin.firstName}
                        onChange={(e) => setNewAdmin({...newAdmin, firstName: e.target.value})}
                        placeholder="John"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newAdmin.lastName}
                        onChange={(e) => setNewAdmin({...newAdmin, lastName: e.target.value})}
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAdmin.username}
                      onChange={(e) => setNewAdmin({...newAdmin, username: e.target.value})}
                      placeholder="johndoe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAdmin.phone}
                      onChange={(e) => setNewAdmin({...newAdmin, phone: e.target.value})}
                      placeholder="+1234567890"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAdmin.designation}
                      onChange={(e) => setNewAdmin({...newAdmin, designation: e.target.value})}
                      placeholder="System Administrator"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Role
                    </label>
                    <select
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newAdmin.roleId}
                      onChange={(e) => setNewAdmin({...newAdmin, roleId: parseInt(e.target.value)})}
                    >
                      <option value={1}>Administrator</option>
                      <option value={2}>Moderator</option>
                      <option value={3}>Viewer</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      checked={newAdmin.isActive}
                      onChange={(e) => setNewAdmin({...newAdmin, isActive: e.target.checked})}
                    />
                    <label htmlFor="isActive" className="text-sm text-slate-700">
                      Active Account
                    </label>
                  </div>
                  <div className="flex justify-end gap-3 pt-6">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Create Admin
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Password Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Account Credentials</h3>
                  <button
                    onClick={() => setShowPasswordModal(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <FaTimes />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-slate-600">{showPasswordModal.note}</p>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Email
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded text-slate-700"
                        value={showPasswordModal.email}
                      />
                      <button
                        type="button"
                        onClick={() => copyToClipboard(showPasswordModal.email)}
                        className="px-3 py-2 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <label className="block text-sm font-medium text-yellow-800 mb-1">
                      Password (Important!)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        className="flex-1 px-3 py-2 bg-white border border-yellow-300 rounded text-yellow-800 font-mono"
                        value={showPasswordModal.password}
                      />
                      <button
                        type="button"
                        onClick={() => copyToClipboard(showPasswordModal.password)}
                        className="px-3 py-2 bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200"
                      >
                        Copy
                      </button>
                    </div>
                    <p className="text-sm text-yellow-600 mt-2">
                      ⚠️ Save this password securely. It won't be shown again.
                    </p>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={() => setShowPasswordModal(null)}
                      className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      I've Saved the Password
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminManagement;