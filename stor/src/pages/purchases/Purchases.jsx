import React, { useState, useEffect } from 'react';
import { Plus, ShoppingCart, Truck, Package, DollarSign, Calendar, Filter } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { purchaseAPI, supplierAPI, productAPI, warehouseAPI } from '../../api';
import toast from 'react-hot-toast';

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPurchases();
    fetchSuppliers();
    fetchProducts();
    fetchWarehouses();
  }, [searchTerm]);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      let response;
      
      if (searchTerm) {
        response = await purchaseAPI.search(searchTerm);
      } else {
        response = await purchaseAPI.getAll();
      }
      
      // Debug API response
      console.log('Purchases API Response:', response);
      
      // Handle different API response structures
      if (response && typeof response === 'object') {
        // Check if data exists and is an array
        if (response.data && Array.isArray(response.data)) {
          setPurchases(response.data);
        } 
        // Check if response itself is an array
        else if (Array.isArray(response)) {
          setPurchases(response);
        }
        // Check if there's a results array
        else if (response.results && Array.isArray(response.results)) {
          setPurchases(response.results);
        }
        // Check if there's a purchases array
        else if (response.purchases && Array.isArray(response.purchases)) {
          setPurchases(response.purchases);
        }
        // If no array found, set empty array
        else {
          console.warn('Purchases API did not return an array. Response:', response);
          setPurchases([]);
        }
      } else {
        console.warn('Purchases API returned unexpected response:', response);
        setPurchases([]);
      }
    } catch (error) {
      console.error('Error fetching purchases:', error);
      toast.error('Failed to load purchases');
      setPurchases([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await supplierAPI.getAll();
      console.log('Suppliers API Response:', response);
      
      if (response && typeof response === 'object') {
        if (response.data && Array.isArray(response.data)) {
          setSuppliers(response.data);
        } else if (Array.isArray(response)) {
          setSuppliers(response);
        } else if (response.suppliers && Array.isArray(response.suppliers)) {
          setSuppliers(response.suppliers);
        } else {
          console.warn('Suppliers API did not return an array');
          setSuppliers([]);
        }
      } else {
        setSuppliers([]);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      setSuppliers([]);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll();
      console.log('Products API Response:', response);
      
      if (response && typeof response === 'object') {
        if (response.data && Array.isArray(response.data)) {
          setProducts(response.data);
        } else if (Array.isArray(response)) {
          setProducts(response);
        } else if (response.products && Array.isArray(response.products)) {
          setProducts(response.products);
        } else {
          console.warn('Products API did not return an array');
          setProducts([]);
        }
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const response = await warehouseAPI.getAll();
      console.log('Warehouses API Response:', response);
      
      if (response && typeof response === 'object') {
        if (response.data && Array.isArray(response.data)) {
          setWarehouses(response.data);
        } else if (Array.isArray(response)) {
          setWarehouses(response);
        } else if (response.warehouses && Array.isArray(response.warehouses)) {
          setWarehouses(response.warehouses);
        } else {
          console.warn('Warehouses API did not return an array');
          setWarehouses([]);
        }
      } else {
        setWarehouses([]);
      }
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      setWarehouses([]);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleView = (purchase) => {
    if (purchase && purchase.poNumber) {
      toast.success(`Viewing purchase order: ${purchase.poNumber}`);
    } else {
      toast.success('Viewing purchase order');
    }
    // Navigate to purchase detail page
  };

  const handleCreate = () => {
    setSelectedPurchase(null);
    setIsModalOpen(true);
  };

  const calculatePurchaseStats = () => {
    // Initialize with default values
    const defaultStats = {
      totalPurchases: 0,
      totalAmount: '0.00',
      monthlyPurchases: 0,
      monthlyAmount: '0.00',
      pendingPurchases: 0,
    };

    // Return early if purchases is not an array
    if (!Array.isArray(purchases)) {
      console.warn('Purchases is not an array:', purchases);
      return defaultStats;
    }

    // Return early if purchases array is empty
    if (purchases.length === 0) {
      return defaultStats;
    }

    try {
      const today = new Date();
      const thisMonth = today.getMonth();
      const thisYear = today.getFullYear();
      
      // Filter and calculate with safe property access
      const monthlyPurchases = purchases.filter(p => {
        try {
          if (!p || !p.purchaseDate) return false;
          const purchaseDate = new Date(p.purchaseDate);
          return purchaseDate.getMonth() === thisMonth && 
                 purchaseDate.getFullYear() === thisYear;
        } catch (error) {
          console.warn('Error parsing purchase date:', error);
          return false;
        }
      });
      
      // Calculate totals with safe property access
      const totalAmount = purchases.reduce((sum, p) => {
        const amount = p?.totalAmount || 0;
        return sum + (typeof amount === 'number' ? amount : parseFloat(amount) || 0);
      }, 0);
      
      const monthlyAmount = monthlyPurchases.reduce((sum, p) => {
        const amount = p?.totalAmount || 0;
        return sum + (typeof amount === 'number' ? amount : parseFloat(amount) || 0);
      }, 0);
      
      const pendingPurchases = purchases.filter(p => {
        return p?.status === 'pending' || p?.status === 'Pending';
      }).length;
      
      return {
        totalPurchases: purchases.length,
        totalAmount: totalAmount.toFixed(2),
        monthlyPurchases: monthlyPurchases.length,
        monthlyAmount: monthlyAmount.toFixed(2),
        pendingPurchases,
      };
    } catch (error) {
      console.error('Error calculating purchase stats:', error);
      return defaultStats;
    }
  };

  const stats = calculatePurchaseStats();

  const columns = [
    {
      key: 'poNumber',
      header: 'Purchase Order',
      render: (purchase) => {
        if (!purchase) return <span className="text-gray-400">No data</span>;
        
        return (
          <div>
            <p className="font-medium text-gray-900">
              {purchase.poNumber || 'No PO Number'}
            </p>
            <p className="text-sm text-gray-500">
              From {purchase.supplier?.name || purchase.supplierName || 'Unknown Supplier'}
            </p>
          </div>
        );
      },
    },
    {
      key: 'details',
      header: 'Details',
      render: (purchase) => {
        if (!purchase) return <span className="text-gray-400">No data</span>;
        
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Package className="h-4 w-4 text-gray-400 mr-2" />
              <span>{(purchase.items?.length || 0)} items</span>
            </div>
            <div className="flex items-center text-sm">
              <Truck className="h-4 w-4 text-gray-400 mr-2" />
              <span>To {purchase.warehouse?.name || purchase.warehouseName || 'Unknown Warehouse'}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (purchase) => {
        if (!purchase) return <span className="text-gray-400">No data</span>;
        
        const amount = purchase.totalAmount || 0;
        const displayAmount = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
        
        return (
          <div>
            <p className="font-semibold text-gray-900">
              ${displayAmount.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500">{purchase.currency || 'USD'}</p>
          </div>
        );
      },
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (purchase) => {
        if (!purchase) return <span className="text-gray-400">No data</span>;
        
        let purchaseDateDisplay = 'No date';
        let expectedDeliveryDisplay = null;
        
        try {
          if (purchase.purchaseDate) {
            const purchaseDate = new Date(purchase.purchaseDate);
            if (!isNaN(purchaseDate.getTime())) {
              purchaseDateDisplay = purchaseDate.toLocaleDateString();
            }
          }
          
          if (purchase.expectedDelivery) {
            const expectedDelivery = new Date(purchase.expectedDelivery);
            if (!isNaN(expectedDelivery.getTime())) {
              expectedDeliveryDisplay = expectedDelivery.toLocaleDateString();
            }
          }
        } catch (error) {
          console.warn('Error parsing dates:', error);
        }
        
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Calendar className="h-4 w-4 text-gray-400 mr-2" />
              <span>{purchaseDateDisplay}</span>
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
      render: (purchase) => {
        if (!purchase) return <span className="text-gray-400">No data</span>;
        
        const statusColors = {
          pending: 'bg-yellow-100 text-yellow-800',
          ordered: 'bg-blue-100 text-blue-800',
          shipped: 'bg-purple-100 text-purple-800',
          delivered: 'bg-green-100 text-green-800',
          cancelled: 'bg-red-100 text-red-800',
          partial: 'bg-orange-100 text-orange-800',
        };
        
        const status = purchase.status?.toLowerCase() || 'unknown';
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
      key: 'payment',
      header: 'Payment',
      render: (purchase) => {
        if (!purchase) return <span className="text-gray-400">No data</span>;
        
        const paymentStatus = purchase.paymentStatus?.toLowerCase() || 'unpaid';
        const displayStatus = paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1);
        
        let colorClass = 'bg-red-100 text-red-800'; // default for unpaid
        if (paymentStatus === 'paid') {
          colorClass = 'bg-green-100 text-green-800';
        } else if (paymentStatus === 'partial') {
          colorClass = 'bg-yellow-100 text-yellow-800';
        }
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
            {displayStatus}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchase Orders</h1>
          <p className="text-gray-600">Manage supplier purchases and inventory</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Purchase
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Purchases</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalPurchases}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalAmount}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">{stats.monthlyPurchases}</p>
              <p className="text-sm text-green-600 mt-1">${stats.monthlyAmount}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Orders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingPurchases}</p>
              <p className="text-sm text-yellow-600 mt-1">Needs attention</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Purchases Table */}
      <DataTable
        columns={columns}
        data={purchases}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search by PO number, supplier, or status..."
        enableSelection={false}
        actions={['view']}
        exportOptions={true}
        pagination={true}
        itemsPerPage={15}
      />

      {/* Purchase Modal (Create/Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedPurchase ? 'Edit Purchase Order' : 'Create New Purchase Order'}
        size="full"
      >
        <PurchaseForm
          purchase={selectedPurchase}
          suppliers={suppliers}
          products={products}
          warehouses={warehouses}
          onSubmitSuccess={() => {
            setIsModalOpen(false);
            fetchPurchases();
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

// Purchase Form Component
const PurchaseForm = ({ purchase, suppliers = [], products = [], warehouses = [], onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState(Array.isArray(purchase?.items) ? purchase.items : []);
  const [selectedSupplier, setSelectedSupplier] = useState(purchase?.supplierId || '');
  const [selectedWarehouse, setSelectedWarehouse] = useState(purchase?.warehouseId || '');

  // Ensure we have arrays
  const safeSuppliers = Array.isArray(suppliers) ? suppliers : [];
  const safeProducts = Array.isArray(products) ? products : [];
  const safeWarehouses = Array.isArray(warehouses) ? warehouses : [];

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1, unitPrice: 0 }]);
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

  const calculateTotal = () => {
    if (!Array.isArray(items)) return 0;
    
    return items.reduce((sum, item) => {
      const quantity = parseInt(item?.quantity) || 0;
      const price = parseFloat(item?.unitPrice) || 0;
      return sum + (quantity * price);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      supplierId: formData.get('supplierId'),
      warehouseId: formData.get('warehouseId'),
      purchaseDate: formData.get('purchaseDate'),
      expectedDelivery: formData.get('expectedDelivery') || null,
      paymentTerms: formData.get('paymentTerms') || 'net_30',
      shippingMethod: formData.get('shippingMethod') || 'standard',
      notes: formData.get('notes') || '',
      items: items.filter(item => item.productId && item.quantity > 0),
      totalAmount: calculateTotal(),
    };

    try {
      let response;
      if (purchase && purchase.id) {
        response = await purchaseAPI.update(purchase.id, data);
        toast.success('Purchase order updated successfully');
      } else {
        response = await purchaseAPI.create(data);
        toast.success('Purchase order created successfully');
      }

      if (response?.status === 'success' || response?.success) {
        onSubmitSuccess();
      } else {
        toast.error('Operation completed but API response format unexpected');
      }
    } catch (error) {
      console.error('Error saving purchase order:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to save purchase order');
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
            Supplier *
          </label>
          <select
            name="supplierId"
            required
            value={selectedSupplier}
            onChange={(e) => setSelectedSupplier(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="">Select Supplier</option>
            {safeSuppliers.map(supplier => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name} - {supplier.contactPerson}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Warehouse *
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
                {warehouse.name} ({warehouse.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Purchase Date *
          </label>
          <input
            type="date"
            name="purchaseDate"
            required
            defaultValue={purchase?.purchaseDate || new Date().toISOString().split('T')[0]}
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
            defaultValue={purchase?.expectedDelivery || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Items */}
      <div className="border rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Purchase Items</h3>
          <Button type="button" variant="outline" size="sm" onClick={handleAddItem}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <p>No items added</p>
            <p className="text-sm mt-1">Add items to this purchase order</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="col-span-5">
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
                    {safeProducts.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} (SKU: {product.sku}) - Stock: {product.stock}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity || 1}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Unit Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.unitPrice || 0}
                    onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total
                  </label>
                  <div className="px-3 py-2 bg-white border border-gray-300 rounded-lg">
                    <p className="font-medium">
                      ${((item.quantity || 0) * (item.unitPrice || 0)).toFixed(2)}
                    </p>
                  </div>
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
            
            <div className="flex justify-end p-4 bg-blue-50 rounded-lg">
              <div className="text-right">
                <p className="text-sm text-gray-600">Subtotal</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${calculateTotal().toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Additional Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Terms
          </label>
          <select
            name="paymentTerms"
            defaultValue={purchase?.paymentTerms || 'net_30'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="net_30">Net 30 Days</option>
            <option value="net_60">Net 60 Days</option>
            <option value="due_on_receipt">Due on Receipt</option>
            <option value="prepaid">Prepaid</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Shipping Method
          </label>
          <select
            name="shippingMethod"
            defaultValue={purchase?.shippingMethod || 'standard'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="standard">Standard Shipping</option>
            <option value="express">Express Shipping</option>
            <option value="pickup">Pickup</option>
            <option value="drop_ship">Drop Ship</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            name="notes"
            rows={3}
            defaultValue={purchase?.notes || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Additional notes for this purchase order..."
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
          disabled={items.length === 0 || !selectedSupplier || !selectedWarehouse}
        >
          {purchase ? 'Update Purchase Order' : 'Create Purchase Order'}
        </Button>
      </div>
    </form>
  );
};

export default Purchases;