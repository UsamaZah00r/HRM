import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import EditModal from '../components/forms/EditModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import BulkOperationsBar from '../components/ui/BulkOperationsBar';
import ExportModal from '../components/ui/ExportModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useCRUD } from '../hooks/useCRUD';
import { useBulkSelection } from '../hooks/useBulkSelection';
import { 
  FaBuilding, FaUsers, FaEye, FaToggleOn, FaToggleOff, FaPhone, FaEnvelope,
  FaIndustry, FaCalendar, FaSearch, FaFilter, FaPlus, FaEdit, FaCheck, FaTimes, FaTrash, FaDownload
} from 'react-icons/fa';
import { getClients, getClientUsers, mockData } from '../data/mockData';
import { clientFormFields } from '../config/formFields';
import { clientValidationSchema } from '../utils/validation';

const AdminClients = () => {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const { update, remove, bulkUpdate, bulkDelete, isLoading } = useCRUD('client', user);
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClient, setSelectedClient] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [clientUsers, setClientUsers] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  
  // Bulk selection
  const {
    selectedItems,
    toggleItem,
    toggleAll,
    clearSelection,
    isSelected,
    isAllSelected,
    isIndeterminate
  } = useBulkSelection(filteredClients);

  useEffect(() => {
    const allClients = getClients();
    setClients(allClients);
    setFilteredClients(allClients);
  }, []);

  useEffect(() => {
    let filtered = clients;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(client => {
        if (statusFilter === 'active') return client.is_active;
        if (statusFilter === 'inactive') return !client.is_active;
        if (statusFilter === 'verified') return client.is_verified;
        if (statusFilter === 'unverified') return !client.is_verified;
        return true;
      });
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(client =>
        client.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.business_type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredClients(filtered);
  }, [clients, statusFilter, searchTerm]);

  const handleToggleStatus = async (clientId, field) => {
    try {
      const client = clients.find(c => c.id === clientId);
      const updatedData = { [field]: !client[field] };
      
      await update(clientId, updatedData);
      
      setClients(prev => prev.map(client => 
        client.id === clientId 
          ? { ...client, ...updatedData, updated_at: new Date().toISOString() }
          : client
      ));

      const statusText = field === 'is_active' ? 'status' : 'verification';
      const newValue = updatedData[field] ? 'activated' : 'deactivated';
      success(`Client ${statusText} ${newValue} successfully`);
    } catch (err) {
      error(`Failed to update client: ${err.message}`);
    }
  };

  const handleEditClient = (client) => {
    setSelectedClient(client);
    setShowEditModal(true);
  };

  const handleSaveClient = async (formData) => {
    try {
      await update(selectedClient.id, formData);
      
      setClients(prev => prev.map(client => 
        client.id === selectedClient.id 
          ? { ...client, ...formData, updated_at: new Date().toISOString() }
          : client
      ));

      success('Client information updated successfully');
      setShowEditModal(false);
      setSelectedClient(null);
    } catch (err) {
      error(`Failed to update client: ${err.message}`);
      throw err;
    }
  };

  const handleDeleteClient = async (clientId) => {
    const client = clients.find(c => c.id === clientId);
    setClientToDelete(client);
    setShowDeleteModal(true);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete) return;

    try {
      await remove(clientToDelete.id);
      
      setClients(prev => prev.filter(client => client.id !== clientToDelete.id));
      success(`${clientToDelete.company_name} has been deleted successfully`);
    } catch (err) {
      error(`Failed to delete client: ${err.message}`);
      throw err;
    }
  };

  const getDeleteAssociatedData = (client) => {
    const activeJobs = mockData.jobs.filter(job => 
      job.client_id === client.id && job.status === 'active'
    );
    const totalJobs = mockData.jobs.filter(job => job.client_id === client.id);
    const applications = mockData.job_applications.filter(app => {
      const job = mockData.jobs.find(j => j.id === app.job_id);
      return job && job.client_id === client.id;
    });

    return {
      activeJobs: activeJobs.length,
      totalJobs: totalJobs.length,
      applications: applications.length
    };
  };

  // Bulk operations handlers
  const handleBulkStatusChange = async (clientIds, newStatus) => {
    try {
      const statusData = {};
      if (newStatus === 'active') {
        statusData.is_active = true;
      } else if (newStatus === 'inactive') {
        statusData.is_active = false;
      }

      const result = await bulkUpdate(clientIds, statusData);
      
      setClients(prev => prev.map(client => 
        clientIds.includes(client.id) 
          ? { ...client, ...statusData, updated_at: new Date().toISOString() }
          : client
      ));

      success(`${result.summary} - Status updated to ${newStatus}`);
      clearSelection();
    } catch (err) {
      error(`Bulk status update failed: ${err.message}`);
    }
  };

  const handleBulkDelete = async (clientIds) => {
    try {
      const result = await bulkDelete(clientIds);
      
      setClients(prev => prev.filter(client => !clientIds.includes(client.id)));
      
      if (result.failed.length > 0) {
        error(`${result.failed.length} clients could not be deleted due to active jobs`);
      }
      
      if (result.successful.length > 0) {
        success(`${result.successful.length} clients deleted successfully`);
      }
      
      clearSelection();
    } catch (err) {
      error(`Bulk delete failed: ${err.message}`);
    }
  };

  const handleViewDetails = (client) => {
    setSelectedClient(client);
    const users = getClientUsers(client.id);
    setClientUsers(users);
    setShowDetailsModal(true);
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

  const statusCounts = {
    all: clients.length,
    active: clients.filter(c => c.is_active).length,
    inactive: clients.filter(c => !c.is_active).length,
    verified: clients.filter(c => c.is_verified).length,
    unverified: clients.filter(c => !c.is_verified).length
  };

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
            onClick={() => setShowExportModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FaDownload />
            Export Data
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
              <option value="all">All Clients ({statusCounts.all})</option>
              <option value="active">Active ({statusCounts.active})</option>
              <option value="inactive">Inactive ({statusCounts.inactive})</option>
              <option value="verified">Verified ({statusCounts.verified})</option>
              <option value="unverified">Unverified ({statusCounts.unverified})</option>
            </select>
          </div>
        </div>

        {/* Status Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Clients</p>
                <p className="text-2xl font-bold text-slate-900">{statusCounts.all}</p>
              </div>
              <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
                <FaBuilding className="text-white text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Clients</p>
                <p className="text-2xl font-bold text-green-600">{statusCounts.active}</p>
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
                <p className="text-2xl font-bold text-blue-600">{statusCounts.verified}</p>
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
                <p className="text-2xl font-bold text-red-600">{statusCounts.inactive}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <FaTimes className="text-red-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Clients List */}
        <div className="space-y-4">
          {/* Bulk Selection Header */}
          {filteredClients.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isIndeterminate;
                  }}
                  onChange={toggleAll}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-slate-700">
                  {selectedItems.length > 0 
                    ? `${selectedItems.length} of ${filteredClients.length} selected`
                    : `Select all ${filteredClients.length} clients`
                  }
                </span>
              </div>
            </div>
          )}

          {filteredClients.map((client) => (
            <div key={client.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {/* Checkbox */}
                  <div className="flex items-center pt-1">
                    <input
                      type="checkbox"
                      checked={isSelected(client.id)}
                      onChange={() => toggleItem(client.id)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                    />
                  </div>

                  <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {client.company_name[0]}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-semibold text-slate-900">{client.company_name}</h3>
                        <p className="text-slate-600">{client.business_type}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(client.is_active, client.is_verified)}`}>
                        {getStatusText(client.is_active, client.is_verified)}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaEnvelope />
                        <span>{client.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaPhone />
                        <span>{client.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaUsers />
                        <span>{client.employees_count}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FaCalendar />
                        <span>Joined {new Date(client.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleViewDetails(client)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                      >
                        <FaEye />
                        View Details
                      </button>

                      <button
                        onClick={() => handleEditClient(client)}
                        className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:text-indigo-800 border border-indigo-200 rounded-lg transition-colors"
                      >
                        <FaEdit />
                        Edit
                      </button>
                      
                      <button
                        onClick={() => handleToggleStatus(client.id, 'is_active')}
                        disabled={isLoading}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
                          client.is_active 
                            ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {client.is_active ? <FaToggleOff /> : <FaToggleOn />}
                        {client.is_active ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        onClick={() => handleToggleStatus(client.id, 'is_verified')}
                        disabled={isLoading}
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
                        disabled={isLoading}
                        className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <FaTrash />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredClients.length === 0 && (
          <div className="text-center py-12">
            <FaBuilding className="text-4xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No clients found</h3>
            <p className="text-slate-600">
              {statusFilter === 'all' 
                ? 'No clients available at the moment.'
                : `No ${statusFilter} clients found.`
              }
            </p>
          </div>
        )}

        {/* Client Details Modal */}
        {showDetailsModal && selectedClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-4xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Client Details</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="space-y-8">
                {/* Company Information */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Company Information</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                      <p className="text-slate-900 font-semibold">{selectedClient.company_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Business Type</label>
                      <p className="text-slate-900">{selectedClient.business_type}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                      <p className="text-slate-900">{selectedClient.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                      <p className="text-slate-900">{selectedClient.phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Employees</label>
                      <p className="text-slate-900">{selectedClient.employees_count}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedClient.is_active, selectedClient.is_verified)}`}>
                        {getStatusText(selectedClient.is_active, selectedClient.is_verified)}
                      </span>
                    </div>
                  </div>
                  
                  {selectedClient.address && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                      <p className="text-slate-900">{selectedClient.address}</p>
                    </div>
                  )}
                </div>

                {/* HR Team */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">HR Team ({clientUsers.length})</h3>
                  {clientUsers.length > 0 ? (
                    <div className="space-y-3">
                      {clientUsers.map((user) => {
                        const role = mockData.client_roles.find(r => r.id === user.role_id);
                        return (
                          <div key={user.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center text-white font-semibold">
                                {user.name[0]}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900">{user.name}</p>
                                <p className="text-sm text-slate-600">{user.email}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-slate-900">{role?.name || 'Unknown Role'}</p>
                              <p className={`text-xs ${user.is_active ? 'text-green-600' : 'text-red-600'}`}>
                                {user.is_active ? 'Active' : 'Inactive'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-slate-600 text-center py-4">No HR team members found</p>
                  )}
                </div>

                {/* Timestamps */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Account Information</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Created Date</label>
                      <p className="text-slate-900">{new Date(selectedClient.created_at).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Last Updated</label>
                      <p className="text-slate-900">{new Date(selectedClient.updated_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Client Modal */}
        {showEditModal && selectedClient && (
          <EditModal
            isOpen={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setSelectedClient(null);
            }}
            onSave={handleSaveClient}
            title={`Edit ${selectedClient.company_name}`}
            initialData={selectedClient}
            fields={clientFormFields}
            validationSchema={clientValidationSchema}
            isLoading={isLoading}
            size="lg"
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && clientToDelete && (
          <DeleteConfirmationModal
            isOpen={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
              setClientToDelete(null);
            }}
            onConfirm={confirmDeleteClient}
            title="Delete Client Company"
            message={(() => {
              const { hasActiveJobs, activeJobsCount } = getDeleteAssociatedData(clientToDelete);
              if (hasActiveJobs) {
                return `Cannot delete ${clientToDelete.company_name}. Please deactivate ${activeJobsCount} active job posting(s) first.`;
              }
              return `Are you sure you want to permanently delete ${clientToDelete.company_name}? This action cannot be undone.`;
            })()}
            itemName={clientToDelete.company_name}
            itemType="client"
            associatedData={(() => {
              const { hasActiveJobs } = getDeleteAssociatedData(clientToDelete);
              return hasActiveJobs ? [] : getDeleteAssociatedData(clientToDelete).associated;
            })()}
            isLoading={isLoading}
            dangerLevel={(() => {
              const { hasActiveJobs } = getDeleteAssociatedData(clientToDelete);
              return hasActiveJobs ? 'low' : 'high';
            })()}
          />
        )}

        {/* Export Modal */}
        <ExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          exportType="clients"
          title="Export Client Data"
          onExport={(result) => {
            success(`Client data exported successfully: ${result.filename}`);
          }}
        />

        {/* Bulk Operations Bar */}
        <BulkOperationsBar
          selectedItems={selectedItems}
          onClearSelection={clearSelection}
          onBulkDelete={handleBulkDelete}
          onBulkStatusChange={handleBulkStatusChange}
          entityType="client"
          isLoading={isLoading}
        />
      </div>
    </DashboardLayout>
  );
};

export default AdminClients;