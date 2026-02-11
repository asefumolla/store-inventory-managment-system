import React, { useState, useEffect } from 'react';
import { Plus, Truck, Package, Store, Calendar, Filter, TrendingUp } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { distributionAPI, warehouseAPI, storeAPI } from '../../api';
import toast from 'react-hot-toast';

const Distributions = () => {
  const [distributions, setDistributions] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDistribution, setSelectedDistribution] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchDistributions();
    fetchWarehouses();
    fetchStores();
  }, [searchTerm]);

  const fetchDistributions = async () => {
    try {
      setLoading(true);
      let response;
      
      if (searchTerm) {
        response = await distributionAPI.search(searchTerm);
      } else {
        response = await distributionAPI.getAll();
      }
      
      // Debug the API response
      console.log('Distributions API Response:', response);
      
      // Handle different API response structures
      if (response && typeof response === 'object') {
        // Check common response structures
        if (response.data && Array.isArray(response.data)) {
          setDistributions(response.data);
        } 
        else if (Array.isArray(response)) {
          setDistributions(response);
        }
        else if (response.results && Array.isArray(response.results)) {
          setDistributions(response.results);
        }
        else if (response.distributions && Array.isArray(response.distributions)) {
          setDistributions(response.distributions);
        }
        else {
          console.warn('Distributions API did not return an array. Response:', response);
          setDistributions([]);
        }
      } else {
        console.warn('Distributions API returned unexpected response:', response);
        setDistributions([]);
      }
    } catch (error) {
      console.error('Error fetching distributions:', error);
      toast.error('Failed to load distributions');
      setDistributions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const response = await warehouseAPI.getAll();
      
      if (response && typeof response === 'object') {
        if (response.data && Array.isArray(response.data)) {
          setWarehouses(response.data);
        } else if (Array.isArray(response)) {
          setWarehouses(response);
        } else {
          console.warn('Warehouses API did not return an array');
          setWarehouses([]);
        }
      } else {
        setWarehouses([]);
      }
    } catch (error) {
      console.error('Failed to load warehouses:', error);
      setWarehouses([]);
    }
  };

  const fetchStores = async () => {
    try {
      const response = await storeAPI.getAll();
      
      if (response && typeof response === 'object') {
        if (response.data && Array.isArray(response.data)) {
          setStores(response.data);
        } else if (Array.isArray(response)) {
          setStores(response);
        } else {
          console.warn('Stores API did not return an array');
          setStores([]);
        }
      } else {
        setStores([]);
      }
    } catch (error) {
      console.error('Failed to load stores:', error);
      setStores([]);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (distribution) => {
    if (!distribution) return;
    setSelectedDistribution(distribution);
    setIsModalOpen(true);
  };

  const handleView = (distribution) => {
    if (distribution && distribution.doNumber) {
      toast.success(`Viewing distribution: ${distribution.doNumber}`);
    } else {
      toast.success('Viewing distribution');
    }
    // Navigate to distribution detail page
  };

  const handleCreate = () => {
    setSelectedDistribution(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchDistributions();
  };

  const calculateDistributionStats = () => {
    // Initialize default stats
    const defaultStats = {
      totalDistributions: 0,
      weeklyDistributions: 0,
      totalItems: 0,
      pendingDistributions: 0,
      completedDistributions: 0,
    };

    // Check if distributions is an array
    if (!Array.isArray(distributions)) {
      console.warn('Distributions is not an array:', distributions);
      return defaultStats;
    }

    // Return early if array is empty
    if (distributions.length === 0) {
      return defaultStats;
    }

    try {
      const today = new Date();
      const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const weeklyDistributions = distributions.filter(d => {
        try {
          if (!d || !d.distributionDate) return false;
          const distDate = new Date(d.distributionDate);
          return distDate >= thisWeek;
        } catch (error) {
          console.warn('Error parsing distribution date:', error);
          return false;
        }
      });
      
      // Calculate total items safely
      const totalItems = distributions.reduce((sum, d) => {
        if (!d || !d.items || !Array.isArray(d.items)) return sum;
        
        const itemsTotal = d.items.reduce((itemSum, item) => {
          return itemSum + (Number(item.quantity) || 0);
        }, 0);
        
        return sum + itemsTotal;
      }, 0);
      
      const pendingDistributions = distributions.filter(d => {
        const status = d?.status?.toLowerCase();
        return status === 'pending' || status === 'processing';
      }).length;
      
      const completedDistributions = distributions.filter(d => {
        const status = d?.status?.toLowerCase();
        return status === 'completed' || status === 'delivered';
      }).length;
      
      return {
        totalDistributions: distributions.length,
        weeklyDistributions: weeklyDistributions.length,
        totalItems,
        pendingDistributions,
        completedDistributions,
      };
    } catch (error) {
      console.error('Error calculating distribution stats:', error);
      return defaultStats;
    }
  };

  const stats = calculateDistributionStats();

  const columns = [
    {
      key: 'doNumber',
      header: 'Distribution Order',
      render: (distribution) => {
        if (!distribution) return <span className="text-gray-400">No data</span>;
        
        return (
          <div>
            <p className="font-medium text-gray-900">
              {distribution.doNumber || 'No DO Number'}
            </p>
            <p className="text-sm text-gray-500">
              {distribution.warehouse?.name || distribution.warehouseName || 'Unknown Warehouse'} 
              {' → '} 
              {distribution.store?.name || distribution.storeName || 'Unknown Store'}
            </p>
          </div>
        );
      },
    },
    {
      key: 'details',
      header: 'Details',
      render: (distribution) => {
        if (!distribution) return <span className="text-gray-400">No data</span>;
        
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Package className="h-4 w-4 text-gray-400 mr-2" />
              <span>{(distribution.items?.length || 0)} items</span>
            </div>
            <div className="flex items-center text-sm">
              <Truck className="h-4 w-4 text-gray-400 mr-2" />
              <span>{distribution.shippingMethod || 'Standard'}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (distribution) => {
        if (!distribution) return <span className="text-gray-400">No data</span>;
        
        let distributionDateDisplay = 'No date';
        let expectedDeliveryDisplay = null;
        
        try {
          if (distribution.distributionDate) {
            const distDate = new Date(distribution.distributionDate);
            if (!isNaN(distDate.getTime())) {
              distributionDateDisplay = distDate.toLocaleDateString();
            }
          }
          
          if (distribution.expectedDelivery) {
            const expDelivery = new Date(distribution.expectedDelivery);
            if (!isNaN(expDelivery.getTime())) {
              expectedDeliveryDisplay = expDelivery.toLocaleDateString();
            }
          }
        } catch (error) {
          console.warn('Error parsing dates:', error);
        }
        
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Calendar className="h-4 w-4 text-gray-400 mr-2" />
              <span>{distributionDateDisplay}</span>
            </div>
            {expectedDeliveryDisplay && (
              <p className="text-xs text-gray-500">
                Expected: {expectedDeliveryDisplay}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (distribution) => {
        if (!distribution) return <span className="text-gray-400">No data</span>;
        
        const statusColors = {
          pending: 'bg-yellow-100 text-yellow-800',
          processing: 'bg-blue-100 text-blue-800',
          shipped: 'bg-purple-100 text-purple-800',
          delivered: 'bg-green-100 text-green-800',
          completed: 'bg-green-100 text-green-800',
          cancelled: 'bg-red-100 text-red-800',
          partial: 'bg-orange-100 text-orange-800',
        };
        
        const status = distribution.status?.toLowerCase() || 'unknown';
        const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            statusColors[status] || 'bg-gray-100 text-gray-800'
          }`}>
            {displayStatus}
          </span>
        );
      },
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (distribution) => {
        if (!distribution) return <span className="text-gray-400">No data</span>;
        
        return (
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <Truck className="h-4 w-4 text-gray-600" />
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                {distribution.driverName || 'Not assigned'}
              </p>
              <p className="text-xs text-gray-500">Driver</p>
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Distributions</h1>
          <p className="text-gray-600">Manage product distribution to stores</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Distribution
          </Button>
        </div>
      </div>

      {/* Stats Cards - Only show if we have distributions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Distributions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDistributions}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Truck className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Week</p>
              <p className="text-2xl font-bold text-gray-900">{stats.weeklyDistributions}</p>
              <p className="text-sm text-green-600 mt-1">
                <TrendingUp className="inline h-4 w-4 mr-1" />
                Active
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
              <p className="text-sm text-gray-600">Total Items</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalItems.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="text-lg font-bold text-gray-900">
                {stats.completedDistributions} Completed
              </p>
              <p className="text-sm text-yellow-600 mt-1">
                {stats.pendingDistributions} Pending
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Store className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Distributions Table */}
      <DataTable
        columns={columns}
        data={distributions}
        onEdit={handleEdit}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search by DO number, warehouse, or store..."
        enableSelection={false}
        actions={['view', 'edit']}
        exportOptions={true}
        pagination={true}
        itemsPerPage={15}
      />

      {/* Distribution Modal (Create/Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDistribution ? 'Edit Distribution Order' : 'Create New Distribution Order'}
        size="full"
      >
        <DistributionForm
          distribution={selectedDistribution}
          warehouses={warehouses}
          stores={stores}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

// Distribution Form Component
const DistributionForm = ({ distribution, warehouses = [], stores = [], onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState(Array.isArray(distribution?.items) ? distribution.items : []);
  const [selectedWarehouse, setSelectedWarehouse] = useState(distribution?.warehouseId || '');
  const [selectedStore, setSelectedStore] = useState(distribution?.storeId || '');

  // Ensure we have arrays
  const safeWarehouses = Array.isArray(warehouses) ? warehouses : [];
  const safeStores = Array.isArray(stores) ? stores : [];

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1, batchNumber: '' }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      warehouseId: formData.get('warehouseId'),
      storeId: formData.get('storeId'),
      distributionDate: formData.get('distributionDate'),
      expectedDelivery: formData.get('expectedDelivery') || null,
      shippingMethod: formData.get('shippingMethod') || 'standard',
      driverName: formData.get('driverName') || '',
      driverPhone: formData.get('driverPhone') || '',
      vehicleNumber: formData.get('vehicleNumber') || '',
      notes: formData.get('notes') || '',
      items: items.filter(item => item.productId && item.quantity > 0),
    };

    try {
      let response;
      if (distribution && distribution.id) {
        response = await distributionAPI.update(distribution.id, data);
        toast.success('Distribution order updated successfully');
      } else {
        response = await distributionAPI.create(data);
        toast.success('Distribution order created successfully');
      }

      if (response?.status === 'success' || response?.success) {
        onSubmitSuccess();
      } else {
        toast.error('Operation completed but API response format unexpected');
      }
    } catch (error) {
      console.error('Error saving distribution order:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to save distribution order');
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
            From Warehouse *
          </label>
          <select
            name="warehouseId"
            required
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="">Select Warehouse</option>
            {safeWarehouses.map(warehouse => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name} ({warehouse.code}) - {warehouse.city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To Store *
          </label>
          <select
            name="storeId"
            required
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="">Select Store</option>
            {safeStores.map(store => (
              <option key={store.id} value={store.id}>
                {store.name} - {store.location}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Distribution Date *
          </label>
          <input
            type="date"
            name="distributionDate"
            required
            defaultValue={distribution?.distributionDate || new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expected Delivery
          </label>
          <input
            type="date"
            name="expectedDelivery"
            defaultValue={distribution?.expectedDelivery || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Items */}
      <div className="border rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Distribution Items</h3>
          <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <p>No items added</p>
            <p className="text-sm mt-1">Add items to this distribution order</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="col-span-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product
                  </label>
                  <select
                    value={item.productId || ''}
                    onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  >
                    <option value="">Select Product</option>
                    {/* Products would be loaded from warehouse inventory - you would need to fetch these */}
                  </select>
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={item.quantity || 1}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Batch Number
                  </label>
                  <input
                    type="text"
                    value={item.batchNumber || ''}
                    onChange={(e) => handleItemChange(index, 'batchNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Enter batch number"
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={item.expiryDate || ''}
                    onChange={(e) => handleItemChange(index, 'expiryDate', e.target.value)}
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
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shipping Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Shipping Method *
          </label>
          <select
            name="shippingMethod"
            required
            defaultValue={distribution?.shippingMethod || 'standard'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="standard">Standard Delivery</option>
            <option value="express">Express Delivery</option>
            <option value="courier">Courier Service</option>
            <option value="pickup">Store Pickup</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Driver Name
          </label>
          <input
            type="text"
            name="driverName"
            defaultValue={distribution?.driverName || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Enter driver name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Driver Phone
          </label>
          <input
            type="tel"
            name="driverPhone"
            defaultValue={distribution?.driverPhone || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Enter driver phone number"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Vehicle Number
          </label>
          <input
            type="text"
            name="vehicleNumber"
            defaultValue={distribution?.vehicleNumber || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Enter vehicle number"
          />
        </div>
      </div>

      {/* Additional Information */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes
        </label>
        <textarea
          name="notes"
          rows={3}
          defaultValue={distribution?.notes || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          placeholder="Additional notes for this distribution..."
        />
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
          disabled={items.length === 0 || !selectedWarehouse || !selectedStore}
        >
          {distribution ? 'Update Distribution' : 'Create Distribution'}
        </Button>
      </div>
    </form>
  );
};

export default Distributions;