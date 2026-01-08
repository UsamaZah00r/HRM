import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaUsers, FaPlus, FaEye, FaTrash, FaSearch, FaToggleOn, FaToggleOff,
  FaEnvelope, FaCalendar, FaUserTie, FaBuilding, FaCheck, FaTimes
} from 'react-icons/fa';
import { getClientUsers, mockData } from '../data/mockData';

const ClientTeam = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const [teamMembers, setTeamMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    password: '',
    role_id: 1
  });
  const [newClient, setNewClient] = useState({
    company_name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    business_type: '',
    employees_count: ''
  });

  useEffect(() => {
    const members = getClientUsers(user.id);
    setTeamMembers(members);
    setFilteredMembers(members);
  }, [user.id]);

  useEffect(() => {
    let filtered = teamMembers;

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(member => member.role_id === parseInt(roleFilter));
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(member =>
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredMembers(filtered);
  }, [teamMembers, roleFilter, searchTerm]);

  const handleCreateMember = (e) => {
    e.preventDefault();
    const member = {
      id: Date.now(),
      client_id: user.id,
      ...newMember,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    setTeamMembers(prev => [member, ...prev]);
    setShowCreateModal(false);
    setNewMember({
      name: '',
      email: '',
      password: '',
      role_id: 1
    });
    success('Team member added successfully!');
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    // In a real app, this would make an API call to create a new client
    const client = {
      id: Date.now(),
      ...newClient,
      password_hash: newClient.password,
      is_verified: false,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // Add to mock data (in real app, this would be handled by backend)
    mockData.clients.push(client);
    
    setShowCreateClientModal(false);
    setNewClient({
      company_name: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      business_type: '',
      employees_count: ''
    });
    success('New client company created successfully!');
  };

  const handleToggleStatus = (memberId) => {
    setTeamMembers(prev => prev.map(member => 
      member.id === memberId 
        ? { ...member, is_active: !member.is_active, updated_at: new Date().toISOString() }
        : member
    ));
  };

  const handleDeleteMember = (memberId) => {
    if (window.confirm('Are you sure you want to remove this team member?')) {
      setTeamMembers(prev => prev.filter(member => member.id !== memberId));
      success('Team member removed successfully!');
    }
  };

  const handleViewDetails = (member) => {
    setSelectedMember(member);
    setShowDetailsModal(true);
  };

  const getRoleName = (roleId) => {
    const role = mockData.client_roles.find(r => r.id === roleId);
    return role?.name || 'Unknown Role';
  };

  const getStatusColor = (isActive) => {
    return isActive ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100';
  };

  const roleCounts = {
    all: teamMembers.length,
    1: teamMembers.filter(m => m.role_id === 1).length, // HR Manager
    2: teamMembers.filter(m => m.role_id === 2).length  // HR Assistant
  };

  return (
    <DashboardLayout title="Team Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">HR Team Management</h2>
            <p className="text-slate-600">Manage your HR team members and create new client companies</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              <FaPlus />
              Add Team Member
            </button>
            <button
              onClick={() => setShowCreateClientModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all"
            >
              <FaBuilding />
              Create Client Company
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Roles ({roleCounts.all})</option>
              <option value="1">HR Manager ({roleCounts[1]})</option>
              <option value="2">HR Assistant ({roleCounts[2]})</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Team</p>
                <p className="text-2xl font-bold text-slate-900">{roleCounts.all}</p>
              </div>
              <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
                <FaUsers className="text-white text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">HR Managers</p>
                <p className="text-2xl font-bold text-blue-600">{roleCounts[1]}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaUserTie className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">HR Assistants</p>
                <p className="text-2xl font-bold text-green-600">{roleCounts[2]}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FaUsers className="text-green-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Members</p>
                <p className="text-2xl font-bold text-purple-600">{teamMembers.filter(m => m.is_active).length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <FaCheck className="text-purple-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Team Members List */}
        <div className="space-y-4">
          {filteredMembers.map((member) => (
            <div key={member.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {member.name[0]}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{member.name}</h3>
                        <p className="text-slate-600">{getRoleName(member.role_id)}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(member.is_active)}`}>
                        {member.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaEnvelope />
                        <span>{member.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaUserTie />
                        <span>{getRoleName(member.role_id)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaCalendar />
                        <span>Joined {new Date(member.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleViewDetails(member)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                      >
                        <FaEye />
                        View Details
                      </button>
                      
                      <button
                        onClick={() => handleToggleStatus(member.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          member.is_active 
                            ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {member.is_active ? <FaToggleOff /> : <FaToggleOn />}
                        {member.is_active ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        onClick={() => handleDeleteMember(member.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                      >
                        <FaTrash />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <FaUsers className="text-4xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No team members found</h3>
            <p className="text-slate-600 mb-4">
              {roleFilter === 'all' 
                ? 'You haven\'t added any team members yet.'
                : `No ${getRoleName(parseInt(roleFilter))} found.`
              }
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              Add Your First Team Member
            </button>
          </div>
        )}

        {/* Create Team Member Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Add Team Member</h2>
              
              <form onSubmit={handleCreateMember} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Full Name *</label>
                  <input
                    type="text"
                    value={newMember.name}
                    onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                  <input
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Password *</label>
                  <input
                    type="password"
                    value={newMember.password}
                    onChange={(e) => setNewMember(prev => ({ ...prev, password: e.target.value }))}
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Role *</label>
                  <select
                    value={newMember.role_id}
                    onChange={(e) => setNewMember(prev => ({ ...prev, role_id: parseInt(e.target.value) }))}
                    required
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                  >
                    {mockData.client_roles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold"
                  >
                    Add Member
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create Client Company Modal */}
        {showCreateClientModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Client Company</h2>
              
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
                      value={newClient.email}
                      onChange={(e) => setNewClient(prev => ({ ...prev, email: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      value={newClient.phone}
                      onChange={(e) => setNewClient(prev => ({ ...prev, phone: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Business Type *</label>
                    <select
                      value={newClient.business_type}
                      onChange={(e) => setNewClient(prev => ({ ...prev, business_type: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Select Business Type</option>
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
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Company Address</label>
                  <textarea
                    value={newClient.address}
                    onChange={(e) => setNewClient(prev => ({ ...prev, address: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Size *</label>
                    <select
                      value={newClient.employees_count}
                      onChange={(e) => setNewClient(prev => ({ ...prev, employees_count: e.target.value }))}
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
                    <label className="block text-sm font-medium text-slate-700 mb-2">Initial Password *</label>
                    <input
                      type="password"
                      value={newClient.password}
                      onChange={(e) => setNewClient(prev => ({ ...prev, password: e.target.value }))}
                      required
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                      placeholder="Password for client login"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-semibold"
                  >
                    Create Client Company
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateClientModal(false)}
                    className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Member Details Modal */}
        {showDetailsModal && selectedMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Team Member Details</h2>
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
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                    <p className="text-slate-900 font-semibold">{selectedMember.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <p className="text-slate-900">{selectedMember.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                    <p className="text-slate-900">{getRoleName(selectedMember.role_id)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedMember.is_active)}`}>
                      {selectedMember.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Joined Date</label>
                    <p className="text-slate-900">{new Date(selectedMember.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Last Updated</label>
                    <p className="text-slate-900">{new Date(selectedMember.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Role Permissions */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Role Permissions</label>
                  <div className="p-4 bg-slate-50 rounded-lg">
                    {(() => {
                      const role = mockData.client_roles.find(r => r.id === selectedMember.role_id);
                      return role?.permissions?.map((permission, index) => (
                        <span key={index} className="inline-block bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full mr-2 mb-2">
                          {permission.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      )) || <p className="text-slate-500">No permissions defined</p>;
                    })()}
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

export default ClientTeam;