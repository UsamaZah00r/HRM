import { useState, useEffect } from 'react';
import FormField from './FormField';
import { validateForm, validateField } from '../../utils/validation';

const DynamicForm = ({
  fields = [],
  initialData = {},
  validationSchema = {},
  onSubmit,
  onCancel,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  isLoading = false,
  className = ''
}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form data when initialData changes
  useEffect(() => {
    setFormData(initialData);
    setErrors({});
    setTouched({});
  }, [initialData]);

  const handleFieldChange = (e) => {
    const { name, value, type, files } = e.target;
    const fieldValue = type === 'file' ? files[0] : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: fieldValue
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    // Validate field on blur
    const field = fields.find(f => f.name === name);
    if (field && validationSchema[name]) {
      const error = validateField(name, value, validationSchema[name], formData);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate entire form
    const formErrors = validateForm(formData, validationSchema);
    setErrors(formErrors);

    // Mark all fields as touched
    const allTouched = {};
    fields.forEach(field => {
      allTouched[field.name] = true;
    });
    setTouched(allTouched);

    // If no errors, submit the form
    if (Object.keys(formErrors).length === 0) {
      try {
        await onSubmit(formData);
      } catch (error) {
        console.error('Form submission error:', error);
        // Handle submission errors here
      }
    } else {
      // Focus on first error field
      const firstErrorField = Object.keys(formErrors)[0];
      const element = document.getElementById(firstErrorField);
      if (element) {
        element.focus();
      }
    }

    setIsSubmitting(false);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const hasErrors = Object.keys(errors).some(key => errors[key]);
  const isFormDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${className}`}>
      <div className="grid gap-6">
        {fields.map((field) => (
          <div key={field.name} className={field.gridClass || ''}>
            <FormField
              {...field}
              value={formData[field.name]}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={touched[field.name] ? errors[field.name] : null}
              disabled={isFormDisabled || field.disabled}
            />
          </div>
        ))}
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-200">
        {onCancel && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={isFormDisabled}
            className="px-6 py-3 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelLabel}
          </button>
        )}
        
        <button
          type="submit"
          disabled={isFormDisabled || hasErrors}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isSubmitting && (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          )}
          {submitLabel}
        </button>
      </div>

      {/* Form Summary */}
      {hasErrors && Object.keys(touched).length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="text-red-800 font-medium mb-2">Please fix the following errors:</h4>
          <ul className="text-red-700 text-sm space-y-1">
            {Object.entries(errors).map(([field, error]) => 
              error && (
                <li key={field}>
                  • {fields.find(f => f.name === field)?.label || field}: {error}
                </li>
              )
            )}
          </ul>
        </div>
      )}
    </form>
  );
};

export default DynamicForm;