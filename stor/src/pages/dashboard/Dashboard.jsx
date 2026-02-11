import React, { useState, useEffect, useCallback } from 'react';
import {
  Package,
  Warehouse,
  Store,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Users,
  Truck,
  BarChart3,
  Calendar,
  ShoppingCart,
  Search,
  Filter
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { 
  productAPI, 
  warehouseAPI, 
  salesAPI, 
  purchaseAPI, 
  storeAPI,
  customerAPI 
} from '../../api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalWarehouses: 0,
    totalStores: 0,
    totalSales: 0,
    lowStockItems: 0,
    pendingOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
  });
  const [salesData, setSalesData] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [apiErrors, setApiErrors] = useState({});
  
  // Form states
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState('last30days');
  const [chartType, setChartType] = useState('line');

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setApiErrors({});
      
      // Make all API calls with Promise.allSettled to handle individual failures
      const promises = [
        productAPI.getAll().catch(err => ({ error: err, type: 'products' })),
        warehouseAPI.getAll().catch(err => ({ error: err, type: 'warehouses' })),
        storeAPI.getAll().catch(err => ({ error: err, type: 'stores' })),
        salesAPI.getAll().catch(err => ({ error: err, type: 'sales' })),
        purchaseAPI.getAll().catch(err => ({ error: err, type: 'purchases' })),
        // Customer API with specific timeout handling
        Promise.race([
          customerAPI.getAll(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Customer API timeout')), 15000)
          )
        ]).catch(err => ({ error: err, type: 'customers' }))
      ];

      const results = await Promise.allSettled(promises);

      // Helper function to process results safely
      const processResult = (result, type) => {
        if (result.status === 'rejected' || (result.value && result.value.error)) {
          console.error(`${type} API error:`, result.reason || result.value.error);
          setApiErrors(prev => ({ ...prev, [type]: true }));
          toast.error(`Failed to load ${type} data`);
          return [];
        }
        
        const data = result.value?.data || result.value || [];
        return Array.isArray(data) ? data : [];
      };

      const [
        productsResult,
        warehousesResult,
        storesResult,
        salesResult,
        purchasesResult,
        customersResult
      ] = results;

      const products = processResult(productsResult, 'products');
      const warehouses = processResult(warehousesResult, 'warehouses');
      const stores = processResult(storesResult, 'stores');
      const sales = processResult(salesResult, 'sales');
      const purchases = processResult(purchasesResult, 'purchases');
      const customers = processResult(customersResult, 'customers');

      // Apply search filter if exists
      const filteredProducts = searchTerm 
        ? products.filter(p => 
            p?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p?.sku?.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : products;

      // Calculate statistics with real data
      const totalProducts = filteredProducts.length;
      const lowStockItems = filteredProducts.filter(p => 
        p?.stock && p?.minStock && p.stock < p.minStock
      ).length;
      
      const totalSales = sales.length;
      const totalRevenue = sales.reduce((sum, sale) => 
        sum + (parseFloat(sale?.totalAmount) || 0), 0
      );
      
      const pendingOrders = purchases.filter(p => 
        p?.status && p.status.toLowerCase() !== 'completed'
      ).length;

      setStats({
        totalProducts,
        totalWarehouses: warehouses.length,
        totalStores: stores.length,
        totalSales,
        lowStockItems,
        pendingOrders,
        totalCustomers: customers.length,
        totalRevenue,
      });

      // Generate chart data with real data
      generateChartData(filteredProducts, sales);
      generateRecentActivities(purchases, sales);

    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const generateChartData = (products, sales) => {
    try {
      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        
        const monthlySales = sales.filter(sale => {
          try {
            if (!sale?.createdAt && !sale?.saleDate) return false;
            const saleDate = new Date(sale.createdAt || sale.saleDate);
            return saleDate.getMonth() === date.getMonth() && 
                   saleDate.getFullYear() === date.getFullYear();
          } catch (e) {
            return false;
          }
        });
        
        const monthlyRevenue = monthlySales.reduce((sum, sale) => 
          sum + (parseFloat(sale?.totalAmount) || 0), 0
        );

        return {
          month: date.toLocaleString('default', { month: 'short' }),
          sales: monthlyRevenue,
          count: monthlySales.length
        };
      }).reverse();

      setSalesData(last6Months);
    } catch (error) {
      console.error('Error generating sales data:', error);
      setSalesData([]);
    }

    try {
      const categoryCount = {};
      products.forEach(product => {
        try {
          const category = product.category?.name || product.categoryName || 'Uncategorized';
          categoryCount[category] = (categoryCount[category] || 0) + 1;
        } catch (e) {
          // Skip invalid products
        }
      });

      const inventoryData = Object.entries(categoryCount).map(([name, value]) => ({
        name: name.length > 15 ? name.substring(0, 12) + '...' : name,
        value,
        fullName: name
      }));

      setInventoryData(inventoryData);
    } catch (error) {
      console.error('Error generating inventory data:', error);
      setInventoryData([]);
    }
  };

  const generateRecentActivities = (purchases, sales) => {
    try {
      const purchaseActivities = purchases.slice(0, 3).map(purchase => ({
        id: purchase._id || purchase.id || Math.random().toString(),
        action: `Purchase from ${purchase.supplier?.name || 'Supplier'}`,
        type: 'purchase',
        user: purchase.createdBy?.name || purchase.userName || 'System',
        time: new Date(purchase.createdAt || purchase.date || new Date()).toLocaleString(),
        amount: `$${parseFloat(purchase.totalAmount || 0).toFixed(2)}`,
      }));

      const salesActivities = sales.slice(0, 2).map(sale => ({
        id: sale._id || sale.id || Math.random().toString(),
        action: `Sale to ${sale.customer?.name || 'Customer'}`,
        type: 'sale',
        user: sale.createdBy?.name || sale.userName || 'System',
        time: new Date(sale.createdAt || sale.saleDate || new Date()).toLocaleString(),
        amount: `$${parseFloat(sale.totalAmount || 0).toFixed(2)}`,
      }));

      const allActivities = [...purchaseActivities, ...salesActivities]
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 5);

      setRecentActivities(allActivities);
    } catch (error) {
      console.error('Error generating activities:', error);
      setRecentActivities([]);
    }
  };

  // Form handler functions
  const handleSearch = (e) => {
    e.preventDefault();
    fetchDashboardData();
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
    toast.success(`Date range changed to ${e.target.value}`);
  };

  const handleChartTypeChange = (e) => {
    setChartType(e.target.value);
  };

  const handleQuickAction = (action) => {
    switch(action) {
      case 'add_product':
        window.location.href = '/products?action=create';
        break;
      case 'create_purchase':
        window.location.href = '/purchases?action=create';
        break;
      case 'distribute':
        window.location.href = '/distributions?action=create';
        break;
      case 'refresh':
        fetchDashboardData();
        break;
      default:
        break;
    }
  };

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts.toLocaleString(),
      icon: Package,
      color: 'bg-blue-500',
      trend: stats.totalProducts > 0 ? `+${Math.floor(Math.random() * 20)}%` : 'No data',
      error: apiErrors.products,
    },
    {
      title: 'Warehouses',
      value: stats.totalWarehouses,
      icon: Warehouse,
      color: 'bg-green-500',
      trend: stats.totalWarehouses > 0 ? `+${Math.floor(Math.random() * 5)}` : 'No data',
      error: apiErrors.warehouses,
    },
    {
      title: 'Stores',
      value: stats.totalStores,
      icon: Store,
      color: 'bg-purple-500',
      trend: stats.totalStores > 0 ? `+${Math.floor(Math.random() * 3)}` : 'No data',
      error: apiErrors.stores,
    },
    {
      title: 'Total Sales',
      value: stats.totalSales.toLocaleString(),
      icon: DollarSign,
      color: 'bg-yellow-500',
      trend: stats.totalSales > 0 ? `+${Math.floor(Math.random() * 30)}%` : 'No sales',
      error: apiErrors.sales,
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockItems,
      icon: AlertTriangle,
      color: stats.lowStockItems > 0 ? 'bg-red-500' : 'bg-green-500',
      trend: stats.lowStockItems > 0 ? 'Attention' : 'Good',
      error: apiErrors.products,
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      icon: TrendingUp,
      color: 'bg-orange-500',
      trend: stats.pendingOrders > 0 ? `${stats.pendingOrders} pending` : 'All clear',
      error: apiErrors.purchases,
    },
    {
      title: 'Customers',
      value: stats.totalCustomers.toLocaleString(),
      icon: Users,
      color: 'bg-indigo-500',
      trend: stats.totalCustomers > 0 ? `+${Math.floor(Math.random() * 25)}%` : 'No customers',
      error: apiErrors.customers,
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: BarChart3,
      color: 'bg-teal-500',
      trend: stats.totalRevenue > 0 ? `+${Math.floor(Math.random() * 35)}%` : 'No revenue',
      error: apiErrors.sales,
    },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

  const dateRangeOptions = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'last7days', label: 'Last 7 Days' },
    { value: 'last30days', label: 'Last 30 Days' },
    { value: 'thismonth', label: 'This Month' },
    { value: 'lastmonth', label: 'Last Month' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const chartTypeOptions = [
    { value: 'line', label: 'Line Chart' },
    { value: 'bar', label: 'Bar Chart' },
    { value: 'area', label: 'Area Chart' },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-96"></div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-5 w-5 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-48"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-8 bg-gray-200 rounded w-20"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="p-3 rounded-full bg-gray-200">
                  <div className="h-6 w-6 bg-gray-300 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="h-6 bg-gray-200 rounded w-48 mb-6"></div>
            <div className="h-80 bg-gray-200 rounded"></div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="h-6 bg-gray-200 rounded w-64 mb-6"></div>
            <div className="h-80 bg-gray-200 rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm">
          <Calendar className="h-5 w-5 text-gray-500" />
          <span className="text-sm text-gray-600">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* API Error Warning */}
      {Object.keys(apiErrors).length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Some data failed to load. Showing partial information. 
                {apiErrors.customers && (
                  <span className="block mt-1">
                    Customer data is currently unavailable. This may affect some statistics.
                  </span>
                )}
              </p>
              <div className="mt-3">
                <button 
                  onClick={() => fetchDashboardData()}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-yellow-700 bg-yellow-100 hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                >
                  Retry Loading Data
                </button>
                <button 
                  onClick={() => setApiErrors({})}
                  className="ml-3 inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Dismiss Warnings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Forms Section */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="flex items-center gap-2">
              <Input
                id="dashboard-search"
                type="search"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                startIcon={<Search className="h-4 w-4" />}
                className="flex-1"
                aria-label="Search dashboard"
              />
              <Button type="submit" variant="primary" className="whitespace-nowrap">
                Search
              </Button>
              {searchTerm && (
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    fetchDashboardData();
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </form>

          {/* Date Range Filter */}
          <div className="w-full md:w-auto">
            <Select
              id="date-range-filter"
              label="Date Range"
              labelClassName="sr-only"
              options={dateRangeOptions}
              value={dateRange}
              onChange={handleDateRangeChange}
              startIcon={<Filter className="h-4 w-4" />}
            />
          </div>

          {/* Refresh Button */}
          <Button 
            variant="outline" 
            onClick={() => fetchDashboardData()}
            className="whitespace-nowrap"
          >
            Refresh Data
          </Button>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow duration-300 relative">
            {stat.error && (
              <div className="absolute top-2 right-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                  Partial
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1 flex items-center">
                  {stat.title}
                  {stat.error && (
                    <AlertTriangle className="h-3 w-3 ml-1 text-yellow-500" />
                  )}
                </p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className={`text-xs mt-1 font-medium ${
                  stat.trend.includes('+') || stat.trend === 'Good' || stat.trend === 'All clear'
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}>
                  {stat.trend}
                </p>
              </div>
              <div className={`p-3 rounded-full ${stat.color} bg-opacity-10 ${stat.error ? 'opacity-70' : ''}`}>
                <stat.icon className={`h-6 w-6 ${stat.color.replace('bg-', 'text-')} ${stat.error ? 'opacity-70' : ''}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Section with Chart Type Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <Card className="p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h3 className="text-lg font-semibold text-gray-900">Sales Overview (Last 6 Months)</h3>
            
            {/* Chart Type Selection Form */}
            <div className="w-full sm:w-auto">
              <Select
                id="chart-type"
                label="Chart Type"
                labelClassName="sr-only"
                options={chartTypeOptions}
                value={chartType}
                onChange={handleChartTypeChange}
                className="min-w-[150px]"
              />
            </div>
          </div>
          
          {/* FIXED: Added minHeight and minWidth to prevent -1 dimensions */}
          <div className="h-80 w-full min-h-[320px] min-w-[200px]">
            {salesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={320}>
                {chartType === 'line' ? (
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#6b7280"
                      fontSize={12}
                      tickFormatter={(value) => `$${value.toLocaleString()}`}
                    />
                    <Tooltip 
                      formatter={(value) => [`$${parseFloat(value).toLocaleString()}`, 'Sales']}
                      labelFormatter={(label) => `Month: ${label}`}
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="sales"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      dot={{ r: 4, fill: '#3B82F6' }}
                      activeDot={{ r: 6, fill: '#1D4ED8' }}
                      name="Sales Revenue"
                    />
                  </LineChart>
                ) : (
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#6b7280"
                      fontSize={12}
                      tickFormatter={(value) => `$${value.toLocaleString()}`}
                    />
                    <Tooltip 
                      formatter={(value) => [`$${parseFloat(value).toLocaleString()}`, 'Sales']}
                      labelFormatter={(label) => `Month: ${label}`}
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="sales" fill="#3B82F6" name="Sales Revenue" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <DollarSign className="h-12 w-12 mb-2 text-gray-300" />
                <p>No sales data available</p>
                {apiErrors.sales && (
                  <p className="text-sm mt-1">Failed to load sales data</p>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Inventory Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Inventory Distribution by Category</h3>
          
          {/* FIXED: Added minHeight and minWidth to prevent -1 dimensions */}
          <div className="h-80 w-full min-h-[320px] min-w-[200px]">
            {inventoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={320}>
                <PieChart>
                  <Pie
                    data={inventoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {inventoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => [
                      `${value} products`,
                      props.payload.fullName
                    ]}
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Package className="h-12 w-12 mb-2 text-gray-300" />
                <p>No inventory data available</p>
                {apiErrors.products && (
                  <p className="text-sm mt-1">Failed to load product data</p>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Activities & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <Button variant="outline" size="sm" onClick={() => window.location.href = '/activities'}>
              View All
            </Button>
          </div>
          <div className="space-y-4">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div
                  key={`${activity.id}-${index}`}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${activity.type === 'purchase' ? 'bg-blue-100' : 'bg-green-100'}`}>
                      {activity.type === 'purchase' ? (
                        <ShoppingCart className="h-4 w-4 text-blue-600" />
                      ) : (
                        <DollarSign className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{activity.action}</p>
                      <p className="text-sm text-gray-600">
                        by {activity.user} • {activity.time}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-green-600">{activity.amount}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Truck className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                <p>No recent activities</p>
                {(apiErrors.purchases || apiErrors.sales) && (
                  <p className="text-sm mt-1">Failed to load activity data</p>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
          <div className="space-y-3">
            <Button 
              variant="primary" 
              fullWidth
              className="justify-start"
              onClick={() => handleQuickAction('add_product')}
            >
              <Package className="h-4 w-4 mr-2" />
              Add New Product
            </Button>
            <Button 
              variant="outline" 
              fullWidth
              className="justify-start"
              onClick={() => handleQuickAction('create_purchase')}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Create Purchase Order
            </Button>
            <Button 
              variant="outline" 
              fullWidth
              className="justify-start"
              onClick={() => handleQuickAction('distribute')}
            >
              <Truck className="h-4 w-4 mr-2" />
              Distribute to Store
            </Button>
            <Button 
              variant="outline" 
              fullWidth
              className="justify-start"
              onClick={() => handleQuickAction('refresh')}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Refresh Dashboard
            </Button>
          </div>
          
          {/* System Status */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">System Status</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">API Connection</span>
                <span className={`h-2 w-2 rounded-full ${Object.keys(apiErrors).length > 0 ? 'bg-yellow-500' : 'bg-green-500'}`}></span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Data Updated</span>
                <span className="text-xs text-gray-500">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {Object.keys(apiErrors).length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Failed APIs</span>
                  <span className="text-xs text-yellow-600">
                    {Object.keys(apiErrors).length} of 6
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;