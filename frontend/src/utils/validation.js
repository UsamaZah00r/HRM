// Validation utility functions
import { useState, useCallback } from 'react';

export const validateField = (fieldName, value, rules, formData = {}) => {
  if (!rules || rules.length === 0) return null;

  for (const rule of rules) {
    const error = validateRule(value, rule, formData);
    if (error) return error;
  }

  return null;
};

export const validateForm = (data, schema) => {
  const errors = {};

  Object.keys(schema).forEach(fieldName => {
    const value = data[fieldName];
    const rules = schema[fieldName];
    const error = validateField(fieldName, value, rules, data);
    
    if (error) {
      errors[fieldName] = error;
    }
  });

  return errors;
};

const validateRule = (value, rule, formData = {}) => {
  const { type, value: ruleValue, message, validator } = rule;

  switch (type) {
    case 'required':
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        return message || 'This field is required';
      }
      break;

    case 'email':
      if (value && !isValidEmail(value)) {
        return message || 'Please enter a valid email address';
      }
      break;

    case 'minLength':
      if (value && value.length < ruleValue) {
        return message || `Must be at least ${ruleValue} characters long`;
      }
      break;

    case 'maxLength':
      if (value && value.length > ruleValue) {
        return message || `Must be no more than ${ruleValue} characters long`;
      }
      break;

    case 'min':
      if (value !== undefined && value !== null && Number(value) < ruleValue) {
        return message || `Must be at least ${ruleValue}`;
      }
      break;

    case 'max':
      if (value !== undefined && value !== null && Number(value) > ruleValue) {
        return message || `Must be no more than ${ruleValue}`;
      }
      break;

    case 'pattern':
      if (value && !ruleValue.test(value)) {
        return message || 'Invalid format';
      }
      break;

    case 'phone':
      if (value && !isValidPhone(value)) {
        return message || 'Please enter a valid phone number';
      }
      break;

    case 'url':
      if (value && !isValidUrl(value)) {
        return message || 'Please enter a valid URL';
      }
      break;

    case 'date':
      if (value && !isValidDate(value)) {
        return message || 'Please enter a valid date';
      }
      break;

    case 'dateRange':
      if (value && ruleValue && !isValidDateRange(value, ruleValue)) {
        return message || 'End date must be after start date';
      }
      break;

    case 'salaryRange':
      if (value && formData.salary_min && Number(value) < Number(formData.salary_min)) {
        return message || 'Maximum salary must be greater than or equal to minimum salary';
      }
      break;

    case 'fileSize':
      if (value && value.size && value.size > ruleValue) {
        return message || `File size must be less than ${(ruleValue / 1024 / 1024).toFixed(1)}MB`;
      }
      break;

    case 'fileType':
      if (value && value.type && !ruleValue.includes(value.type)) {
        return message || `File type must be one of: ${ruleValue.join(', ')}`;
      }
      break;

    case 'custom':
      if (validator && !validator(value, formData)) {
        return message || 'Invalid value';
      }
      break;

    default:
      break;
  }

  return null;
};

// Helper validation functions
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const isValidDate = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

const isValidDateRange = (endDate, startDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return end >= start;
};

// Predefined validation schemas for common entities
export const clientValidationSchema = {
  company_name: [
    { type: 'required', message: 'Company name is required' },
    { type: 'minLength', value: 2, message: 'Company name must be at least 2 characters' },
    { type: 'maxLength', value: 100, message: 'Company name must be less than 100 characters' }
  ],
  email: [
    { type: 'required', message: 'Email is required' },
    { type: 'email', message: 'Please enter a valid email address' }
  ],
  phone: [
    { type: 'required', message: 'Phone number is required' },
    { type: 'phone', message: 'Please enter a valid phone number' }
  ],
  business_type: [
    { type: 'required', message: 'Business type is required' }
  ],
  employees_count: [
    { type: 'required', message: 'Employee count is required' }
  ],
  address: [
    { type: 'maxLength', value: 500, message: 'Address must be less than 500 characters' }
  ]
};

export const jobValidationSchema = {
  title: [
    { type: 'required', message: 'Job title is required' },
    { type: 'minLength', value: 3, message: 'Job title must be at least 3 characters' },
    { type: 'maxLength', value: 100, message: 'Job title must be less than 100 characters' }
  ],
  description: [
    { type: 'required', message: 'Job description is required' },
    { type: 'minLength', value: 50, message: 'Job description must be at least 50 characters' },
    { type: 'maxLength', value: 2000, message: 'Job description must be less than 2000 characters' }
  ],
  requirements: [
    { type: 'required', message: 'Job requirements are required' },
    { type: 'minLength', value: 20, message: 'Requirements must be at least 20 characters' },
    { type: 'maxLength', value: 1000, message: 'Requirements must be less than 1000 characters' }
  ],
  salary_min: [
    { type: 'required', message: 'Minimum salary is required' },
    { type: 'min', value: 0, message: 'Salary must be a positive number' }
  ],
  salary_max: [
    { type: 'required', message: 'Maximum salary is required' },
    { type: 'min', value: 0, message: 'Salary must be a positive number' },
    { type: 'salaryRange', message: 'Maximum salary must be greater than or equal to minimum salary' }
  ],
  job_type: [
    { type: 'required', message: 'Job type is required' }
  ],
  location_id: [
    { type: 'required', message: 'Location is required' }
  ],
  category_id: [
    { type: 'required', message: 'Category is required' }
  ]
};

export const candidateValidationSchema = {
  first_name: [
    { type: 'required', message: 'First name is required' },
    { type: 'minLength', value: 2, message: 'First name must be at least 2 characters' },
    { type: 'maxLength', value: 50, message: 'First name must be less than 50 characters' }
  ],
  last_name: [
    { type: 'required', message: 'Last name is required' },
    { type: 'minLength', value: 2, message: 'Last name must be at least 2 characters' },
    { type: 'maxLength', value: 50, message: 'Last name must be less than 50 characters' }
  ],
  email: [
    { type: 'required', message: 'Email is required' },
    { type: 'email', message: 'Please enter a valid email address' }
  ],
  phone: [
    { type: 'required', message: 'Phone number is required' },
    { type: 'phone', message: 'Please enter a valid phone number' }
  ],
  current_designation: [
    { type: 'maxLength', value: 100, message: 'Designation must be less than 100 characters' }
  ],
  current_company: [
    { type: 'maxLength', value: 100, message: 'Company name must be less than 100 characters' }
  ],
  portfolio_url: [
    { type: 'url', message: 'Please enter a valid URL' }
  ],
  linkedin_url: [
    { type: 'url', message: 'Please enter a valid LinkedIn URL' }
  ]
};

export const experienceValidationSchema = {
  job_title: [
    { type: 'required', message: 'Job title is required' },
    { type: 'maxLength', value: 100, message: 'Job title must be less than 100 characters' }
  ],
  company_name: [
    { type: 'required', message: 'Company name is required' },
    { type: 'maxLength', value: 100, message: 'Company name must be less than 100 characters' }
  ],
  start_date: [
    { type: 'required', message: 'Start date is required' },
    { type: 'date', message: 'Please enter a valid date' }
  ],
  end_date: [
    { type: 'date', message: 'Please enter a valid date' },
    { 
      type: 'custom',
      validator: (value, formData) => !value || !formData?.start_date || new Date(value) >= new Date(formData.start_date),
      message: 'End date must be after start date'
    }
  ],
  location: [
    { type: 'maxLength', value: 100, message: 'Location must be less than 100 characters' }
  ],
  description: [
    { type: 'maxLength', value: 1000, message: 'Description must be less than 1000 characters' }
  ]
};

// Real-time validation hook
export const useRealTimeValidation = (schema) => {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateFieldRealTime = useCallback((fieldName, value, formData = {}) => {
    if (!schema[fieldName]) return null;
    
    const error = validateField(fieldName, value, schema[fieldName], formData);
    setErrors(prev => ({
      ...prev,
      [fieldName]: error
    }));
    
    return error;
  }, [schema]);

  const validateFormRealTime = useCallback((formData) => {
    const formErrors = validateForm(formData, schema);
    setErrors(formErrors);
    return formErrors;
  }, [schema]);

  const markFieldTouched = useCallback((fieldName) => {
    setTouched(prev => ({
      ...prev,
      [fieldName]: true
    }));
  }, []);

  const clearFieldError = useCallback((fieldName) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: null
    }));
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrors({});
    setTouched({});
  }, []);

  const hasErrors = Object.keys(errors).some(key => errors[key]);
  const hasFieldError = (fieldName) => touched[fieldName] && errors[fieldName];

  return {
    errors,
    touched,
    validateFieldRealTime,
    validateFormRealTime,
    markFieldTouched,
    clearFieldError,
    clearAllErrors,
    hasErrors,
    hasFieldError
  };
};

// Validation message formatter
export const formatValidationMessage = (error, fieldLabel) => {
  if (!error) return null;
  
  // If error already includes field name, return as is
  if (error.toLowerCase().includes(fieldLabel.toLowerCase())) {
    return error;
  }
  
  // Otherwise, prepend field label
  return `${fieldLabel}: ${error}`;
};

// Batch validation for multiple forms
export const validateMultipleForms = (forms) => {
  const allErrors = {};
  let hasAnyErrors = false;

  forms.forEach(({ name, data, schema }) => {
    const formErrors = validateForm(data, schema);
    if (Object.keys(formErrors).length > 0) {
      allErrors[name] = formErrors;
      hasAnyErrors = true;
    }
  });

  return {
    errors: allErrors,
    hasErrors: hasAnyErrors,
    isValid: !hasAnyErrors
  };
};