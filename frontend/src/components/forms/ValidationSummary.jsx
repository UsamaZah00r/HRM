import { FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';

const ValidationSummary = ({ 
  errors = {}, 
  touched = {}, 
  fields = [], 
  className = '' 
}) => {
  const errorEntries = Object.entries(errors).filter(([field, error]) => 
    touched[field] && error
  );

  if (errorEntries.length === 0) {
    return null;
  }

  const getFieldLabel = (fieldName) => {
    const field = fields.find(f => f.name === fieldName);
    return field?.label || fieldName;
  };

  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <FaExclamationTriangle className="text-red-500 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h4 className="text-red-800 font-medium mb-2">
            Please fix the following {errorEntries.length} error{errorEntries.length !== 1 ? 's' : ''}:
          </h4>
          <ul className="text-red-700 text-sm space-y-1">
            {errorEntries.map(([field, error]) => (
              <li key={field} className="flex items-start gap-2">
                <span className="font-medium">{getFieldLabel(field)}:</span>
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export const ValidationSuccess = ({ message = 'All fields are valid', className = '' }) => {
  return (
    <div className={`bg-green-50 border border-green-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-center gap-3">
        <FaCheckCircle className="text-green-500 flex-shrink-0" />
        <span className="text-green-800 font-medium">{message}</span>
      </div>
    </div>
  );
};

export default ValidationSummary;