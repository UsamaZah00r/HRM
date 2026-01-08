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
export const jobFormFields = [
  {
    name: 'title',
    type: 'text',
    label: 'Job Title',
    required: true,
    placeholder: 'e.g. Senior Software Engineer',
    gridClass: 'md:col-span-2'
  },
  {
    name: 'category_id',
    type: 'select',
    label: 'Job Category',
    required: true,
    options: mockData.job_categories.map(cat => ({
      value: cat.id,
      label: cat.name
    }))
  },
  {
    name: 'job_type',
    type: 'select',
    label: 'Job Type',
    required: true,
    options: [
      { value: 'full-time', label: 'Full Time' },
      { value: 'part-time', label: 'Part Time' },
      { value: 'contract', label: 'Contract' },
      { value: 'internship', label: 'Internship' }
    ]
  },
  {
    name: 'location_id',
    type: 'select',
    label: 'Location',
    required: true,
    options: mockData.locations.map(loc => ({
      value: loc.id,
      label: `${loc.city}, ${loc.state}`
    }))
  },
  {
    name: 'salary_min',
    type: 'number',
    label: 'Minimum Salary ($)',
    required: true,
    placeholder: '50000',
    min: 0
  },
  {
    name: 'salary_max',
    type: 'number',
    label: 'Maximum Salary ($)',
    required: true,
    placeholder: '80000',
    min: 0
  },
  {
    name: 'description',
    type: 'textarea',
    label: 'Job Description',
    required: true,
    placeholder: 'Describe the role, responsibilities, and what makes this position exciting...',
    gridClass: 'md:col-span-2',
    helpText: 'Provide a detailed description of the role and responsibilities'
  },
  {
    name: 'requirements',
    type: 'textarea',
    label: 'Requirements',
    required: true,
    placeholder: 'List the required skills, experience, and qualifications...',
    gridClass: 'md:col-span-2',
    helpText: 'Include required skills, experience level, and any specific qualifications'
  }
];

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