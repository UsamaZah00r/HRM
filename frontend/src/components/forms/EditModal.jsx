import { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import DynamicForm from './DynamicForm';

const EditModal = ({
  isOpen,
  onClose,
  onSave,
  title,
  initialData = {},
  fields = [],
  validationSchema = {},
  isLoading = false,
  size = 'md' // sm, md, lg, xl
}) => {
  const [hasChanges, setHasChanges] = useState(false);
  const [originalData, setOriginalData] = useState({});

  useEffect(() => {
    if (isOpen) {
      setOriginalData(initialData);
      setHasChanges(false);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      // Restore body scroll when modal is closed
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialData]);

  const handleFormSubmit = async (formData) => {
    try {
      await onSave(formData);
      setHasChanges(false);
    } catch (error) {
      console.error('Save error:', error);
      throw error;
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      const confirmClose = window.confirm(
        'You have unsaved changes. Are you sure you want to close without saving?'
      );
      if (!confirmClose) return;
    }
    
    setHasChanges(false);
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl'
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={handleBackdropClick}
    >
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden`}>
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <button
            onClick={handleCancel}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-100"
            disabled={isLoading}
          >
            <FaTimes />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <DynamicForm
            fields={fields}
            initialData={initialData}
            validationSchema={validationSchema}
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            submitLabel="Save Changes"
            cancelLabel="Cancel"
            isLoading={isLoading}
          />
        </div>

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
            <div className="flex items-center gap-3 text-slate-600">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Saving changes...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditModal;