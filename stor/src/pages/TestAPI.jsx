import React, { useState, useEffect } from 'react';
import { authAPI } from '../api';
import { TokenManager } from '../api/apiClient';
import toast from 'react-hot-toast';

const TestAPI = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: 'admin@example.com',
    password: 'admin123'
  });

  const addTestResult = (title, result) => {
    setTestResults(prev => [...prev, {
      id: Date.now(),
      title,
      result,
      timestamp: new Date().toISOString()
    }]);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const testAPIConnection = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://inventory-api-7xph.onrender.com/api');
      const data = await response.text();
      addTestResult('API Connection Test', {
        status: response.status,
        ok: response.ok,
        data: data
      });
      toast.success('API connection test complete');
    } catch (error) {
      addTestResult('API Connection Test', {
        error: error.message,
        stack: error.stack
      });
      toast.error('API connection failed');
    }
    setLoading(false);
  };

  const testLogin = async () => {
    setLoading(true);
    try {
      console.log('Testing login with:', credentials);
      const response = await authAPI.login({
        email: credentials.email,
        password: credentials.password
      });
      
      console.log('Login response:', response);
      
      addTestResult('Login Test', {
        status: response.status,
        data: response.data,
        headers: response.headers
      });
      
      toast.success('Login test complete');
      
      // Check localStorage after login
      setTimeout(() => {
        addTestResult('LocalStorage After Login', {
          token: TokenManager.getAccessToken(),
          user: TokenManager.getUser(),
          isAuthenticated: TokenManager.isAuthenticated()
        });
      }, 500);
      
    } catch (error) {
      console.error('Login error:', error);
      addTestResult('Login Test Error', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      toast.error('Login test failed');
    }
    setLoading(false);
  };

  const testGetUsers = async () => {
    setLoading(true);
    try {
      const response = await authAPI.getAll();
      addTestResult('Get Users Test', {
        status: response.status,
        data: response.data,
        count: Array.isArray(response.data) ? response.data.length : 'N/A'
      });
      toast.success('Get users test complete');
    } catch (error) {
      addTestResult('Get Users Test Error', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      toast.error('Get users test failed');
    }
    setLoading(false);
  };

  const testLocalStorage = () => {
    const allItems = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      try {
        allItems[key] = localStorage.getItem(key);
      } catch (e) {
        allItems[key] = `Error: ${e.message}`;
      }
    }
    
    addTestResult('LocalStorage Check', allItems);
    toast.success('LocalStorage check complete');
  };

  const testTokenManager = () => {
    addTestResult('TokenManager Check', {
      getAccessToken: TokenManager.getAccessToken(),
      getUser: TokenManager.getUser(),
      isAuthenticated: TokenManager.isAuthenticated(),
      isTokenExpired: TokenManager.isTokenExpired(),
      methods: Object.keys(TokenManager)
    });
    toast.success('TokenManager check complete');
  };

  const clearLocalStorage = () => {
    localStorage.clear();
    addTestResult('LocalStorage Cleared', { message: 'All localStorage cleared' });
    toast.success('LocalStorage cleared');
  };

  useEffect(() => {
    // Initial check
    testLocalStorage();
    testTokenManager();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">API Testing Dashboard</h1>
        <p className="text-gray-600 mb-6">Test your API endpoints and debug authentication issues</p>
        
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Controls</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter test email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter test password"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 mb-4">
            <button
              onClick={testAPIConnection}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Test API Connection
            </button>
            <button
              onClick={testLogin}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Test Login
            </button>
            <button
              onClick={testGetUsers}
              disabled={loading}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Test Get Users
            </button>
            <button
              onClick={testLocalStorage}
              disabled={loading}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Check LocalStorage
            </button>
            <button
              onClick={testTokenManager}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Check TokenManager
            </button>
            <button
              onClick={clearLocalStorage}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Clear LocalStorage
            </button>
            <button
              onClick={clearResults}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Clear Results
            </button>
          </div>
          
          {loading && (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Testing...</span>
            </div>
          )}
        </div>
        
        {/* Results */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Test Results</h2>
            <span className="text-sm text-gray-500">
              {testResults.length} test{testResults.length !== 1 ? 's' : ''} completed
            </span>
          </div>
          
          {testResults.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No tests run yet. Click the buttons above to run tests.
            </div>
          ) : (
            <div className="space-y-4">
              {[...testResults].reverse().map((test) => (
                <div 
                  key={test.id} 
                  className="border border-gray-200 rounded-lg overflow-hidden"
                >
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium text-gray-900">{test.title}</h3>
                      <span className="text-xs text-gray-500">
                        {new Date(test.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50">
                    <pre className="text-sm overflow-auto max-h-64 bg-gray-900 text-gray-100 p-4 rounded">
                      {JSON.stringify(test.result, null, 2)}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Quick Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">API Endpoint</h3>
            <code className="text-sm text-blue-700 break-all">
              https://inventory-api-7xph.onrender.com/api
            </code>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h3 className="font-medium text-green-900 mb-2">Current Status</h3>
            <div className="text-sm text-green-700">
              <div>Token: {TokenManager.getAccessToken() ? '✅ Present' : '❌ Missing'}</div>
              <div>User: {TokenManager.getUser() ? '✅ Present' : '❌ Missing'}</div>
              <div>Authenticated: {TokenManager.isAuthenticated() ? '✅ Yes' : '❌ No'}</div>
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h3 className="font-medium text-purple-900 mb-2">Quick Actions</h3>
            <div className="space-y-2">
              <button
                onClick={() => window.open('/login', '_blank')}
                className="block w-full text-left text-sm text-purple-700 hover:text-purple-900"
              >
                Open Login Page
              </button>
              <button
                onClick={() => window.location.reload()}
                className="block w-full text-left text-sm text-purple-700 hover:text-purple-900"
              >
                Reload Page
              </button>
              <button
                onClick={() => console.clear()}
                className="block w-full text-left text-sm text-purple-700 hover:text-purple-900"
              >
                Clear Console
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAPI;