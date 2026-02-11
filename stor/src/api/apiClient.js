import axios from 'axios';

const API_BASE_URL = 'https://inventory-api-7xph.onrender.com/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// ========== TOKEN MANAGER ==========
const TokenManager = {
  setTokens: (responseData) => {
    try {
      console.log('🔐 TokenManager: Setting tokens from response');
      
      // Extract token from response data
      let token = null;
      let user = null;
      
      // Handle different response structures
      if (responseData.data) {
        // Response wrapped by axios
        const data = responseData.data;
        
        // Try to find token in various possible locations
        token = data.token || data.access_token || data.accessToken || data.jwt || data.accessToken;
        user = data.user || data.userData || data.data?.user;
        
        // If token is in nested data
        if (!token && data.data) {
          token = data.data.token || data.data.access_token;
          user = data.data.user;
        }
      } else {
        // Direct response
        token = responseData.token || responseData.access_token || responseData.accessToken;
        user = responseData.user || responseData.userData;
      }
      
      console.log('📋 Extracted token:', token ? 'Yes' : 'No');
      console.log('👤 Extracted user:', user);
      
      if (!token) {
        console.error('❌ No token found in response');
        console.log('Response:', responseData);
        return false;
      }
      
      // Store in localStorage
      localStorage.setItem('access_token', token);
      
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        // Create minimal user object
        const minimalUser = {
          id: 'temp-id',
          email: 'user@example.com',
          name: 'User'
        };
        localStorage.setItem('user', JSON.stringify(minimalUser));
      }
      
      // Set expiry (24 hours)
      const expiry = Date.now() + (24 * 60 * 60 * 1000);
      localStorage.setItem('token_expiry', expiry.toString());
      
      console.log('✅ Tokens stored in localStorage');
      return true;
      
    } catch (error) {
      console.error('❌ Error storing tokens:', error);
      return false;
    }
  },

  getAccessToken: () => {
    return localStorage.getItem('access_token');
  },

  getUser: () => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user:', error);
      return null;
    }
  },

  isTokenExpired: () => {
    const expiry = localStorage.getItem('token_expiry');
    if (!expiry) return true;
    return Date.now() >= parseInt(expiry);
  },

  isAuthenticated: () => {
    const token = TokenManager.getAccessToken();
    const user = TokenManager.getUser();
    const isExpired = TokenManager.isTokenExpired();
    
    return !!(token && user && !isExpired);
  },

  clearTokens: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    localStorage.removeItem('token_expiry');
    console.log('🧹 Tokens cleared');
  },

  checkStorageStatus: () => {
    return {
      access_token: localStorage.getItem('access_token'),
      user: localStorage.getItem('user'),
      token_expiry: localStorage.getItem('token_expiry')
    };
  }
};

// ========== REQUEST INTERCEPTOR ==========
apiClient.interceptors.request.use(
  (config) => {
    const token = TokenManager.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ========== RESPONSE INTERCEPTOR ==========
apiClient.interceptors.response.use(
  (response) => {
    // Auto-store tokens for login responses
    if (response.config.url.includes('/login') && response.data) {
      TokenManager.setTokens(response.data);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      TokenManager.clearTokens();
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export { TokenManager };
export default apiClient;