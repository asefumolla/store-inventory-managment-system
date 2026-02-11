import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MainLayout from '../layouts/MainLayout';
import ErrorBoundary from '../components/common/ErrorBoundary';

// Lazy load pages
const Login = React.lazy(() => import('../pages/auth/Login'));
const Dashboard = React.lazy(() => import('../pages/dashboard/Dashboard'));
const Categories = React.lazy(() => import('../pages/categories/Categories'));
const Products = React.lazy(() => import('../pages/products/Products'));
const Suppliers = React.lazy(() => import('../pages/suppliers/Suppliers'));
const Warehouses = React.lazy(() => import('../pages/warehouses/Warehouses'));
const Customers = React.lazy(() => import('../pages/customers/Customers'));
const Purchases = React.lazy(() => import('../pages/purchases/Purchases'));
const Distributions = React.lazy(() => import('../pages/distributions/Distributions'));
const Stores = React.lazy(() => import('../pages/stores/Stores'));
const Sales = React.lazy(() => import('../pages/sales/Sales'));
const Agents = React.lazy(() => import('../pages/agents/Agents'));
const Requests = React.lazy(() => import('../pages/requests/Requests'));

// Simple loading
const RouteLoading = () => (
  <div className="flex items-center justify-center h-screen">
    <div>Loading...</div>
  </div>
);

// INSTANT Protected Route
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // INSTANT redirect if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access
  if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-xl font-bold text-red-600">Access Denied</h1>
          <button
            onClick={() => window.history.back()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return children;
};

// INSTANT Public Route
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Redirect to dashboard if already authenticated
  if (isAuthenticated && location.pathname === '/login') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <ErrorBoundary>
      <React.Suspense fallback={<RouteLoading />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />

          {/* Protected Routes with MainLayout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            
            {/* Dashboard */}
            <Route path="dashboard" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse_manager', 'store_staff']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            {/* Requests */}
            <Route path="requests" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse_manager', 'store_staff']}>
                <Requests />
              </ProtectedRoute>
            } />
            
            {/* Admin only routes */}
            <Route path="categories" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Categories />
              </ProtectedRoute>
            } />
            
            <Route path="products" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Products />
              </ProtectedRoute>
            } />
            
            <Route path="suppliers" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Suppliers />
              </ProtectedRoute>
            } />
            
            <Route path="agents" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Agents />
              </ProtectedRoute>
            } />
            
            <Route path="stores" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Stores />
              </ProtectedRoute>
            } />
            
            {/* Admin & Warehouse Manager routes */}
            <Route path="warehouses" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse_manager']}>
                <Warehouses />
              </ProtectedRoute>
            } />
            
            <Route path="purchases" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse_manager']}>
                <Purchases />
              </ProtectedRoute>
            } />
            
            <Route path="distributions" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse_manager']}>
                <Distributions />
              </ProtectedRoute>
            } />
            
            {/* Store & Sales routes */}
            <Route path="sales" element={
              <ProtectedRoute allowedRoles={['admin', 'store_staff']}>
                <Sales />
              </ProtectedRoute>
            } />
            
            <Route path="customers" element={
              <ProtectedRoute allowedRoles={['admin', 'store_staff']}>
                <Customers />
              </ProtectedRoute>
            } />
          </Route>

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </React.Suspense>
    </ErrorBoundary>
  );
};

export default AppRoutes;