import { useState } from 'react';
import { FaExclamationTriangle, FaTimes, FaTrash } from 'react-icons/fa';

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  message,
  itemName,
  itemType = 'item',
  associatedData = [],
  isLoading = false,
  dangerLevel = 'medium' // low, medium, high
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [hasTypedConfirmation, setHasTypedConfirmation] = useState(false);

  const expectedConfirmText = dangerLevel === 'high' ? 'DELETE' : '';
  const requiresTypedConfirmation = dangerLevel === 'high';

  const handleConfirm = async () => {
    if (requiresTypedConfirmation && confirmText !== expectedConfirmText) {
      return;
    }
    
    try {
      await onConfirm();
      handleClose();
    } catch (error) {
      // Error handling is done by the parent component
    }
  };

  const handleClose = () => {
    setConfirmText('');
    setHasTypedConfirmation(false);
    onClose();
  };

  const handleConfirmTextChange = (e) => {
    const value = e.target.value;
    setConfirmText(value);
    setHasTypedConfirmation(value === expectedConfirmText);
  };

  const getDangerColors = () => {
    switch (dangerLevel) {
      case 'high':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: 'text-red-500',
          button: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
          text: 'text-red-800'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: 'text-yellow-500',
          button: 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500',
          text: 'text-yellow-800'
        };
      default:
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-200',
          icon: 'text-orange-500',
          button: 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500',
          text: 'text-orange-800'
        };
    }
  };

  const colors = getDangerColors();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-100 disabled:opacity-50"
          >
            <FaTimes />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Warning Icon and Message */}
          <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 mb-6`}>
            <div className="flex items-start gap-3">
              <FaExclamationTriangle className={`${colors.icon} mt-0.5 flex-shrink-0`} />
              <div className="flex-1">
                <h3 className={`font-semibold ${colors.text} mb-2`}>
                  {dangerLevel === 'high' ? 'Permanent Deletion' : 'Confirm Action'}
                </h3>
                <p className={`text-sm ${colors.text}`}>
                  {message || `Are you sure you want to delete "${itemName}"?`}
                </p>
              </div>
            </div>
          </div>

          {/* Associated Data Warning */}
          {associatedData.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-slate-900 mb-2">
                This will also remove:
              </h4>
              <ul className="text-sm text-slate-700 space-y-1">
                {associatedData.map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Typed Confirmation for High Danger */}
          {requiresTypedConfirmation && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Type <span className="font-mono bg-slate-100 px-2 py-1 rounded text-red-600">
                  {expectedConfirmText}
                </span> to confirm:
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={handleConfirmTextChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:border-red-500 focus:outline-none disabled:bg-slate-50"
                placeholder={expectedConfirmText}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 px-4 py-3 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={
                isLoading || 
                (requiresTypedConfirmation && !hasTypedConfirmation)
              }
              className={`
                flex-1 px-4 py-3 text-white rounded-lg transition-colors 
                disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2
                ${colors.button}
              `}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <FaTrash />
                  Delete {itemType}
                </>
              )}
            </button>
          </div>

          {/* Additional Warning for High Danger */}
          {dangerLevel === 'high' && (
            <div className="mt-4 text-center">
              <p className="text-xs text-slate-500">
                This action cannot be undone and will permanently delete all associated data.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;