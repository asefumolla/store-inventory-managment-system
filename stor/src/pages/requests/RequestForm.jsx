// src/pages/requests/RequestForm.jsx
import React, { useState, useEffect } from 'react';
import { Package, Store, AlertCircle, Info, User, Calendar } from 'lucide-react';
import Button from '../../components/common/Button';
import { requestAPI, productAPI, storeAPI } from '../../api';
import toast from 'react-hot-toast';

const RequestForm = ({ request, onSubmitSuccess, onCancel, user }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [formData, setFormData] = useState({
    productId: '',
    storeId: '',
    quantity: '',
    urgency: 'normal',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const [productsResponse, storesResponse] = await Promise.all([
        productAPI.getAll(),
        storeAPI.getAll()
      ]);
      
      // Handle different response structures
      const productsData = Array.isArray(productsResponse?.data) 
        ? productsResponse.data 
        : productsResponse?.data?.products || productsResponse?.data?.data || [];
      
      const storesData = Array.isArray(storesResponse?.data)
        ? storesResponse.data
        : storesResponse?.data?.stores || storesResponse?.data?.data || [];
      
      setProducts(productsData);
      setStores(storesData);
      
      if (request) {
        setFormData({
          productId: request.productId || '',
          storeId: request.storeId || '',
          quantity: request.quantity || '',
          urgency: request.urgency || 'normal',
          notes: request.notes || '',
        });
      }
    } catch (error) {
      console.error('Error loading form data:', error);
      toast.error('Failed to load form data');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.productId) newErrors.productId = 'Please select a product';
    if (!formData.storeId) newErrors.storeId = 'Please select a store';
    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = 'Please enter a valid quantity';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 0 : value
    }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        ...formData,
        quantity: parseInt(formData.quantity),
        requesterId: user?.id || user?._id,
        requesterName: user?.name,
        requesterRole: user?.role,
      };

      let result;
      if (request) {
        result = await requestAPI.update(request.id, requestData);
      } else {
        result = await requestAPI.create(requestData);
      }

      if (result?.data?.success || result?.success) {
        onSubmitSuccess();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to save request');
    } finally {
      setLoading(false);
    }
  };

  const urgencyOptions = [
    { value: 'low', label: 'Low Priority', color: 'text-green-600', bg: 'bg-green-50' },
    { value: 'normal', label: 'Normal Priority', color: 'text-blue-600', bg: 'bg-blue-50' },
    { value: 'high', label: 'High Priority', color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { value: 'critical', label: 'Critical', color: 'text-red-600', bg: 'bg-red-50' },
  ];

  const selectedProduct = products.find(p => p.id === formData.productId || p._id === formData.productId);
  const selectedStore = stores.find(s => s.id === formData.storeId || s._id === formData.storeId);
  const selectedUrgency = urgencyOptions.find(u => u.value === formData.urgency);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Requester Info */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center">
          <User className="h-5 w-5 text-gray-400 mr-3" />
          <div>
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Product Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Product *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Package className="h-5 w-5 text-gray-400" />
          </div>
          <select
            name="productId"
            value={formData.productId}
            onChange={handleChange}
            className={`w-full pl-10 pr-3 py-2 border ${errors.productId ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none`}
            required
            disabled={request?.status && request.status !== 'pending'}
          >
            <option value="">Select a product</option>
            {products.map(product => (
              <option key={product.id || product._id} value={product.id || product._id}>
                {product.name} {product.code ? `(${product.code})` : ''} - Stock: {product.stock || 0}
              </option>
            ))}
          </select>
        </div>
        {errors.productId && (
          <p className="mt-1 text-sm text-red-600">{errors.productId}</p>
        )}
        {selectedProduct && (
          <div className="mt-2 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              <span className="font-medium">Current Stock:</span> {selectedProduct.stock || 0} units
            </p>
          </div>
        )}
      </div>

      {/* Store Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Store *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Store className="h-5 w-5 text-gray-400" />
          </div>
          <select
            name="storeId"
            value={formData.storeId}
            onChange={handleChange}
            className={`w-full pl-10 pr-3 py-2 border ${errors.storeId ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none`}
            required
            disabled={request?.status && request.status !== 'pending'}
          >
            <option value="">Select a store</option>
            {stores.map(store => (
              <option key={store.id || store._id} value={store.id || store._id}>
                {store.name} - {store.location}
              </option>
            ))}
          </select>
        </div>
        {errors.storeId && (
          <p className="mt-1 text-sm text-red-600">{errors.storeId}</p>
        )}
        {selectedStore && (
          <div className="mt-2 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-700">
              <span className="font-medium">Store Location:</span> {selectedStore.location}
            </p>
            {selectedStore.contact && (
              <p className="text-sm text-green-700 mt-1">
                <span className="font-medium">Contact:</span> {selectedStore.contact}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Quantity and Urgency */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Quantity *
          </label>
          <input
            type="number"
            name="quantity"
            min="1"
            max={selectedProduct?.stock || 1000}
            value={formData.quantity}
            onChange={handleChange}
            className={`w-full px-3 py-2 border ${errors.quantity ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none`}
            required
          />
          {errors.quantity && (
            <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
          )}
          {selectedProduct && (
            <p className="mt-1 text-xs text-gray-500">
              Available: {selectedProduct.stock || 0} units
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Urgency Level
          </label>
          <select
            name="urgency"
            value={formData.urgency}
            onChange={handleChange}
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${selectedUrgency?.bg}`}
          >
            {urgencyOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {selectedUrgency && (
            <p className={`mt-1 text-sm font-medium ${selectedUrgency.color}`}>
              {selectedUrgency.label}
            </p>
          )}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes (Optional)
        </label>
        <textarea
          name="notes"
          rows={3}
          value={formData.notes}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          placeholder="Additional information about this request (e.g., special requirements, deadlines, etc.)"
        />
      </div>

      {/* Information Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <Info className="h-5 w-5 text-blue-400 mr-3 flex-shrink-0" />
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-2">Request Information</p>
            <ul className="space-y-1">
              <li className="flex items-start">
                <Calendar className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                <span>Request date: {new Date().toLocaleDateString()}</span>
              </li>
              <li className="flex items-start">
                <AlertCircle className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                <span>Request will be submitted for approval</span>
              </li>
              <li className="flex items-start">
                <User className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                <span>You can track the status in your requests</span>
              </li>
              {selectedUrgency?.value !== 'normal' && (
                <li className="flex items-start">
                  <AlertCircle className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{selectedUrgency?.label} requests will be prioritized</span>
                </li>
              )}
              {request && (
                <li className="flex items-start">
                  <Info className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Current status: <span className="font-medium capitalize">{request.status}</span></span>
                </li>
              )}
            </ul>
          </div>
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
          disabled={!formData.productId || !formData.storeId || !formData.quantity}
        >
          {request ? 'Update Request' : 'Submit Request'}
        </Button>
      </div>
    </form>
  );
};

export default RequestForm