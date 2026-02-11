// src/components/common/LoadingFallback.jsx
import { useEffect, useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const LoadingFallback = ({ message = 'Loading...', timeout = 5000 }) => {
  const [showTimeoutMessage, setShowTimeoutMessage] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTimeoutMessage(true);
    }, timeout);

    return () => clearTimeout(timer);
  }, [timeout]);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-gray-600">{message}</p>
      
      {showTimeoutMessage && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md">
          <p className="text-yellow-800 text-sm">
            This is taking longer than expected. 
            <br />
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 text-blue-600 hover:text-blue-800 font-medium"
            >
              Click here to reload
            </button>
          </p>
        </div>
      )}
    </div>
  );
};

export default LoadingFallback;