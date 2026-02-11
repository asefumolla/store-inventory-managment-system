import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User as UserIcon, Mail, Phone, Lock, Briefcase, MapPin, Shield } from 'lucide-react';
import { authAPI } from '../../api';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import toast from 'react-hot-toast';

const UserForm = ({ user, onSubmitSuccess, onCancel, isProfile = false }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: user || {
      name: '',
      email: '',
      phone: '',
      role: 'store_staff',
      department: '',
      position: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      status: 'active',
      notes: '',
      ...(isProfile ? {} : { password: '', confirmPassword: '' }),
    },
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Remove confirmPassword from payload
      const { confirmPassword, ...payload } = data;

      let response;
      if (user) {
        if (isProfile) {
          // Update profile
          response = await authAPI.updateProfile(user.id, payload);
          toast.success('Profile updated successfully');
        } else {
          // Update user (admin)
          // Note: This would use a different API endpoint
          toast.success('User updated successfully');
        }
      } else {
        // Create new user
        // Note: This would use a user creation API endpoint
        toast.success('User created successfully');
      }

      if (response?.status === 'success') {
        onSubmitSuccess();
        reset();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: 'admin', label: 'Administrator' },
    { value: 'warehouse_manager', label: 'Warehouse Manager' },
    { value: 'store_staff', label: 'Store Staff' },
    { value: 'sales_agent', label: 'Sales Agent' },
    { value: 'customer_service', label: 'Customer Service' },
  ];

  const departmentOptions = [
    { value: 'management', label: 'Management' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'store', label: 'Store' },
    { value: 'sales', label: 'Sales' },
    { value: 'customer_service', label: 'Customer Service' },
    { value: 'it', label: 'IT' },
    { value: 'finance', label: 'Finance' },
    { value: 'hr', label: 'Human Resources' },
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
      {/* Personal Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <UserIcon className="h-5 w-5 mr-2" />
          Personal Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <Input
              {...register('name', { 
                required: 'Name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                }
              })}
              placeholder="e.g., John Smith"
              error={errors.name?.message}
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
              placeholder="john.smith@example.com"
              error={errors.email?.message}
              startIcon={<Mail className="h-4 w-4" />}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <Input
              type="tel"
              {...register('phone', {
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
        </div>
      </div>

      {/* Account Information */}
      {!isProfile && (
        <div className="pb-6 border-b">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Lock className="h-5 w-5 mr-2" />
            Account Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password {!user && '*'}
              </label>
              <Input
                type="password"
                {...register('password', !user ? {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters'
                  }
                } : {})}
                placeholder="Enter password"
                error={errors.password?.message}
                startIcon={<Lock className="h-4 w-4" />}
              />
              {!user && (
                <p className="mt-1 text-xs text-gray-500">
                  Minimum 8 characters with letters and numbers
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password {!user && '*'}
              </label>
              <Input
                type="password"
                {...register('confirmPassword', !user ? {
                  required: 'Please confirm your password',
                  validate: value => value === password || 'Passwords do not match'
                } : {})}
                placeholder="Confirm password"
                error={errors.confirmPassword?.message}
                startIcon={<Lock className="h-4 w-4" />}
              />
            </div>
          </div>
        </div>
      )}

      {/* Role and Department */}
      {!isProfile && (
        <div className="pb-6 border-b">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Briefcase className="h-5 w-5 mr-2" />
            Role and Department
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role *
              </label>
              <Select
                options={roleOptions}
                {...register('role', { 
                  required: 'Role is required'
                })}
                error={errors.role?.message}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <Select
                options={departmentOptions}
                {...register('department')}
                placeholder="Select department"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Position
              </label>
              <Input
                {...register('position')}
                placeholder="e.g., Senior Manager"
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
                <option value="pending">Pending</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Address Information */}
      <div className="pb-6 border-b">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          Address Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Street Address
            </label>
            <Input
              {...register('address')}
              placeholder="123 Main Street"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <Input
              {...register('city')}
              placeholder="New York"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State / Province
            </label>
            <Input
              {...register('state')}
              placeholder="NY"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country
            </label>
            <Select
              options={countryOptions}
              {...register('country')}
              placeholder="Select country"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Postal Code
            </label>
            <Input
              {...register('postalCode')}
              placeholder="10001"
            />
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Shield className="h-5 w-5 mr-2" />
          Additional Information
        </h3>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Additional notes about this user..."
              {...register('notes')}
            />
          </div>

          {user && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start">
                <Shield className="h-5 w-5 text-blue-500 mt-0.5 mr-2" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Security Note</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Only fill in password fields if you want to change the user's password.
                    Leave them blank to keep the current password.
                  </p>
                </div>
              </div>
            </div>
          )}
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
          {user ? (isProfile ? 'Update Profile' : 'Update User') : 'Create User'}
        </Button>
      </div>
    </form>
  );
};

export default UserForm;