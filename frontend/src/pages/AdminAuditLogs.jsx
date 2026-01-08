import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { 
  FaHistory, FaSearch, FaFilter, FaEye, FaCalendar, FaUser, FaCog,
  FaEdit, FaTrash, FaPlus, FaBuilding, FaBriefcase, FaUserTie, FaTimes
} from 'react-icons/fa';
import { getAuditLogs, mockData } from '../data/mockData';

const AdminAuditLogs = () => {
  const { user } = useAuth();
  const [auditLogs, setAuditLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    entityType: 'all',
    action: 'all',
    userId: 'all',
    startDate: '',
    endDate: ''
  });
  const [selectedLog, setSelectedLog] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    loadAuditLogs();
  }, [filters]);

  const loadAuditLogs = () => {
    const filterParams = {};
    
    if (filters.entityType !== 'all') filterParams.entityType = filters.entityType;
    if (filters.action !== 'all') filterParams.action = filters.action;
    if (filters.userId !== 'all') filterParams.userId = filters.userId;
    if (filters.startDate) filterParams.startDate = filters.startDate;
    if (filters.endDate) filterParams.endDate = filters.endDate;

    const logs = getAuditLogs(filterParams);
    setAuditLogs(logs);
    setFilteredLogs(logs);
  };

  useEffect(() => {
    // Search filter
    if (searchTerm) {
      const filtered = auditLogs.filter(log => {
        const searchLower = searchTerm.toLowerCase();
        return (
          log.entityType.toLowerCase().includes(searchLower) ||
          log.action.toLowerCase().includes(searchLower) ||
          log.userRole.toLowerCase().includes(searchLower) ||
          log.changes.some(change => 
            change.field.toLowerCase().includes(searchLower) ||
            String(change.oldValue).toLowerCase().includes(searchLower) ||
            String(change.newValue).toLowerCase().includes(searchLower)
          )
        );
      });
      setFilteredLogs(filtered);
    } else {
      setFilteredLogs(auditLogs);
    }
  }, [auditLogs, searchTerm]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleViewDetails = (log) => {
    setSelectedLog(log);
    setShowDetailsModal(true);
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'create': return <FaPlus className="text-green-600" />;
      case 'update': return <FaEdit className="text-blue-600" />;
      case 'delete': return <FaTrash className="text-red-600" />;
      default: return <FaCog className="text-slate-600" />;
    }
  };

  const getEntityIcon = (entityType) => {
    switch (entityType) {
      case 'client': return <FaBuilding className="text-indigo-600" />;
      case 'job': return <FaBriefcase className="text-purple-600" />;
      case 'candidate': return <FaUserTie className="text-green-600" />;
      default: return <FaCog className="text-slate-600" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'create': return 'bg-green-100 text-green-800';
      case 'update': return 'bg-blue-100 text-blue-800';
      case 'delete': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getUserName = (userId) => {
    // Try to find user in different collections
    const admin = mockData.administrators.find(a => a.id.toString() === userId);
    if (admin) return admin.name;
    
    const client = mockData.clients.find(c => c.id.toString() === userId);
    if (client) return client.company_name;
    
    const candidate = mockData.candidates.find(c => c.id.toString() === userId);
    if (candidate) return `${candidate.first_name} ${candidate.last_name}`;
    
    return `User ${userId}`;
  };

  const getAllUsers = () => {
    const users = [];
    
    mockData.administrators.forEach(admin => {
      users.push({ id: admin.id, name: admin.name, role: 'Admin' });
    });
    
    mockData.clients.forEach(client => {
      users.push({ id: client.id, name: client.company_name, role: 'Client' });
    });
    
    mockData.candidates.forEach(candidate => {
      users.push({ 
        id: candidate.id, 
        name: `${candidate.first_name} ${candidate.last_name}`, 
        role: 'Candidate' 
      });
    });
    
    return users;
  };

  return (
    <DashboardLayout title="Audit Logs">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">System Audit Logs</h2>
            <p className="text-slate-600">Track all system changes and user activities</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <FaHistory />
            <span>{filteredLogs.length} log entries</span>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Entity Type Filter */}
            <div>
              <select
                value={filters.entityType}
                onChange={(e) => handleFilterChange('entityType', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">All Entities</option>
                <option value="client">Clients</option>
                <option value="job">Jobs</option>
                <option value="candidate">Candidates</option>
              </select>
            </div>

            {/* Action Filter */}
            <div>
              <select
                value={filters.action}
                onChange={(e) => handleFilterChange('action', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">All Actions</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
              </select>
            </div>

            {/* User Filter */}
            <div>
              <select
                value={filters.userId}
                onChange={(e) => handleFilterChange('userId', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">All Users</option>
                {getAllUsers().map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Audit Logs List */}
        <div className="space-y-3">
          {filteredLogs.map((log) => (
            <div key={log.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex items-center gap-2">
                    {getEntityIcon(log.entityType)}
                    {getActionIcon(log.action)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getActionColor(log.action)}`}>
                        {log.action.charAt(0).toUpperCase() + log.action.slice(1)}
                      </span>
                      <span className="text-sm text-slate-600">
                        {log.entityType.charAt(0).toUpperCase() + log.entityType.slice(1)} #{log.entityId}
                      </span>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <FaUser />
                        <span>{getUserName(log.userId)} ({log.userRole})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaCalendar />
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </div>

                    {log.changes.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm text-slate-700 font-medium mb-1">Changes:</p>
                        <div className="text-sm text-slate-600">
                          {log.changes.slice(0, 2).map((change, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="font-medium">{change.field}:</span>
                              <span className="text-red-600">{String(change.oldValue)}</span>
                              <span>→</span>
                              <span className="text-green-600">{String(change.newValue)}</span>
                            </div>
                          ))}
                          {log.changes.length > 2 && (
                            <span className="text-slate-500">
                              +{log.changes.length - 2} more changes
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleViewDetails(log)}
                  className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg transition-colors"
                >
                  <FaEye />
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <FaHistory className="text-4xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No audit logs found</h3>
            <p className="text-slate-600">
              No logs match your current filters. Try adjusting your search criteria.
            </p>
          </div>
        )}

        {/* Details Modal */}
        {showDetailsModal && selectedLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 max-w-4xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Audit Log Details</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Action</label>
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getActionColor(selectedLog.action)}`}>
                      {selectedLog.action.charAt(0).toUpperCase() + selectedLog.action.slice(1)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Entity</label>
                    <p className="text-slate-900">{selectedLog.entityType} #{selectedLog.entityId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">User</label>
                    <p className="text-slate-900">{getUserName(selectedLog.userId)} ({selectedLog.userRole})</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Timestamp</label>
                    <p className="text-slate-900">{new Date(selectedLog.timestamp).toLocaleString()}</p>
                  </div>
                </div>

                {/* Changes */}
                {selectedLog.changes.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Changes Made</h3>
                    <div className="space-y-3">
                      {selectedLog.changes.map((change, index) => (
                        <div key={index} className="p-4 bg-slate-50 rounded-lg">
                          <div className="font-medium text-slate-900 mb-2">{change.field}</div>
                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-slate-500">Old Value:</span>
                              <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded text-red-800">
                                {change.oldValue === null ? '(null)' : String(change.oldValue)}
                              </div>
                            </div>
                            <div>
                              <span className="text-slate-500">New Value:</span>
                              <div className="mt-1 p-2 bg-green-50 border border-green-200 rounded text-green-800">
                                {change.newValue === null ? '(null)' : String(change.newValue)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Metadata */}
                {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Additional Information</h3>
                    <pre className="bg-slate-50 p-4 rounded-lg text-sm overflow-x-auto">
                      {JSON.stringify(selectedLog.metadata, null, 2)}
                    </pre>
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

export default AdminAuditLogs;