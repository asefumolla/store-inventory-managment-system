// components/requests/RequestForm.jsx
import React, { useState, useEffect } from 'react';
import { requestAPI, productAPI, storeAPI } from '../../api';
import Button from '../Button';
import { InputField, SelectField, TextAreaField } from '../forms/InputField';
import toast from 'react-hot-toast';

const RequestForm = ({ request, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    productId: '',
    storeId: '',
    quantity: '',
    notes: '',
    urgency: 'normal'
  });
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
    if (request) {
      setFormData({
        productId: request.productId || '',
        storeId: request.storeId || '',
        quantity: request.quantity || '',
        notes: request.notes || '',
        urgency: request.urgency || 'normal'
      });
    }
  }, [request]);

  const fetchData = async () => {
    try {
      const [productsRes, storesRes] = await Promise.all([
        productAPI.getAll(),
        storeAPI.getAll()
      ]);
      
      setProducts(productsRes.data || productsRes);
      setStores(storesRes.data || storesRes);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.productId) newErrors.productId = 'Product is required';
    if (!formData.storeId) newErrors.storeId = 'Store is required';
    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = 'Valid quantity is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);
    try {
      if (request) {
        await requestAPI.update(request.id, formData);
        toast.success('Request updated successfully');
      } else {
        await requestAPI.create(formData);
        toast.success('Request created successfully');
      }
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save request');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const urgencyOptions = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  const productOptions = products.map(product => ({
    value: product.id,
    label: `${product.name} (${product.code || product.sku || ''})`
  }));

  const storeOptions = stores.map(store => ({
    value: store.id,
    label: store.name || store.branchName
  }));

  return (
    <form onSubmit={handleSubmit} className="request-form">
      <div className="form-row">
        <SelectField
          label="Product"
          name="productId"
          value={formData.productId}
          onChange={handleChange}
          options={productOptions}
          error={errors.productId}
          required
          disabled={!!request} // Can't change product after creation
        />
        
        <SelectField
          label="Store"
          name="storeId"
          value={formData.storeId}
          onChange={handleChange}
          options={storeOptions}
          error={errors.storeId}
          required
          disabled={!!request}
        />
      </div>

      <div className="form-row">
        <InputField
          label="Quantity"
          name="quantity"
          type="number"
          value={formData.quantity}
          onChange={handleChange}
          error={errors.quantity}
          required
          min="1"
          placeholder="Enter quantity"
        />
        
        <SelectField
          label="Urgency Level"
          name="urgency"
          value={formData.urgency}
          onChange={handleChange}
          options={urgencyOptions}
          required
        />
      </div>

      <TextAreaField
        label="Notes (Optional)"
        name="notes"
        value={formData.notes}
        onChange={handleChange}
        placeholder="Additional information about this request..."
        rows={3}
      />

      <div className="form-actions">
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
          disabled={loading}
        >
          {request ? 'Update Request' : 'Create Request'}
        </Button>
      </div>
    </form>
  );
};

export default RequestForm;


