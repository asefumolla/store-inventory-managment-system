import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

// Extended auth hook with additional functionality
export const useAuthHelpers = () => {
  const { user } = useAuth();

  const hasPermission = (requiredRole) => {
    if (!user) return false;
    
    const userRole = user.role?.toLowerCase().replace(' ', '_');
    
    // Role hierarchy
    const roleHierarchy = {
      'admin': ['admin', 'warehouse_manager', 'store_staff'],
      'warehouse_manager': ['warehouse_manager', 'store_staff'],
      'store_staff': ['store_staff'],
    };

    return roleHierarchy[userRole]?.includes(requiredRole) || false;
  };

  const canAccessModule = (moduleName) => {
    const modulePermissions = {
      'dashboard': ['admin', 'warehouse_manager', 'store_staff'],
      'products': ['admin'],
      'categories': ['admin'],
      'suppliers': ['admin'],
      'warehouses': ['admin', 'warehouse_manager'],
      'purchases': ['warehouse_manager'],
      'distributions': ['warehouse_manager'],
      'stores': ['admin'],
      'sales': ['store_staff'],
      'agents': ['admin'],
      'customers': ['admin', 'store_staff'],
      'profile': ['admin', 'warehouse_manager', 'store_staff'],
    };

    const userRole = user?.role?.toLowerCase().replace(' ', '_');
    return modulePermissions[moduleName]?.includes(userRole) || false;
  };

  const getUserRoleLabel = () => {
    const roleLabels = {
      'admin': 'Administrator',
      'warehouse_manager': 'Warehouse Manager',
      'store_staff': 'Store Staff',
    };
    
    return roleLabels[user?.role?.toLowerCase().replace(' ', '_')] || user?.role || 'User';
  };

  const isAdmin = () => {
    return user?.role?.toLowerCase().replace(' ', '_') === 'admin';
  };

  const isWarehouseManager = () => {
    return user?.role?.toLowerCase().replace(' ', '_') === 'warehouse_manager';
  };

  const isStoreStaff = () => {
    return user?.role?.toLowerCase().replace(' ', '_') === 'store_staff';
  };

  return {
    hasPermission,
    canAccessModule,
    getUserRoleLabel,
    isAdmin,
    isWarehouseManager,
    isStoreStaff,
  };
};

export default useAuth;