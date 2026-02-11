import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Warehouse as WarehouseIcon, MapPin, Phone, User, Shield } from 'lucide-react';
import { warehouseAPI } from '../../api';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import toast from 'react-hot-toast';

const WarehouseForm = ({ warehouse, onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: warehouse || {
      name: '',
      code: '',
      type: 'main',
      managerId: '',
      phone: '',
      email: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      capacity: '',
      area: '',
      status: 'active',
      securityLevel: 'standard',
      operatingHours: '24/7',
      notes: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Convert numeric fields
      const payload = {
        ...data,
        capacity: data.capacity ? parseInt(data.capacity) : null,
        area: data.area ? parseFloat(data.area) : null,
      };

      let response;
      if (warehouse) {
        response = await warehouseAPI.update(warehouse.id, payload);
        toast.success('Warehouse updated successfully');
      } else {
        response = await warehouseAPI.create(payload);
        toast.success('Warehouse created successfully');
      }

      if (response.status === 'success') {
        onSubmitSuccess();
        reset();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save warehouse');
    } finally {
      setLoading(false);
    }
  };

  const warehouseTypeOptions = [
    { value: 'main', label: 'Main Warehouse' },
    { value: 'regional', label: 'Regional Warehouse' },
    { value: 'distribution', label: 'Distribution Center' },
    { value: 'cold_storage', label: 'Cold Storage' },
    { value: 'bonded', label: 'Bonded Warehouse' },
    { value: 'fulfillment', label: 'Fulfillment Center' },
  ];

  const securityLevelOptions = [
    { value: 'standard', label: 'Standard' },
    { value: 'high', label: 'High Security' },
    { value: 'maximum', label: 'Maximum Security' },
  ];

  const operatingHoursOptions = [
    { value: '24/7', label: '24/7 Operation' },
    { value: 'business_hours', label: 'Business Hours (9AM-5PM)' },
    { value: 'shift_based', label: 'Shift Based' },
    { value: 'weekdays_only', label: 'Weekdays Only' },
  ];

  const countryOptions = [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'JP', label: 'Japan' },
    { value: 'CN', label: 'China' },
    { value: 'IN', label: 'India' },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <WarehouseIcon className="h-5 w-5 mr-2" />
          Basic Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Warehouse Name *
            </label>
            <Input
              {...register('name', { 
                required: 'Warehouse name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                }
              })}
              placeholder="e.g., Main Warehouse"
              error={errors.name?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Warehouse Code *
            </label>
            <Input
              {...register('code', { 
                required: 'Warehouse code is required',
                pattern: {
                  value: /^[A-Z0-9-]+$/,
                  message: 'Code must contain only uppercase letters, numbers, and hyphens'
                }
              })}
              placeholder="e.g., WH-001"
              error={errors.code?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Warehouse Type *
            </label>
            <Select
              options={warehouseTypeOptions}
              {...register('type', { 
                required: 'Warehouse type is required'
              })}
              error={errors.type?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              {...register('status')}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Under Maintenance</option>
              <option value="full">Full Capacity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Phone className="h-5 w-5 mr-2" />
          Contact Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <Input
              type="tel"
              {...register('phone')}
              placeholder="+1 (555) 123-4567"
              startIcon={<Phone className="h-4 w-4" />}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <Input
              type="email"
              {...register('email', {
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address'
                }
              })}
              placeholder="warehouse@example.com"
              error={errors.email?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Warehouse Manager ID
            </label>
            <Input
              {...register('managerId')}
              placeholder="Enter manager ID"
              startIcon={<User className="h-4 w-4" />}
            />
          </div>
        </div>
      </div>

      {/* Location Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          Location Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Street Address *
            </label>
            <Input
              {...register('address', { 
                required: 'Address is required'
              })}
              placeholder="123 Industrial Blvd"
              error={errors.address?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City *
            </label>
            <Input
              {...register('city', { 
                required: 'City is required'
              })}
              placeholder="Chicago"
              error={errors.city?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State / Province *
            </label>
            <Input
              {...register('state', { 
                required: 'State is required'
              })}
              placeholder="IL"
              error={errors.state?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country *
            </label>
            <Select
              options={countryOptions}
              {...register('country', { 
                required: 'Country is required'
              })}
              error={errors.country?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Postal Code *
            </label>
            <Input
              {...register('postalCode', { 
                required: 'Postal code is required'
              })}
              placeholder="60601"
              error={errors.postalCode?.message}
            />
          </div>
        </div>
      </div>

      {/* Capacity and Specifications */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Capacity and Specifications
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Storage Capacity (units)
            </label>
            <Input
              type="number"
              min="0"
              {...register('capacity', {
                min: {
                  value: 0,
                  message: 'Capacity must be positive'
                }
              })}
              placeholder="e.g., 10000"
              error={errors.capacity?.message}
            />
            <p className="mt-1 text-xs text-gray-500">Total storage capacity in units</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Area (sq ft)
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              {...register('area', {
                min: {
                  value: 0,
                  message: 'Area must be positive'
                }
              })}
              placeholder="e.g., 5000.50"
              error={errors.area?.message}
            />
            <p className="mt-1 text-xs text-gray-500">Total area in square feet</p>
          </div>
        </div>
      </div>

      {/* Security and Operations */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Shield className="h-5 w-5 mr-2" />
          Security and Operations
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Security Level
            </label>
            <Select
              options={securityLevelOptions}
              {...register('securityLevel')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Operating Hours
            </label>
            <Select
              options={operatingHoursOptions}
              {...register('operatingHours')}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Additional notes about this warehouse..."
              {...register('notes')}
            />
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
        >
          {warehouse ? 'Update Warehouse' : 'Create Warehouse'}
        </Button>
      </div>
    </form>
  );
};

export default WarehouseForm;