import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastComponent = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#fff',
          color: '#374151',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          borderRadius: '0.5rem',
          padding: '1rem',
          maxWidth: '420px',
        },
        success: {
          duration: 3000,
          icon: <CheckCircle className="h-5 w-5 text-green-500" />,
          style: {
            borderLeft: '4px solid #10B981',
          },
        },
        error: {
          duration: 4000,
          icon: <XCircle className="h-5 w-5 text-red-500" />,
          style: {
            borderLeft: '4px solid #EF4444',
          },
        },
        warning: {
          duration: 3500,
          icon: <AlertCircle className="h-5 w-5 text-yellow-500" />,
          style: {
            borderLeft: '4px solid #F59E0B',
          },
        },
        info: {
          duration: 3000,
          icon: <Info className="h-5 w-5 text-blue-500" />,
          style: {
            borderLeft: '4px solid #3B82F6',
          },
        },
      }}
    >
      {(t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } transform transition-all duration-300`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">{t.icon}</div>
            <div className="ml-3 w-0 flex-1">
              {t.title && (
                <p className="text-sm font-medium text-gray-900">{t.title}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">{t.message}</p>
              {t.action && (
                <div className="mt-3">
                  <button
                    onClick={() => {
                      toast.dismiss(t.id);
                      t.action.onClick();
                    }}
                    className="text-sm font-medium text-blue-600 hover:text-blue-500"
                  >
                    {t.action.label}
                  </button>
                </div>
              )}
            </div>
            <div className="ml-4 flex flex-shrink-0">
              <button
                onClick={() => toast.dismiss(t.id)}
                className="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </Toaster>
  );
};

// Custom toast functions
export const showToast = {
  success: (message, options = {}) => {
    return toast.success(message, {
      ...options,
      duration: 3000,
    });
  },
  
  error: (message, options = {}) => {
    return toast.error(message, {
      ...options,
      duration: 4000,
    });
  },
  
  warning: (message, options = {}) => {
    return toast(message, {
      ...options,
      icon: <AlertCircle className="h-5 w-5 text-yellow-500" />,
      duration: 3500,
      style: {
        borderLeft: '4px solid #F59E0B',
      },
    });
  },
  
  info: (message, options = {}) => {
    return toast(message, {
      ...options,
      icon: <Info className="h-5 w-5 text-blue-500" />,
      duration: 3000,
      style: {
        borderLeft: '4px solid #3B82F6',
      },
    });
  },
  
  loading: (message, options = {}) => {
    return toast.loading(message, options);
  },
  
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },
  
  remove: (toastId) => {
    toast.remove(toastId);
  },
};

export default ToastComponent;