import React, { useState, useEffect, useMemo } from 'react';
import { Plus, ShoppingBag, Users, DollarSign, TrendingUp, Filter, Calendar } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { salesAPI, storeAPI } from '../../api';
import toast from 'react-hot-toast';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSales();
    fetchStores();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await salesAPI.getAll();
      setSales(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to load sales:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
      } else {
        toast.error('Failed to load sales');
      }
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStores = async () => {
    try {
      const response = await storeAPI.getAll();
      const storesData = response?.data || [];
      setStores(Array.isArray(storesData) ? storesData : []);
    } catch (error) {
      console.error('Failed to load stores:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
      }
      setStores([]);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (sale) => {
    setSelectedSale(sale);
    setIsModalOpen(true);
  };

  const handleView = (sale) => {
    toast.success(`Viewing sale: ${sale.invoiceNumber}`);
    // Navigate to sale detail page
  };

  const handleCreate = () => {
    setSelectedSale(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchSales();
  };

  const calculateSalesStats = () => {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();
    
    const todaySales = sales.filter(s => {
      const saleDate = new Date(s.saleDate);
      return saleDate.toISOString().split('T')[0] === todayString;
    });
    
    const monthlySales = sales.filter(s => {
      const saleDate = new Date(s.saleDate);
      return saleDate.getMonth() === thisMonth && 
             saleDate.getFullYear() === thisYear;
    });
    
    const totalRevenue = sales.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const todayRevenue = todaySales.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const monthlyRevenue = monthlySales.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const averageOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;
    
    return {
      totalSales: sales.length,
      totalRevenue: totalRevenue.toFixed(2),
      todaySales: todaySales.length,
      todayRevenue: todayRevenue.toFixed(2),
      monthlySales: monthlySales.length,
      monthlyRevenue: monthlyRevenue.toFixed(2),
      averageOrderValue: averageOrderValue.toFixed(2),
    };
  };

  const stats = calculateSalesStats();

  // Move columns definition HERE, before the return statement
  const columns = useMemo(() => [
    {
      key: 'invoice',
      header: 'Invoice',
      render: (sale) => (
        <div>
          <p className="font-medium text-gray-900">{sale.invoiceNumber}</p>
          <p className="text-sm text-gray-500">
            {sale.store?.name || 'Store'} • {sale.customer?.name || 'Walk-in'}
          </p>
        </div>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: (sale) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <ShoppingBag className="h-4 w-4 text-gray-400 mr-2" />
            <span>{sale.items?.length || 0} items</span>
          </div>
          <div className="flex items-center text-sm">
            <Users className="h-4 w-4 text-gray-400 mr-2" />
            <span>{sale.employee?.name || 'Employee'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (sale) => (
        <div>
          <p className="font-semibold text-gray-900">
            ${parseFloat(sale.totalAmount || 0).toFixed(2)}
          </p>
          <div className="flex items-center text-xs text-gray-500">
            <DollarSign className="h-3 w-3 mr-1" />
            <span>Tax: ${parseFloat(sale.taxAmount || 0).toFixed(2)}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (sale) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
            <span>{new Date(sale.saleDate).toLocaleDateString()}</span>
          </div>
          <p className="text-xs text-gray-500">
            {new Date(sale.saleDate).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </p>
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (sale) => (
        <div className="space-y-1">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            sale.paymentStatus === 'paid'
              ? 'bg-green-100 text-green-800'
              : sale.paymentStatus === 'pending'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {sale.paymentStatus?.charAt(0).toUpperCase() + sale.paymentStatus?.slice(1)}
          </span>
          <p className="text-xs text-gray-600">{sale.paymentMethod || 'Cash'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (sale) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          sale.status === 'completed'
            ? 'bg-green-100 text-green-800'
            : sale.status === 'refunded'
            ? 'bg-red-100 text-red-800'
            : sale.status === 'pending'
            ? 'bg-yellow-100 text-yellow-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {sale.status?.charAt(0).toUpperCase() + sale.status?.slice(1)}
        </span>
      ),
    },
  ], []);

  // Filter sales based on search term
  const filteredSales = useMemo(() => {
    if (!searchTerm) return sales;
    
    return sales.filter(sale => {
      const searchLower = searchTerm.toLowerCase();
      return (
        sale.invoiceNumber?.toLowerCase().includes(searchLower) ||
        sale.customer?.name?.toLowerCase().includes(searchLower) ||
        sale.store?.name?.toLowerCase().includes(searchLower)
      );
    });
  }, [sales, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-gray-600">Manage sales transactions and orders</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Sale
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSales}</p>
              <p className="text-sm text-green-600 mt-1">
                ${stats.totalRevenue} revenue
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingBag className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Today's Sales</p>
              <p className="text-2xl font-bold text-gray-900">{stats.todaySales}</p>
              <p className="text-sm text-green-600 mt-1">
                ${stats.todayRevenue} revenue
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">{stats.monthlySales}</p>
              <p className="text-sm text-green-600 mt-1">
                ${stats.monthlyRevenue} revenue
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Order Value</p>
              <p className="text-2xl font-bold text-gray-900">${stats.averageOrderValue}</p>
              <p className="text-sm text-gray-500 mt-1">
                Per transaction
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Sales Table */}
      <DataTable
        columns={columns}
        data={filteredSales}
        onEdit={handleEdit}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search by invoice number, customer, or store..."
        enableSelection={false}
        actions={['view', 'edit']}
        exportOptions={true}
        pagination={true}
        itemsPerPage={15}
      />

      {/* Sales Modal (Create/Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedSale ? 'Edit Sale' : 'Create New Sale'}
        size="full"
      >
        <SalesForm
          sale={selectedSale}
          stores={stores}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

// Sales Form Component
const SalesForm = ({ sale, stores, onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState(sale?.items || []);
  const [customerType, setCustomerType] = useState(sale?.customerId ? 'existing' : 'new');
  const [selectedStore, setSelectedStore] = useState(sale?.storeId || '');

  // Ensure stores is always an array
  const storesArray = Array.isArray(stores) ? stores : [];

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1, unitPrice: 0, discount: 0 }]);
  };

  const handleRemoveItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice' || field === 'discount') {
      const quantity = parseFloat(newItems[index].quantity) || 0;
      const unitPrice = parseFloat(newItems[index].unitPrice) || 0;
      const discount = parseFloat(newItems[index].discount) || 0;
      newItems[index].total = (quantity * unitPrice) - discount;
    }
    
    setItems(newItems);
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
    const taxRate = 0.08;
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + taxAmount;
    
    return {
      subtotal: subtotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
    };
  };

  const totals = calculateTotals();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      storeId: formData.get('storeId'),
      saleDate: formData.get('saleDate'),
      customerId: customerType === 'existing' ? formData.get('customerId') : null,
      customerName: customerType === 'new' ? formData.get('customerName') : null,
      customerPhone: customerType === 'new' ? formData.get('customerPhone') : null,
      customerEmail: customerType === 'new' ? formData.get('customerEmail') : null,
      employeeId: formData.get('employeeId'),
      paymentMethod: formData.get('paymentMethod'),
      paymentStatus: formData.get('paymentStatus'),
      notes: formData.get('notes'),
      items,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
    };

    try {
      let response;
      if (sale) {
        response = await salesAPI.update(sale.id, data);
        toast.success('Sale updated successfully');
      } else {
        response = await salesAPI.create(data);
        toast.success('Sale created successfully');
      }

      if (response.status === 'success') {
        onSubmitSuccess();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save sale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Store *
          </label>
          <select
            name="storeId"
            required
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="">Select Store</option>
            {storesArray.length > 0 ? (
              storesArray.map(store => (
                <option key={store.id || store._id} value={store.id || store._id}>
                  {store.name} - {store.location}
                </option>
              ))
            ) : (
              <option value="" disabled>Loading stores...</option>
            )}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sale Date *
          </label>
          <input
            type="datetime-local"
            name="saleDate"
            required
            defaultValue={sale?.saleDate || new Date().toISOString().slice(0, 16)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Employee ID *
          </label>
          <input
            type="text"
            name="employeeId"
            required
            defaultValue={sale?.employeeId}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Enter employee ID"
          />
        </div>
      </div>

      {/* Customer Information */}
      <div className="border rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h3>
        
        <div className="flex space-x-4 mb-4">
          <button
            type="button"
            onClick={() => setCustomerType('existing')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              customerType === 'existing'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Existing Customer
          </button>
          <button
            type="button"
            onClick={() => setCustomerType('new')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              customerType === 'new'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            New Customer
          </button>
        </div>

        {customerType === 'existing' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Customer *
            </label>
            <select
              name="customerId"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Select Customer</option>
              <option value="1">John Doe (john@example.com)</option>
              <option value="2">Jane Smith (jane@example.com)</option>
              <option value="3">Walk-in Customer</option>
            </select>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer Name *
              </label>
              <input
                type="text"
                name="customerName"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Enter customer name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="customerPhone"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Enter phone number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="customerEmail"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Enter email address"
              />
            </div>
          </div>
        )}
      </div>

      {/* Sale Items */}
      <div className="border rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Sale Items</h3>
          <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ShoppingBag className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <p>No items added</p>
            <p className="text-sm mt-1">Add items to this sale</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="col-span-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product *
                  </label>
                  <select
                    value={item.productId}
                    onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  >
                    <option value="">Select Product</option>
                    <option value="1">Product A - $19.99</option>
                    <option value="2">Product B - $29.99</option>
                    <option value="3">Product C - $39.99</option>
                  </select>
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.unitPrice}
                    onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Discount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.discount}
                    onChange={(e) => handleItemChange(index, 'discount', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                
                <div className="col-span-1 flex items-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="text-red-600 hover:text-red-800 p-2"
                  >
                    Remove
                  </button>
                </div>
                
                <div className="col-span-12 mt-2">
                  <div className="flex justify-end">
                    <span className="font-medium">
                      Item Total: ${(item.total || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Totals */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex justify-end">
                <div className="text-right space-y-2">
                  <div className="flex justify-between w-64">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">${totals.subtotal}</span>
                  </div>
                  <div className="flex justify-between w-64">
                    <span className="text-gray-600">Tax (8%):</span>
                    <span className="font-medium">${totals.taxAmount}</span>
                  </div>
                  <div className="flex justify-between w-64 border-t pt-2">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ${totals.totalAmount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payment Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method *
          </label>
          <select
            name="paymentMethod"
            required
            defaultValue={sale?.paymentMethod || 'cash'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="cash">Cash</option>
            <option value="credit_card">Credit Card</option>
            <option value="debit_card">Debit Card</option>
            <option value="mobile_payment">Mobile Payment</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="check">Check</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Status *
          </label>
          <select
            name="paymentStatus"
            required
            defaultValue={sale?.paymentStatus || 'paid'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial Payment</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            name="notes"
            rows={3}
            defaultValue={sale?.notes}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Additional notes for this sale..."
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={loading}
        >
          {sale ? 'Update Sale' : 'Create Sale'}
        </Button>
      </div>
    </form>
  );
};

export default Sales;