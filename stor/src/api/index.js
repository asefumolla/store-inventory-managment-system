import apiClient, { TokenManager } from './apiClient';

// Helper function to check if a user exists
const checkUserExists = async (email) => {
  try {
    const response = await apiClient.get('/user');
    console.log('All users:', response.data);
    
    if (response.data && Array.isArray(response.data)) {
      return response.data.some(user => user.email === email);
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data.some(user => user.email === email);
    }
    return false;
  } catch (error) {
    console.error('Error checking users:', error);
    return false;
  }
};

// Auth API - Using YOUR exact endpoints
export const authAPI = {
  // Login endpoint
  login: async (data) => {
    try {
      console.log('📤 Login API called with:', data);
      const response = await apiClient.post('/user/login', data);
      console.log('📥 Login response:', response.data);
      
      // Store tokens from response
      if (response.data) {
        TokenManager.setTokens(response.data);
      }
      
      return response;
    } catch (error) {
      console.error('Login API error:', error);
      throw error;
    }
  },
  
  logout: () => apiClient.post('/user/logout'),
  
  // Forgot password endpoints - EXACTLY as your API expects
  forgotPassword: (identifier) => {
    console.log('Forgot password for:', identifier);
    // If identifier is an object, extract email/phone
    if (typeof identifier === 'object') {
      if (identifier.email) {
        return apiClient.post(`/user/forgotpassword/${identifier.email}`);
      } else if (identifier.phone) {
        return apiClient.post(`/user/forgotpassword/${identifier.phone}`);
      }
    }
    // If identifier is a string
    return apiClient.post(`/user/forgotpassword/${identifier}`);
  },
  
  resetPasswordEmail: (id, token, data) => {
    console.log('Reset password via email:', { id, token });
    return apiClient.post(`/user/ResetPassword/${id}/${token}`, data);
  },
  
  resetPasswordPhone: (data) => {
    console.log('Reset password via phone:', data);
    return apiClient.post('/user/resetpassword', data);
  },
  
  // Other user endpoints
  getAll: () => apiClient.get('/user'),
  search: (q) => apiClient.get(`/user/search?q=${q}`),
  create: (data) => apiClient.post('/user', data),
  update: (id, data) => apiClient.patch(`/user/${id}`, data),
  updateProfilePic: (id, data) =>
    apiClient.patch(`/user/${id}/updateProfilePic`, data),
};

// Category API
export const categoryAPI = {
  getAll: () => apiClient.get('/category'),
  search: (q) => apiClient.get(`/category/search?q=${q}`),
  getById: (id) => apiClient.get(`/category/${id}`),
  create: (data) => apiClient.post('/category', data),
  update: (id, data) => apiClient.patch(`/category/${id}`, data),
  deleteAll: () => apiClient.delete('/category'),
};

// Product API
export const productAPI = {
  getAll: () => apiClient.get('/product'),
  search: (q) => apiClient.get(`/product/search?q=${q}`),
  getById: (id) => apiClient.get(`/product/${id}`),
  create: (data) => apiClient.post('/product', data),
  update: (id, data) => apiClient.patch(`/product/${id}`, data),
  delete: (id) => apiClient.delete(`/product/${id}`),
  deleteAll: () => apiClient.delete('/product'),
};

// Supplier API
export const supplierAPI = {
  getAll: () => apiClient.get('/supplier'),
  getById: (id) => apiClient.get(`/supplier/${id}`),
  create: (data) => apiClient.post('/supplier', data),
  update: (id, data) => apiClient.patch(`/supplier/${id}`, data),
  delete: (id) => apiClient.delete(`/supplier/${id}`),
  addProduct: (id, data) =>
    apiClient.post(`/supplier/${id}/AddProduct`, data),
  removeProduct: (id, data) =>
    apiClient.delete(`/supplier/${id}/DeleteProduct`, { data }),
};

// Warehouse API
export const warehouseAPI = {
  getAll: () => apiClient.get('/warehouses'),
  getById: (id) => apiClient.get(`/warehouses/${id}`),
  create: (data) => apiClient.post('/warehouses', data),
  update: (id, data) => apiClient.patch(`/warehouses/${id}`, data),
  delete: (id) => apiClient.delete(`/warehouses/${id}`),
};

// Purchase API
export const purchaseAPI = {
  getAll: () => apiClient.get('/purchase', { timeout: 15000 }),
  search: (q) => apiClient.get(`/purchase/search?q=${q}`, { timeout: 15000 }),
  getById: (id) => apiClient.get(`/purchase/${id}`, { timeout: 15000 }),
  create: (data) => apiClient.post('/purchase', data, { timeout: 15000 }),
};

// Distribution API
export const distributionAPI = {
  getAll: () => apiClient.get('/distributes', { timeout: 15000 }),
  search: (q) => apiClient.get(`/distributes/search?q=${q}`, { timeout: 15000 }),
  getById: (id) => apiClient.get(`/distributes/${id}`, { timeout: 15000 }),
  create: (data) => apiClient.post('/distributes', data, { timeout: 15000 }),
  update: (id, data) => apiClient.patch(`/distributes/${id}`, data, { timeout: 15000 }),
  readByStore: (data) =>
    apiClient.post('/distributes/readbystore', data, { timeout: 15000 }),
};

// Store API
export const storeAPI = {
  getAll: () => apiClient.get('/stores'),
  search: (q) => apiClient.get(`/stores/search?q=${q}`),
  getById: (id) => apiClient.get(`/stores/${id}`),
  create: (data) => apiClient.post('/stores', data),
  update: (id, data) => apiClient.patch(`/stores/${id}`, data),
  delete: (id) => apiClient.delete(`/stores/${id}`),
};

// Store Inventory API
export const storeInventoryAPI = {
  getAll: () => apiClient.get('/store-inventory'),
  getById: (id) => apiClient.get(`/store-inventory/${id}`),
  create: (data) => apiClient.post('/store-inventory', data),
  delete: (id) => apiClient.delete(`/store-inventory/${id}`),
};

// Sales API
export const salesAPI = {
  getAll: () => apiClient.get('/sales', { timeout: 15000 }),
  getById: (id) => apiClient.get(`/sales/${id}`, { timeout: 15000 }),
  create: (data) => apiClient.post('/sales', data, { timeout: 15000 }),
  update: (id, data) => apiClient.patch(`/sales/update/${id}`, data, { timeout: 15000 }),
};

// Agent API
export const agentAPI = {
  getAll: () => apiClient.get('/agents'),
  search: (q) => apiClient.get(`/agents/search?q=${q}`),
  getById: (id) => apiClient.get(`/agents/${id}`),
  create: (data) => apiClient.post('/agents', data),
  update: (id, data) => apiClient.patch(`/agents/${id}`, data),
  delete: (id) => apiClient.delete(`/agents/${id}`),
};

// Customer API
export const customerAPI = {
  getAll: () => apiClient.get('/customers', { timeout: 15000 }),
  search: (q) => apiClient.get(`/customers/search?q=${q}`, { timeout: 15000 }),
  getById: (id) => apiClient.get(`/customers/${id}`, { timeout: 15000 }),
  create: (data) => apiClient.post('/customers', data, { timeout: 15000 }),
  update: (id, data) => apiClient.patch(`/customers/${id}`, data, { timeout: 15000 }),
  delete: (id) => apiClient.delete(`/customers/${id}`, { timeout: 15000 }),
};

// Request API
export const requestAPI = {
  getAll: () => apiClient.get('/requests'),
  search: (query) => apiClient.get(`/requests/search?q=${encodeURIComponent(query)}`),
  getById: (id) => apiClient.get(`/requests/${id}`),
  create: (data) => apiClient.post('/requests', data),
  update: (id, data) => apiClient.patch(`/requests/${id}`, data),
  delete: (id) => apiClient.delete(`/requests/${id}`),
  markAsSeen: (id) => apiClient.patch(`/requests/${id}/seen`),
};

// Export TokenManager
export { TokenManager };

// Export checkUserExists
export { checkUserExists };

// Main API object
const api = {
  auth: authAPI,
  category: categoryAPI,
  product: productAPI,
  supplier: supplierAPI,
  warehouse: warehouseAPI,
  purchase: purchaseAPI,
  distribution: distributionAPI,
  store: storeAPI,
  storeInventory: storeInventoryAPI,
  sales: salesAPI,
  agent: agentAPI,
  customer: customerAPI,
  request: requestAPI,
  
  // Helper methods
  isAuthenticated: () => TokenManager.isAuthenticated(),
  getCurrentUser: () => TokenManager.getUser(),
  getAccessToken: () => TokenManager.getAccessToken(),
  
  logout: async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      TokenManager.clearTokens();
    }
  },
  
  // Forgot password simplified
  requestPasswordReset: (identifier) => authAPI.forgotPassword(identifier),
  
  // Debug
  checkStorage: () => TokenManager.checkStorageStatus(),
};

// Export the default api object
export default api;