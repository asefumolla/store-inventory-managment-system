import React, { useState, useEffect } from 'react';
import { Plus, Store, MapPin, Phone, Users, DollarSign, Filter } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { storeAPI } from '../../api';
import toast from 'react-hot-toast';

const Stores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStores();
  }, [searchTerm]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const response = await storeAPI.getAll();
      
      // Ensure we always set an array, even if response.data is undefined or not an array
      const data = response?.data || [];
      setStores(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to load stores');
      setStores([]); // Reset to empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (store) => {
    setSelectedStore(store);
    setIsModalOpen(true);
  };

  const handleDelete = async (store) => {
    if (window.confirm(`Delete store "${store.name}"? This action cannot be undone.`)) {
      try {
        await storeAPI.delete(store.id);
        toast.success('Store deleted successfully');
        fetchStores();
      } catch (error) {
        toast.error('Failed to delete store');
      }
    }
  };

  const handleView = (store) => {
    toast.success(`Viewing store: ${store.name}`);
    // Navigate to store detail/inventory page
  };

  const handleCreate = () => {
    setSelectedStore(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchStores();
  };

  const calculateStoreStats = () => {
    // Ensure stores is an array before calling reduce
    if (!Array.isArray(stores)) {
      return {
        totalStores: 0,
        activeStores: 0,
        totalSales: '0.00',
        totalStaff: 0,
        averageRating: '0.0',
      };
    }

    const totalSales = stores.reduce((sum, store) => sum + (Number(store.totalSales) || 0), 0);
    const activeStores = stores.filter(store => store.status === 'active').length;
    const totalStaff = stores.reduce((sum, store) => sum + (Number(store.staffCount) || 0), 0);
    const averageRating = stores.length > 0 
      ? (stores.reduce((sum, store) => sum + (Number(store.rating) || 0), 0) / stores.length).toFixed(1)
      : 0;
    
    return {
      totalStores: stores.length,
      activeStores,
      totalSales: totalSales.toFixed(2),
      totalStaff,
      averageRating: averageRating.toString(),
    };
  };

  const stats = calculateStoreStats();

  const columns = [
    {
      key: 'name',
      header: 'Store',
      render: (store) => (
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              store.type === 'retail' ? 'bg-blue-100' :
              store.type === 'wholesale' ? 'bg-green-100' :
              store.type === 'online' ? 'bg-purple-100' :
              'bg-gray-100'
            }`}>
              <Store className={`h-5 w-5 ${
                store.type === 'retail' ? 'text-blue-600' :
                store.type === 'wholesale' ? 'text-green-600' :
                store.type === 'online' ? 'text-purple-600' :
                'text-gray-600'
              }`} />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-900">{store.name || 'Unnamed Store'}</p>
            <p className="text-sm text-gray-500">{store.code || 'N/A'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (store) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <MapPin className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-gray-700">{store.location || 'Not specified'}</span>
          </div>
          <p className="text-xs text-gray-500">{store.address || 'No address provided'}</p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (store) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <Phone className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-gray-700">{store.phone || 'No phone'}</span>
          </div>
          <p className="text-xs text-gray-500">{store.email || 'No email'}</p>
        </div>
      ),
    },
    {
      key: 'staff',
      header: 'Staff',
      render: (store) => (
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <Users className="h-4 w-4 text-gray-600" />
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{store.staffCount || 0}</p>
            <p className="text-xs text-gray-500">Staff</p>
          </div>
        </div>
      ),
    },
    {
      key: 'performance',
      header: 'Performance',
      render: (store) => (
        <div>
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-sm font-medium text-gray-900">
              ${((store.totalSales || 0)).toLocaleString()}
            </span>
          </div>
          {store.rating && (
            <div className="flex items-center mt-1">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(store.rating) ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="text-xs text-gray-500 ml-1">{store.rating}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (store) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          store.type === 'retail' ? 'bg-blue-100 text-blue-800' :
          store.type === 'wholesale' ? 'bg-green-100 text-green-800' :
          store.type === 'online' ? 'bg-purple-100 text-purple-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {store.type ? (store.type.charAt(0).toUpperCase() + store.type.slice(1)) : 'Unknown'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (store) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          store.status === 'active' ? 'bg-green-100 text-green-800' :
          store.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
          store.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {store.status || 'unknown'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
          <p className="text-gray-600">Manage retail locations and outlets</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Store
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Stores</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalStores}</p>
              <p className="text-sm text-green-600 mt-1">
                {stats.activeStores} active
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Store className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalSales}</p>
              <p className="text-sm text-green-600 mt-1">
                All stores combined
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Staff</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalStaff}</p>
              <p className="text-sm text-gray-500 mt-1">
                Across all stores
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Rating</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageRating}</p>
              <div className="flex items-center mt-1">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(parseFloat(stats.averageRating)) ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stores Table */}
      <DataTable
        columns={columns}
        data={stores || []} // Add fallback array
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search stores by name, location, or type..."
        enableSelection={false}
        actions={['view', 'edit', 'delete']}
        exportOptions={true}
      />

      {/* Store Modal (Create/Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedStore ? 'Edit Store' : 'Add New Store'}
        size="lg"
      >
        <StoreForm
          store={selectedStore}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

// Store Form Component
const StoreForm = ({ store, onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      code: formData.get('code'),
      type: formData.get('type'),
      location: formData.get('location'),
      address: formData.get('address'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      managerId: formData.get('managerId'),
      openingDate: formData.get('openingDate'),
      operatingHours: formData.get('operatingHours'),
      area: formData.get('area'),
      capacity: formData.get('capacity'),
      status: formData.get('status'),
      notes: formData.get('notes'),
    };

    try {
      let response;
      if (store) {
        response = await storeAPI.update(store.id, data);
        toast.success('Store updated successfully');
      } else {
        response = await storeAPI.create(data);
        toast.success('Store created successfully');
      }

      if (response.status === 'success') {
        onSubmitSuccess();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save store');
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
            Store Name *
          </label>
          <input
            type="text"
            name="name"
            required
            defaultValue={store?.name}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., Downtown Store"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Store Code *
          </label>
          <input
            type="text"
            name="code"
            required
            defaultValue={store?.code}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., ST-001"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Store Type *
          </label>
          <select
            name="type"
            required
            defaultValue={store?.type || 'retail'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="retail">Retail Store</option>
            <option value="wholesale">Wholesale Store</option>
            <option value="online">Online Store</option>
            <option value="outlet">Outlet Store</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            name="status"
            defaultValue={store?.status || 'active'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="maintenance">Under Maintenance</option>
            <option value="renovation">Under Renovation</option>
          </select>
        </div>
      </div>

      {/* Location Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location *
          </label>
          <input
            type="text"
            name="location"
            required
            defaultValue={store?.location}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., Downtown, City Center"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            name="phone"
            required
            defaultValue={store?.phone}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="+1 (555) 123-4567"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Address *
          </label>
          <textarea
            name="address"
            required
            rows={2}
            defaultValue={store?.address}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="123 Main Street, City, State, ZIP Code"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            defaultValue={store?.email}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="store@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Manager ID
          </label>
          <input
            type="text"
            name="managerId"
            defaultValue={store?.managerId}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Enter manager ID"
          />
        </div>
      </div>

      {/* Store Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Opening Date
          </label>
          <input
            type="date"
            name="openingDate"
            defaultValue={store?.openingDate}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Operating Hours
          </label>
          <input
            type="text"
            name="operatingHours"
            defaultValue={store?.operatingHours || '9:00 AM - 9:00 PM'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., 9:00 AM - 9:00 PM"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Area (sq ft)
          </label>
          <input
            type="number"
            name="area"
            min="0"
            step="0.01"
            defaultValue={store?.area}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., 1500.50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capacity (units)
          </label>
          <input
            type="number"
            name="capacity"
            min="0"
            defaultValue={store?.capacity}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., 5000"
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
          defaultValue={store?.notes}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          placeholder="Additional notes about this store..."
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
        >
          {store ? 'Update Store' : 'Create Store'}
        </Button>
      </div>
    </form>
  );
};

export default Stores;