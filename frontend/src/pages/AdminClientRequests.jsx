import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  FaCheck, FaTimes, FaEye, FaClock, FaBuilding, FaPhone, FaEnvelope,
  FaUsers, FaPlus, FaSearch
} from 'react-icons/fa';
import { getClientRequests } from '../data/mockData';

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
  const [newClient, setNewClient] = useState({
    company_name: '',
    company_email: '',
    company_phone: '',
    company_website: '',
    industry_type: '',
    company_size: '',
    password: ''
  });

  useEffect(() => {
    const allRequests = getClientRequests();
    setRequests(allRequests);
    setFilteredRequests(allRequests);
  }, []);

  useEffect(() => {
    let filtered = requests;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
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

  const handleApproveRequest = (requestId) => {
    // In a real app, this would make an API call
    setRequests(prev => prev.map(request => 
      request.id === requestId 
        ? { ...request, status: 'approved', reviewed_at: new Date().toISOString(), reviewed_by: user.id }
        : request
    ));
    success('Client request approved successfully!');
  };

  const handleRejectRequest = (requestId) => {
    // In a real app, this would make an API call
    setRequests(prev => prev.map(request => 
      request.id === requestId 
        ? { ...request, status: 'rejected', reviewed_at: new Date().toISOString(), reviewed_by: user.id }
        : request
    ));
    error('Client request rejected.');
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    // In a real app, this would make an API call
    const newRequest = {
      id: Date.now(),
      ...newClient,
      status: 'approved',
      requested_at: new Date().toISOString(),
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
      notes: 'Created directly by admin'
    };
    
    setRequests(prev => [newRequest, ...prev]);
    setShowCreateModal(false);
    setNewClient({
      company_name: '',
      company_email: '',
      company_phone: '',
      company_website: '',
      industry_type: '',
      company_size: '',
      password: ''
    });
    success('Client created successfully!');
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
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length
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
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all"
          >
            <FaPlus />
            Create Client Directly
          </button>
        </div>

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
        <div className="space-y-4">
          {filteredRequests.map((request) => {
            const StatusIcon = getStatusIcon(request.status);
            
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
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                          <StatusIcon className="text-xs" />
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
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
                          <span>{request.employees_count} employees</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FaClock />
                          <span>Requested {new Date(request.requested_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {request.notes && (
                        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                          <p className="text-sm text-slate-700">{request.notes}</p>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowDetailsModal(true);
                          }}
                          className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                        >
                          <FaEye />
                          View Details
                        </button>
                        
                        {request.status === 'pending' && (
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

        {/* No Results */}
        {filteredRequests.length === 0 && (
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

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 gradient-primary text-white rounded-lg hover:shadow-lg transition-all font-semibold"
                  >
                    Create Client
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
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedRequest.status)}`}>
                      {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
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
                    <p className="text-slate-900">{selectedRequest.employees_count}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Requested Date</label>
                    <p className="text-slate-900">{new Date(selectedRequest.requested_at).toLocaleDateString()}</p>
                  </div>
                  {selectedRequest.reviewed_at && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Reviewed Date</label>
                      <p className="text-slate-900">{new Date(selectedRequest.reviewed_at).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>

                {selectedRequest.notes && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Notes</label>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-slate-700">{selectedRequest.notes}</p>
                    </div>
                  </div>
                )}

                {selectedRequest.status === 'pending' && (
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
      </div>
    </DashboardLayout>
  );
};

export default AdminClientRequests;