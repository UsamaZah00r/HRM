import { useState, useEffect } from 'react';
import { FaEye, FaEyeSlash, FaExclamationCircle } from 'react-icons/fa';

const FormField = ({
  name,
  type = 'text',
  label,
  value,
  onChange,
  onBlur,
  error,
  required = false,
  placeholder,
  helpText,
  options = [],
  disabled = false,
  className = '',
  gridClass, // Extract gridClass to prevent it from being passed to DOM
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const baseInputClasses = `
    w-full px-4 py-3 border rounded-lg transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-indigo-500/20
    disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
    ${error 
      ? 'border-red-500 bg-red-50 focus:border-red-500' 
      : isFocused 
        ? 'border-indigo-500 bg-white' 
        : 'border-slate-200 bg-white hover:border-slate-300'
    }
    ${className}
  `;

  const handleFocus = (e) => {
    setIsFocused(true);
    if (props.onFocus) props.onFocus(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            id={name}
            name={name}
            value={value || ''}
            onChange={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            disabled={disabled}
            className={`${baseInputClasses} resize-vertical min-h-[100px]`}
            {...props}
          />
        );

      case 'select':
        return (
          <select
            id={name}
            name={name}
            value={value || ''}
            onChange={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            className={baseInputClasses}
            {...props}
          >
            <option value="">Select {label}</option>
            {options.map((option) => (
              <option 
                key={option.value || option} 
                value={option.value || option}
              >
                {option.label || option}
              </option>
            ))}
          </select>
        );

      case 'password':
        return (
          <div className="relative">
            <input
              id={name}
              name={name}
              type={showPassword ? 'text' : 'password'}
              value={value || ''}
              onChange={onChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={placeholder}
              disabled={disabled}
              className={`${baseInputClasses} pr-12`}
              {...props}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
        );

      case 'file':
        return (
          <div className="space-y-2">
            <input
              id={name}
              name={name}
              type="file"
              onChange={onChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              disabled={disabled}
              className={`${baseInputClasses} file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100`}
              {...props}
            />
            {value && typeof value === 'object' && (
              <p className="text-sm text-slate-600">
                Selected: {value.name} ({(value.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>
        );

      case 'date':
      case 'datetime-local':
      case 'email':
      case 'number':
      case 'tel':
      case 'url':
      default:
        return (
          <input
            id={name}
            name={name}
            type={type}
            value={value || ''}
            onChange={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            disabled={disabled}
            className={baseInputClasses}
            {...props}
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label 
          htmlFor={name} 
          className={`block text-sm font-medium transition-colors ${
            error ? 'text-red-700' : 'text-slate-700'
          }`}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      {renderInput()}
      
      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <FaExclamationCircle className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {helpText && !error && (
        <p className="text-sm text-slate-500">{helpText}</p>
      )}
    </div>
  );
};

export default FormField;