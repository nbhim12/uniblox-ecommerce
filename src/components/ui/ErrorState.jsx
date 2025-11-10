import PropTypes from 'prop-types';
import Button from './Button';

/**
 * Error state component with retry functionality
 */
export const ErrorState = ({ 
  message = 'An error occurred', 
  onRetry,
  className = '' 
}) => {
  return (
    <div className={`flex items-center justify-center min-h-96 ${className}`}>
      <div className="text-center">
        <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        <p className="text-red-600 text-lg font-semibold mb-4">{message}</p>
        {onRetry && (
          <Button onClick={onRetry}>
            Try Again
          </Button>
        )}
      </div>
    </div>
  );
};

ErrorState.propTypes = {
  message: PropTypes.string,
  onRetry: PropTypes.func,
  className: PropTypes.string,
};

export default ErrorState;
