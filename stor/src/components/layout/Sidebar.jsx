// components/layout/Sidebar.jsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Package,
  Tag,
  Truck,
  Warehouse,
  Store,
  ShoppingCart,
  Users,
  UserCircle,
  DollarSign,
  LogOut,
  BarChart3,
  Settings,
  HelpCircle,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react'; // Add this icon
const Sidebar = ({ user, isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Define all navigation items
  const navigationItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      allowedRoles: ['admin', 'warehouse_manager', 'store_staff'],
    },
    {
      name: 'Products',
      href: '/products',
      icon: Package,
      allowedRoles: ['admin'],
    },
    {
      name: 'Categories',
      href: '/categories',
      icon: Tag,
      allowedRoles: ['admin'],
    },
    {
      name: 'Suppliers',
      href: '/suppliers',
      icon: Truck,
      allowedRoles: ['admin'],
    },
    {
  name: 'Requests',
  href: '/requests',
  icon: AlertCircle,
  allowedRoles: ['admin', 'warehouse_manager', 'store_staff'],
},
    {
      name: 'Warehouses',
      href: '/warehouses',
      icon: Warehouse,
      allowedRoles: ['admin', 'warehouse_manager'],
    },
    {
      name: 'Stores',
      href: '/stores',
      icon: Store,
      allowedRoles: ['admin'],
    },
    {
      name: 'Purchases',
      href: '/purchases',
      icon: ShoppingCart,
      allowedRoles: ['admin', 'warehouse_manager'],
    },
    {
      name: 'Distributions',
      href: '/distributions',
      icon: Truck,
      allowedRoles: ['admin', 'warehouse_manager'],
    },
    {
      name: 'Sales',
      href: '/sales',
      icon: DollarSign,
      allowedRoles: ['admin', 'store_staff'],
    },
    {
      name: 'Customers',
      href: '/customers',
      icon: Users,
      allowedRoles: ['admin', 'store_staff'],
    },
    {
      name: 'Agents',
      href: '/agents',
      icon: UserCircle,
      allowedRoles: ['admin'],
    },
  ];

  // Filter navigation items based on user role
  const filteredNavigation = navigationItems.filter(item => {
    if (!item.allowedRoles || item.allowedRoles.length === 0) return true;
    if (!user?.role) return false;
    return item.allowedRoles.includes(user.role);
  });

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Ensure user object has safe defaults
  const safeUser = {
    name: user?.name || 'User',
    role: user?.role || 'user',
    email: user?.email || '',
  };

  // Get role display name
  const getRoleDisplay = (role) => {
    const roleMap = {
      'admin': 'Administrator',
      'warehouse_manager': 'Warehouse Manager',
      'store_staff': 'Store Staff',
      'user': 'User'
    };
    return roleMap[role] || role;
  };

  return (
    <>
      {/* Mobile sidebar */}
      <div className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 transform transition duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full bg-gray-900">
          {/* Mobile header */}
          <div className="flex items-center justify-between h-16 px-4 bg-gray-800">
            <span className="text-white font-bold text-lg">Inventory System</span>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white focus:outline-none"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          {/* User info */}
          <div className="px-4 py-6 border-b border-gray-700">
            <div className="flex items-center">
              <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                {safeUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-white">{safeUser.name}</p>
                <p className="text-xs text-gray-400">{getRoleDisplay(safeUser.role)}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
            {filteredNavigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Bottom section */}
          <div className="px-2 py-4 border-t border-gray-700">
            <button
              onClick={handleLogout}
              className="group flex items-center w-full px-2 py-2 text-sm font-medium rounded-md text-gray-300 hover:bg-gray-700 hover:text-white"
            >
              <LogOut className="mr-3 h-5 w-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col flex-grow bg-gray-900 pt-5 pb-4 overflow-y-auto">
            {/* Logo */}
            <div className="flex items-center flex-shrink-0 px-4">
              <div className="h-8 w-8 rounded bg-blue-500"></div>
              <span className="ml-3 text-white font-bold text-lg">Inventory System</span>
            </div>

            {/* User info */}
            <div className="px-4 py-6 mt-6 border-b border-gray-700">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                  {safeUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">{safeUser.name}</p>
                  <p className="text-xs text-gray-400">{getRoleDisplay(safeUser.role)}</p>
                  <p className="text-xs text-gray-400 truncate max-w-[150px]">
                    {safeUser.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="mt-6 flex-1 px-2 space-y-1">
              {filteredNavigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                      isActive
                        ? 'bg-gray-700 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </NavLink>
              ))}
            </nav>

            {/* Bottom links */}
            <div className="px-2 mt-6 space-y-1">
              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  `group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
              >
                <Settings className="mr-3 h-5 w-5" />
                Settings
              </NavLink>
              <NavLink
                to="/help"
                className={({ isActive }) =>
                  `group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
              >
                <HelpCircle className="mr-3 h-5 w-5" />
                Help & Support
              </NavLink>
              <button
                onClick={handleLogout}
                className="group flex items-center w-full px-2 py-2 text-sm font-medium rounded-md text-gray-300 hover:bg-gray-700 hover:text-white"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;