// Validation utility functions
import * as yup from 'yup';

// frontend/src/utils/validation.js - Complete fixed version

// Import yup only if you've installed it, otherwise we'll use our own validation

try {
  yup = require('yup');
} catch (error) {
  console.warn('Yup not installed, using custom validation');
}

// Job validation schema using yup (if available)
export const jobValidationSchemaYup = yup ? yup.object().shape({
  job_title: yup.string().required('Job title is required'),
  job_description: yup.string().required('Job description is required'),
  job_type: yup.string().required('Job type is required'),
  employment_mode: yup.string().required('Employment mode is required'),
  experience_required: yup.string().required('Experience is required'),
  education_required: yup.string().required('Education is required'),
  salary_min: yup
    .number()
    .typeError('Salary must be a number')
    .required('Minimum salary is required')
    .min(0, 'Salary cannot be negative'),
  salary_max: yup
    .number()
    .typeError('Salary must be a number')
    .required('Maximum salary is required')
    .min(yup.ref('salary_min'), 'Maximum salary must be greater than minimum salary'),
  vacancies: yup
    .number()
    .typeError('Vacancies must be a number')
    .required('Vacancies is required')
    .min(1, 'Must have at least 1 vacancy'),
  expiry_date: yup
    .date()
    .nullable()
    .min(new Date(), 'Expiry date must be in the future'),
  job_status: yup.string().required('Job status is required')
}) : null;

// ==============================================
// CUSTOM VALIDATION (doesn't require yup)
// ==============================================

// Custom validation function
export const validateForm = (formData, schema) => {
  const errors = {};
  
  // If schema is not provided, return empty errors
  if (!schema || Object.keys(schema).length === 0) {
    console.warn('No validation schema provided');
    return errors;
  }
  
  Object.keys(schema).forEach(fieldName => {
    const rules = schema[fieldName];
    
    // Skip if rules is not defined
    if (!rules) {
      console.warn(`No validation rules for field: ${fieldName}`);
      return;
    }
    
    const value = formData[fieldName];
    
    // Check required field
    if (rules.required && (value === '' || value === null || value === undefined)) {
      errors[fieldName] = rules.message || `${fieldName} is required`;
      return;
    }
    
    // Only run other validations if value is not empty
    if (value === '' || value === null || value === undefined) {
      return;
    }
    
    // Check custom validation
    if (rules.validate) {
      const error = rules.validate(value, formData);
      if (error) {
        errors[fieldName] = error;
      }
    }
    
    // Check minLength
    if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
      errors[fieldName] = rules.minLengthMessage || `Must be at least ${rules.minLength} characters`;
    }
    
    // Check maxLength
    if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
      errors[fieldName] = rules.maxLengthMessage || `Must be no more than ${rules.maxLength} characters`;
    }
    
    // Check min value
    if (rules.min && !isNaN(Number(value)) && Number(value) < rules.min) {
      errors[fieldName] = rules.minMessage || `Must be at least ${rules.min}`;
    }
    
    // Check max value
    if (rules.max && !isNaN(Number(value)) && Number(value) > rules.max) {
      errors[fieldName] = rules.maxMessage || `Must be no more than ${rules.max}`;
    }
    
    // Check pattern
    if (rules.pattern && !rules.pattern.test(value)) {
      errors[fieldName] = rules.patternMessage || 'Invalid format';
    }
  });
  
  return errors;
};

// Custom validation function for field
export const validateField = (fieldName, value, rules, formData = {}) => {
  if (!rules) return null;
  
  // Check required field
  if (rules.required && (value === '' || value === null || value === undefined)) {
    return rules.message || `${fieldName} is required`;
  }
  
  // Only run other validations if value is not empty
  if (value === '' || value === null || value === undefined) {
    return null;
  }
  
  // Check custom validation
  if (rules.validate) {
    const error = rules.validate(value, formData);
    if (error) return error;
  }
  
  // Check minLength
  if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
    return rules.minLengthMessage || `Must be at least ${rules.minLength} characters`;
  }
  
  // Check maxLength
  if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
    return rules.maxLengthMessage || `Must be no more than ${rules.maxLength} characters`;
  }
  
  // Check min value
  if (rules.min && !isNaN(Number(value)) && Number(value) < rules.min) {
    return rules.minMessage || `Must be at least ${rules.min}`;
  }
  
  // Check max value
  if (rules.max && !isNaN(Number(value)) && Number(value) > rules.max) {
    return rules.maxMessage || `Must be no more than ${rules.max}`;
  }
  
  // Check pattern
  if (rules.pattern && !rules.pattern.test(value)) {
    return rules.patternMessage || 'Invalid format';
  }
  
  return null;
};

// ==============================================
// JOB VALIDATION SCHEMA (CUSTOM VERSION)
// ==============================================

export const jobValidationSchema = {
  job_title: {
    required: true,
    message: 'Job title is required',
    minLength: 3,
    minLengthMessage: 'Job title must be at least 3 characters'
  },
  job_description: {
    required: true,
    message: 'Job description is required',
    minLength: 10,
    minLengthMessage: 'Job description must be at least 10 characters'
  },
  job_type: {
    required: true,
    message: 'Job type is required'
  },
  employment_mode: {
    required: true,
    message: 'Employment mode is required'
  },
  experience_required: {
    required: true,
    message: 'Experience is required'
  },
  education_required: {
    required: true,
    message: 'Education is required'
  },
  salary_min: {
    required: true,
    message: 'Minimum salary is required',
    validate: (value) => {
      if (!value && value !== 0) return null;
      const num = Number(value);
      if (isNaN(num)) return 'Salary must be a number';
      if (num < 0) return 'Salary cannot be negative';
      return null;
    }
  },
  salary_max: {
    required: true,
    message: 'Maximum salary is required',
    validate: (value, formData) => {
      if (!value && value !== 0) return null;
      const num = Number(value);
      if (isNaN(num)) return 'Salary must be a number';
      if (num < 0) return 'Salary cannot be negative';
      const minSalary = Number(formData.salary_min || 0);
      if (num < minSalary) {
        return 'Maximum salary must be greater than minimum salary';
      }
      return null;
    }
  },
  vacancies: {
    required: true,
    message: 'Vacancies is required',
    validate: (value) => {
      if (!value) return null;
      const num = Number(value);
      if (isNaN(num)) return 'Vacancies must be a number';
      if (num < 1) return 'Must have at least 1 vacancy';
      return null;
    }
  },
  expiry_date: {
    validate: (value) => {
      if (!value) return null;
      const expiryDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to compare dates only
      if (expiryDate < today) {
        return 'Expiry date must be in the future';
      }
      return null;
    }
  },
  job_status: {
    required: true,
    message: 'Job status is required'
  }
};

// ==============================================
// OTHER VALIDATION SCHEMAS
// ==============================================

export const clientValidationSchema = {
  company_name: {
    required: true,
    message: 'Company name is required',
    minLength: 2,
    minLengthMessage: 'Company name must be at least 2 characters',
    maxLength: 100,
    maxLengthMessage: 'Company name must be less than 100 characters'
  },
  email: {
    required: true,
    message: 'Email is required',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    patternMessage: 'Please enter a valid email address'
  },
  phone: {
    required: true,
    message: 'Phone number is required',
    pattern: /^[\+]?[1-9][\d]{0,15}$/,
    patternMessage: 'Please enter a valid phone number'
  },
  business_type: {
    required: true,
    message: 'Business type is required'
  },
  employees_count: {
    required: true,
    message: 'Employee count is required'
  },
  address: {
    maxLength: 500,
    maxLengthMessage: 'Address must be less than 500 characters'
  }
};

export const candidateValidationSchema = {
  first_name: {
    required: true,
    message: 'First name is required',
    minLength: 2,
    minLengthMessage: 'First name must be at least 2 characters',
    maxLength: 50,
    maxLengthMessage: 'First name must be less than 50 characters'
  },
  last_name: {
    required: true,
    message: 'Last name is required',
    minLength: 2,
    minLengthMessage: 'Last name must be at least 2 characters',
    maxLength: 50,
    maxLengthMessage: 'Last name must be less than 50 characters'
  },
  email: {
    required: true,
    message: 'Email is required',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    patternMessage: 'Please enter a valid email address'
  },
  phone: {
    required: true,
    message: 'Phone number is required',
    pattern: /^[\+]?[1-9][\d]{0,15}$/,
    patternMessage: 'Please enter a valid phone number'
  },
  current_designation: {
    maxLength: 100,
    maxLengthMessage: 'Designation must be less than 100 characters'
  },
  current_company: {
    maxLength: 100,
    maxLengthMessage: 'Company name must be less than 100 characters'
  },
  portfolio_url: {
    validate: (value) => {
      if (!value) return null;
      try {
        new URL(value);
        return null;
      } catch {
        return 'Please enter a valid URL';
      }
    }
  },
  linkedin_url: {
    validate: (value) => {
      if (!value) return null;
      try {
        new URL(value);
        return null;
      } catch {
        return 'Please enter a valid LinkedIn URL';
      }
    }
  }
};

export const experienceValidationSchema = {
  job_title: {
    required: true,
    message: 'Job title is required',
    maxLength: 100,
    maxLengthMessage: 'Job title must be less than 100 characters'
  },
  company_name: {
    required: true,
    message: 'Company name is required',
    maxLength: 100,
    maxLengthMessage: 'Company name must be less than 100 characters'
  },
  start_date: {
    required: true,
    message: 'Start date is required',
    validate: (value) => {
      if (!value) return null;
      const date = new Date(value);
      if (!(date instanceof Date) || isNaN(date)) {
        return 'Please enter a valid date';
      }
      return null;
    }
  },
  end_date: {
    validate: (value, formData) => {
      if (!value) return null;
      
      // Check if it's a valid date
      const date = new Date(value);
      if (!(date instanceof Date) || isNaN(date)) {
        return 'Please enter a valid date';
      }
      
      // Check if end date is after start date
      if (formData?.start_date) {
        const startDate = new Date(formData.start_date);
        if (date < startDate) {
          return 'End date must be after start date';
        }
      }
      return null;
    }
  },
  location: {
    maxLength: 100,
    maxLengthMessage: 'Location must be less than 100 characters'
  },
  description: {
    maxLength: 1000,
    maxLengthMessage: 'Description must be less than 1000 characters'
  }
};

export const educationValidationSchema = {
  class: {
    required: true,
    message: 'Degree/Qualification is required',
    maxLength: 100,
    maxLengthMessage: 'Degree must be less than 100 characters'
  },
  institute_name: {
    required: true,
    message: 'Institution name is required',
    maxLength: 100,
    maxLengthMessage: 'Institution name must be less than 100 characters'
  },
  start_date: {
    required: true,
    message: 'Start date is required',
    validate: (value) => {
      if (!value) return null;
      const date = new Date(value);
      if (!(date instanceof Date) || isNaN(date)) {
        return 'Please enter a valid date';
      }
      return null;
    }
  },
  end_date: {
    required: true,
    message: 'End date is required',
    validate: (value, formData) => {
      if (!value) return null;
      
      // Check if it's a valid date
      const date = new Date(value);
      if (!(date instanceof Date) || isNaN(date)) {
        return 'Please enter a valid date';
      }
      
      // Check if end date is after start date
      if (formData?.start_date) {
        const startDate = new Date(formData.start_date);
        if (date < startDate) {
          return 'End date must be after start date';
        }
      }
      return null;
    }
  },
  marks_obtained: {
    validate: (value) => {
      if (!value && value !== 0) return null;
      const num = Number(value);
      if (isNaN(num)) return 'Marks must be a number';
      if (num < 0) return 'Marks cannot be negative';
      return null;
    }
  },
  total_marks: {
    validate: (value, formData) => {
      if (!value && value !== 0) return null;
      const num = Number(value);
      if (isNaN(num)) return 'Total marks must be a number';
      if (num < 0) return 'Total marks cannot be negative';
      
      // Check if total marks is greater than obtained marks
      if (formData?.marks_obtained) {
        const obtainedMarks = Number(formData.marks_obtained);
        if (num < obtainedMarks) {
          return 'Total marks must be greater than or equal to obtained marks';
        }
      }
      return null;
    }
  }
};

export const projectValidationSchema = {
  project_title: {
    required: true,
    message: 'Project title is required',
    maxLength: 100,
    maxLengthMessage: 'Project title must be less than 100 characters'
  },
  start_date: {
    required: true,
    message: 'Start date is required',
    validate: (value) => {
      if (!value) return null;
      const date = new Date(value);
      if (!(date instanceof Date) || isNaN(date)) {
        return 'Please enter a valid date';
      }
      return null;
    }
  },
  end_date: {
    validate: (value, formData) => {
      if (!value) return null;
      
      // Check if it's a valid date
      const date = new Date(value);
      if (!(date instanceof Date) || isNaN(date)) {
        return 'Please enter a valid date';
      }
      
      // Check if end date is after start date
      if (formData?.start_date) {
        const startDate = new Date(formData.start_date);
        if (date < startDate) {
          return 'End date must be after start date';
        }
      }
      return null;
    }
  },
  project_url: {
    validate: (value) => {
      if (!value) return null;
      try {
        new URL(value);
        return null;
      } catch {
        return 'Please enter a valid URL';
      }
    }
  },
  description: {
    required: true,
    message: 'Project description is required',
    maxLength: 1000,
    maxLengthMessage: 'Description must be less than 1000 characters'
  }
};

// ==============================================
// HELPER FUNCTIONS
// ==============================================

// Format validation message
export const formatValidationMessage = (error, fieldLabel) => {
  if (!error) return null;
  
  // If error already includes field name, return as is
  if (error.toLowerCase().includes(fieldLabel.toLowerCase())) {
    return error;
  }
  
  // Otherwise, prepend field label
  return `${fieldLabel}: ${error}`;
};

// Validate form with yup or custom validation
export const validateFormWithSchema = async (formData, schema) => {
  // If yup schema is available and we have yup installed
  if (schema && yup && typeof schema.validate === 'function') {
    try {
      await schema.validate(formData, { abortEarly: false });
      return { isValid: true, errors: {} };
    } catch (error) {
      const errors = {};
      if (error.inner) {
        error.inner.forEach(err => {
          errors[err.path] = err.message;
        });
      }
      return { isValid: false, errors };
    }
  }
  
  // Use custom validation
  const errors = validateForm(formData, schema);
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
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