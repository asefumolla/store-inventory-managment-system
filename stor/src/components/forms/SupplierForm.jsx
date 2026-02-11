import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, Mail, Phone, MapPin, Globe, User } from 'lucide-react';
import { supplierAPI } from '../../api';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import toast from 'react-hot-toast';

const SupplierForm = ({ supplier, onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: supplier || {
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      website: '',
      taxId: '',
      paymentTerms: 'net_30',
      status: 'active',
      notes: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      let response;
      if (supplier) {
        response = await supplierAPI.update(supplier.id, data);
        toast.success('Supplier updated successfully');
      } else {
        response = await supplierAPI.create(data);
        toast.success('Supplier created successfully');
      }

      if (response.status === 'success') {
        onSubmitSuccess();
        reset();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save supplier');
    } finally {
      setLoading(false);
    }
  };

  const paymentTermsOptions = [
    { value: 'net_15', label: 'Net 15 Days' },
    { value: 'net_30', label: 'Net 30 Days' },
    { value: 'net_45', label: 'Net 45 Days' },
    { value: 'net_60', label: 'Net 60 Days' },
    { value: 'due_on_receipt', label: 'Due on Receipt' },
    { value: 'prepaid', label: 'Prepaid' },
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
      {/* Company Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Building2 className="h-5 w-5 mr-2" />
          Company Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supplier Name *
            </label>
            <Input
              {...register('name', { 
                required: 'Supplier name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                }
              })}
              placeholder="e.g., Tech Supplies Inc."
              error={errors.name?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tax ID / VAT Number
            </label>
            <Input
              {...register('taxId')}
              placeholder="e.g., 123-45-6789"
            />
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Contact Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Person *
            </label>
            <Input
              {...register('contactPerson', { 
                required: 'Contact person is required'
              })}
              placeholder="e.g., John Smith"
              error={errors.contactPerson?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <Input
              type="email"
              {...register('email', { 
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address'
                }
              })}
              placeholder="contact@example.com"
              error={errors.email?.message}
              startIcon={<Mail className="h-4 w-4" />}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <Input
              type="tel"
              {...register('phone', { 
                required: 'Phone number is required',
                pattern: {
                  value: /^[\+]?[1-9][\d]{0,15}$/,
                  message: 'Please enter a valid phone number'
                }
              })}
              placeholder="+1 (555) 123-4567"
              error={errors.phone?.message}
              startIcon={<Phone className="h-4 w-4" />}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website
            </label>
            <Input
              type="url"
              {...register('website')}
              placeholder="https://example.com"
              startIcon={<Globe className="h-4 w-4" />}
            />
          </div>
        </div>
      </div>

      {/* Address Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          Address Information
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
              placeholder="123 Main Street"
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
              placeholder="New York"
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
              placeholder="NY"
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
              placeholder="Select country"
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
              placeholder="10001"
              error={errors.postalCode?.message}
            />
          </div>
        </div>
      </div>

      {/* Business Settings */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Business Settings
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Terms
            </label>
            <Select
              options={paymentTermsOptions}
              {...register('paymentTerms')}
              defaultValue="net_30"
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
              <option value="pending">Pending Approval</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Additional notes about this supplier..."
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
          {supplier ? 'Update Supplier' : 'Create Supplier'}
        </Button>
      </div>
    </form>
  );
};

export default SupplierForm;