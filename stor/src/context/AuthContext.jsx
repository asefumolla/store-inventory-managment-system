// context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api';
import { TokenManager } from '../api/apiClient';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    try {
      const authStatus = TokenManager.isAuthenticated();
      const userData = TokenManager.getUser();
      
      setIsAuthenticated(authStatus);
      setUser(userData);
      setLoading(false);
      
      return authStatus;
    } catch (error) {
      console.error('Auth check error:', error);
      setLoading(false);
      return false;
    }
  };

  // DIRECT FETCH TEST - Run this in browser console
  const testDirectLogin = async (email, password) => {
    console.log('🧪 Testing direct fetch...');
    
    const testCredentials = [
      { email, password },
      { username: email, password },
      { identifier: email, password }
    ];
    
    for (const creds of testCredentials) {
      console.log('Trying:', creds);
      
      try {
        const response = await fetch('https://inventory-api-7xph.onrender.com/api/user/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(creds)
        });
        
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Success! Data:', data);
          return { success: true, data };
        } else {
          const errorText = await response.text();
          console.log('❌ Error response:', errorText);
        }
      } catch (error) {
        console.error('Fetch error:', error);
      }
    }
    
    return { success: false };
  };

  const login = async (credentials) => {
    setLoading(true);
    
    // Clear existing tokens
    TokenManager.clearTokens();
    setIsAuthenticated(false);
    setUser(null);
    
    try {
      console.log('🔐 Login called with:', credentials);
      
      // Validate input
      if (!credentials) {
        throw new Error('No credentials provided');
      }
      
      // Ensure we have required fields
      const cleanCreds = { ...credentials };
      
      // Remove empty strings
      Object.keys(cleanCreds).forEach(key => {
        if (cleanCreds[key] === '' || cleanCreds[key] === null || cleanCreds[key] === undefined) {
          delete cleanCreds[key];
        }
      });
      
      // If no identifier field, use email or username from the first non-password field
      if (!cleanCreds.email && !cleanCreds.username && !cleanCreds.identifier) {
        // Find first non-password field
        const possibleIdField = Object.keys(cleanCreds).find(key => 
          key !== 'password' && cleanCreds[key]
        );
        
        if (possibleIdField) {
          // Auto-detect if it's email
          if (cleanCreds[possibleIdField].includes('@')) {
            cleanCreds.email = cleanCreds[possibleIdField];
          } else {
            cleanCreds.username = cleanCreds[possibleIdField];
          }
          delete cleanCreds[possibleIdField];
        }
      }
      
      console.log('📤 Sending cleaned credentials:', cleanCreds);
      
      if (!cleanCreds.password) {
        throw new Error('Password is required');
      }
      
      if (!cleanCreds.email && !cleanCreds.username) {
        throw new Error('Email or username is required');
      }
      
      // Call API
      const response = await authAPI.login(cleanCreds);
      console.log('📥 API Response:', response.data);
      
      // Handle response
      if (response.data && response.data.success === false) {
        throw new Error(response.data.message || 'Login failed');
      }
      
      // Store tokens - adjust based on your TokenManager requirements
      const tokenData = response.data.data || response.data;
      
      // Try different token field names
      const authData = {
        accessToken: 
          tokenData.accessToken || 
          tokenData.token || 
          tokenData.access_token || 
          tokenData.jwt,
        refreshToken: 
          tokenData.refreshToken || 
          tokenData.refresh_token,
        user: tokenData.user || {
          id: tokenData.userId || tokenData.id,
          email: tokenData.email,
          username: tokenData.username,
          name: tokenData.name || tokenData.fullName
        }
      };
      
      console.log('💾 Storing auth data:', authData);
      
      if (!authData.accessToken) {
        console.error('No access token found in:', tokenData);
        throw new Error('No authentication token received');
      }
      
      const success = TokenManager.setTokens(authData);
      
      if (!success) {
        throw new Error('Failed to store authentication data');
      }
      
      // Update state
      const userData = TokenManager.getUser();
      setIsAuthenticated(true);
      setUser(userData);
      
      toast.success('Login successful!');
      navigate('/dashboard');
      
      return { success: true, user: userData };
      
    } catch (error) {
      console.error('❌ Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        request: error.config?.data
      });
      
      TokenManager.clearTokens();
      setIsAuthenticated(false);
      setUser(null);
      
      // Get error message
      let errorMessage = 'Login failed';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      
      return { 
        success: false, 
        error: errorMessage,
        status: error.response?.status
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    TokenManager.clearTokens();
    setIsAuthenticated(false);
    setUser(null);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        logout,
        checkAuth,
        testDirectLogin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};