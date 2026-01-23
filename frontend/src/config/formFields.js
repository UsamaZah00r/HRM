import { mockData } from '../data/mockData';

// Client form fields configuration
export const clientFormFields = [
  {
    name: 'company_name',
    type: 'text',
    label: 'Company Name',
    required: true,
    placeholder: 'Enter company name',
    gridClass: 'md:col-span-2'
  },
  {
    name: 'email',
    type: 'email',
    label: 'Email Address',
    required: true,
    placeholder: 'company@example.com'
  },
  {
    name: 'phone',
    type: 'tel',
    label: 'Phone Number',
    required: true,
    placeholder: '+1-555-0123'
  },
  {
    name: 'business_type',
    type: 'select',
    label: 'Business Type',
    required: true,
    options: [
      'Technology',
      'Marketing',
      'Finance',
      'Healthcare',
      'Education',
      'Manufacturing',
      'Retail',
      'Consulting',
      'Other'
    ]
  },
  {
    name: 'employees_count',
    type: 'select',
    label: 'Number of Employees',
    required: true,
    options: [
      '1-10',
      '11-50',
      '51-100',
      '101-500',
      '501-1000',
      '1000+'
    ]
  },
  {
    name: 'address',
    type: 'textarea',
    label: 'Company Address',
    placeholder: 'Enter full company address',
    gridClass: 'md:col-span-2',
    helpText: 'Include street address, city, state, and postal code'
  }
];

// Job form fields configuration


// Candidate personal info form fields
export const candidatePersonalFields = [
  {
    name: 'first_name',
    type: 'text',
    label: 'First Name',
    required: true,
    placeholder: 'John'
  },
  {
    name: 'mid_name',
    type: 'text',
    label: 'Middle Name',
    placeholder: 'Michael'
  },
  {
    name: 'last_name',
    type: 'text',
    label: 'Last Name',
    required: true,
    placeholder: 'Doe'
  },
  {
    name: 'email',
    type: 'email',
    label: 'Email Address',
    required: true,
    placeholder: 'john.doe@example.com'
  },
  {
    name: 'phone',
    type: 'tel',
    label: 'Phone Number',
    required: true,
    placeholder: '+1-555-0123'
  },
  {
    name: 'current_designation',
    type: 'text',
    label: 'Current Position',
    placeholder: 'Software Engineer'
  },
  {
    name: 'current_company',
    type: 'text',
    label: 'Current Company',
    placeholder: 'Tech Corp Inc.'
  },
  {
    name: 'portfolio_url',
    type: 'url',
    label: 'Portfolio URL',
    placeholder: 'https://johndoe.dev'
  },
  {
    name: 'linkedin_url',
    type: 'url',
    label: 'LinkedIn Profile',
    placeholder: 'https://linkedin.com/in/johndoe'
  }
];

// Work experience form fields
export const experienceFormFields = [
  {
    name: 'job_title',
    type: 'text',
    label: 'Job Title',
    required: true,
    placeholder: 'Software Engineer'
  },
  {
    name: 'company_name',
    type: 'text',
    label: 'Company Name',
    required: true,
    placeholder: 'Tech Corp Inc.'
  },
  {
    name: 'location',
    type: 'text',
    label: 'Location',
    placeholder: 'New York, NY'
  },
  {
    name: 'start_date',
    type: 'date',
    label: 'Start Date',
    required: true
  },
  {
    name: 'end_date',
    type: 'date',
    label: 'End Date',
    helpText: 'Leave empty if this is your current position'
  },
  {
    name: 'is_current_job',
    type: 'checkbox',
    label: 'This is my current position'
  },
  {
    name: 'description',
    type: 'textarea',
    label: 'Job Description',
    placeholder: 'Describe your responsibilities and achievements in this role...',
    gridClass: 'md:col-span-2',
    helpText: 'Include key responsibilities, achievements, and technologies used'
  }
];

// Education form fields
export const educationFormFields = [
  {
    name: 'class',
    type: 'text',
    label: 'Degree/Qualification',
    required: true,
    placeholder: 'Bachelor of Science in Computer Science'
  },
  {
    name: 'institute_name',
    type: 'text',
    label: 'Institution Name',
    required: true,
    placeholder: 'University of Technology'
  },
  {
    name: 'start_date',
    type: 'date',
    label: 'Start Date',
    required: true
  },
  {
    name: 'end_date',
    type: 'date',
    label: 'End Date',
    required: true
  },
  {
    name: 'marks_obtained',
    type: 'number',
    label: 'Marks/GPA Obtained',
    placeholder: '3.8',
    step: '0.01'
  },
  {
    name: 'total_marks',
    type: 'number',
    label: 'Total Marks/GPA Scale',
    placeholder: '4.0',
    step: '0.01'
  }
];

// Project form fields
export const projectFormFields = [
  {
    name: 'project_title',
    type: 'text',
    label: 'Project Title',
    required: true,
    placeholder: 'E-commerce Platform'
  },
  {
    name: 'project_url',
    type: 'url',
    label: 'Project URL',
    placeholder: 'https://github.com/username/project'
  },
  {
    name: 'start_date',
    type: 'date',
    label: 'Start Date',
    required: true
  },
  {
    name: 'end_date',
    type: 'date',
    label: 'End Date'
  },
  {
    name: 'description',
    type: 'textarea',
    label: 'Project Description',
    required: true,
    placeholder: 'Describe the project, technologies used, and your role...',
    gridClass: 'md:col-span-2',
    helpText: 'Include technologies used, your role, and key features implemented'
  }
];

// Helper function to get form fields by entity type
export const getFormFields = (entityType) => {
  switch (entityType) {
    case 'client':
      return clientFormFields;
    case 'job':
      return jobFormFields;
    case 'candidate':
      return candidatePersonalFields;
    case 'experience':
      return experienceFormFields;
    case 'education':
      return educationFormFields;
    case 'project':
      return projectFormFields;
    default:
      return [];
  }
};


export const jobFormFields = [
  {
    name: 'job_title',
    label: 'Job Title',
    type: 'text',
    required: true,
    placeholder: 'Enter job title (e.g., Senior Frontend Developer)'
  },
  {
    name: 'job_description',
    label: 'Job Description',
    type: 'textarea',
    required: true,
    placeholder: 'Enter detailed job description, responsibilities, and requirements',
    rows: 6
  },
  {
    name: 'job_type',
    label: 'Job Type',
    type: 'select',
    required: true,
    options: [
      { value: 'full-time', label: 'Full Time' },
      { value: 'part-time', label: 'Part Time' },
      { value: 'contract', label: 'Contract' },
      { value: 'internship', label: 'Internship' },
      { value: 'remote', label: 'Remote' }
    ]
  },
  {
    name: 'employment_mode',
    label: 'Employment Mode',
    type: 'select',
    required: true,
    options: [
      { value: 'on-site', label: 'On Site' },
      { value: 'remote', label: 'Remote' },
      { value: 'hybrid', label: 'Hybrid' }
    ]
  },
  {
    name: 'experience_required',
    label: 'Experience Required',
    type: 'select',
    required: true,
    options: [
      { value: '0-2 years', label: '0-2 years' },
      { value: '2-5 years', label: '2-5 years' },
      { value: '5-10 years', label: '5-10 years' },
      { value: '10+ years', label: '10+ years' }
    ]
  },
  {
    name: 'education_required',
    label: 'Education Required',
    type: 'select',
    required: true,
    options: [
      { value: 'High School', label: 'High School' },
      { value: 'Diploma', label: 'Diploma' },
      { value: 'Bachelor', label: 'Bachelor' },
      { value: 'Master', label: 'Master' },
      { value: 'PhD', label: 'PhD' }
    ]
  },
  {
    name: 'salary_min',
    label: 'Minimum Salary ($)',
    type: 'number',
    required: true,
    placeholder: 'Enter minimum salary',
    min: 0,
    step: 100
  },
  {
    name: 'salary_max',
    label: 'Maximum Salary ($)',
    type: 'number',
    required: true,
    placeholder: 'Enter maximum salary',
    min: 0,
    step: 100
  },
  {
    name: 'vacancies',
    label: 'Number of Vacancies',
    type: 'number',
    required: true,
    placeholder: 'Enter number of vacancies',
    min: 1
  },
  {
    name: 'expiry_date',
    label: 'Expiry Date',
    type: 'date',
    placeholder: 'Select expiry date'
  },
  {
    name: 'job_status',
    label: 'Job Status',
    type: 'select',
    required: true,
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' }
    ]
  }
];