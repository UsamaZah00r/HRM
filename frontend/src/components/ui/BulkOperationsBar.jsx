import { useState } from 'react';
import { FaTrash, FaEdit, FaCheck, FaTimes, FaSpinner } from 'react-icons/fa';

const BulkOperationsBar = ({ 
  selectedItems, 
  onClearSelection, 
  onBulkDelete, 
  onBulkStatusChange,
  entityType,
  isLoading = false 
}) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bulkAction, setBulkAction] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const handleBulkAction = (action, status = null) => {
    setBulkAction(action);
    setNewStatus(status);
    setShowConfirmation(true);
  };

  const confirmBulkAction = async () => {
    try {
      if (bulkAction === 'delete') {
        await onBulkDelete(selectedItems);
      } else if (bulkAction === 'status') {
        await onBulkStatusChange(selectedItems, newStatus);
      }
      setShowConfirmation(false);
      onClearSelection();
    } catch (error) {
      console.error('Bulk operation failed:', error);
    }
  };

  const getStatusOptions = () => {
    switch (entityType) {
      case 'client':
        return [
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' }
        ];
      case 'job':
        return [
          { value: 'active', label: 'Active' },
          { value: 'paused', label: 'Paused' },
          { value: 'closed', label: 'Closed' }
        ];
      case 'candidate':
        return [
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' }
        ];
      default:
        return [];
    }
  };

  if (selectedItems.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40">
        <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 min-w-96">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                {selectedItems.length} selected
              </div>
              <button
                onClick={onClearSelection}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                disabled={isLoading}
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Status Change Dropdown */}
              <div className="relative">
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleBulkAction('status', e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none"
                  disabled={isLoading}
                >
                  <option value="">Change Status</option>
                  {getStatusOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Delete Button */}
              <button
                onClick={() => handleBulkAction('delete')}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                disabled={isLoading}
              >
                {isLoading ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="text-center">
              <div className="mb-4">
                {bulkAction === 'delete' ? (
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaTrash className="text-2xl text-red-600" />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaEdit className="text-2xl text-blue-600" />
                  </div>
                )}
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {bulkAction === 'delete' ? 'Confirm Bulk Delete' : 'Confirm Status Change'}
              </h3>
              
              <p className="text-slate-600 mb-6">
                {bulkAction === 'delete' 
                  ? `Are you sure you want to delete ${selectedItems.length} ${entityType}(s)? This action cannot be undone.`
                  : `Are you sure you want to change the status of ${selectedItems.length} ${entityType}(s) to "${newStatus}"?`
                }
              </p>
              
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmBulkAction}
                  className={`px-6 py-2 rounded-lg text-white transition-colors flex items-center gap-2 ${
                    bulkAction === 'delete' 
                      ? 'bg-red-600 hover:bg-red-700' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                  disabled={isLoading}
                >
                  {isLoading && <FaSpinner className="animate-spin" />}
                  {bulkAction === 'delete' ? 'Delete' : 'Update Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkOperationsBar;