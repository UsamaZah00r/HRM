import LoadingSpinner from './LoadingSpinner';

const LoadingOverlay = ({ 
  isVisible = false, 
  message = 'Loading...', 
  className = '' 
}) => {
  if (!isVisible) return null;

  return (
    <div className={`absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-6 flex items-center gap-4">
        <LoadingSpinner size="md" color="indigo" />
        <span className="text-slate-700 font-medium">{message}</span>
      </div>
    </div>
  );
};

export default LoadingOverlay;