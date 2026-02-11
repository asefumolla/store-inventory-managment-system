// components/categories/CategoryForm.jsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FolderPlus, Upload, X } from 'lucide-react';
import { categoryAPI } from '../../api';
import Button from '../common/Button';
import Input from '../common/Input';
import toast from 'react-hot-toast';

const CategoryForm = ({ category, onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(category?.image || null);
  const [imageFile, setImageFile] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: category || {
      name: '',
      description: '',
      status: 'active',
      parentId: '',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
    },
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image size must be less than 5MB');
        return;
      }
      
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
        toast.error('Only JPEG, PNG, GIF, and WebP images are allowed');
        return;
      }
      
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      console.log('Form data:', data);
      console.log('Image file:', imageFile);

      // Prepare data for API
      let requestData;
      
      if (imageFile) {
        // Use FormData when there's an image
        const formData = new FormData();
        
        // Append all form fields
        formData.append('name', data.name);
        formData.append('description', data.description || '');
        formData.append('status', data.status);
        
        if (data.parentId) formData.append('parentId', data.parentId);
        if (data.metaTitle) formData.append('metaTitle', data.metaTitle);
        if (data.metaDescription) formData.append('metaDescription', data.metaDescription);
        if (data.metaKeywords) formData.append('metaKeywords', data.metaKeywords);
        
        // Append image
        formData.append('image', imageFile);
        
        requestData = formData;
        
        // Log FormData contents for debugging
        console.log('FormData contents:');
        for (let pair of formData.entries()) {
          console.log(pair[0] + ': ', pair[1]);
        }
      } else {
        // Use plain object when no image
        requestData = { ...data };
        // Remove empty fields
        Object.keys(requestData).forEach(key => {
          if (requestData[key] === '' || requestData[key] === undefined) {
            delete requestData[key];
          }
        });
        console.log('JSON data:', requestData);
      }

      let response;
      if (category) {
        response = await categoryAPI.update(category.id, requestData);
        toast.success('Category updated successfully');
      } else {
        response = await categoryAPI.create(requestData);
        toast.success('Category created successfully');
      }

      console.log('API Response:', response);

      if (response.data) {
        onSubmitSuccess();
        reset();
        setImagePreview(null);
        setImageFile(null);
      }
    } catch (error) {
      console.error('Error saving category:', error);
      console.error('Error response:', error.response);
      
      // Display specific error messages
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.data?.errors) {
        // Handle validation errors
        const validationErrors = error.response.data.errors;
        const firstError = Object.values(validationErrors)[0];
        toast.error(firstError[0] || 'Validation failed');
      } else if (error.response?.data) {
        toast.error(error.response.data.error || 'Failed to save category');
      } else {
        toast.error('Failed to save category. Please check your data and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Category Image (Optional)
        </label>
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors">
              {imagePreview ? (
                <>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <div className="text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <span className="text-xs text-gray-500">Click to upload</span>
                </div>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleImageChange}
              id="category-image"
              name="category-image"
              autoComplete="off"
            />
          </div>
          <div className="text-sm text-gray-500">
            <p>Upload category image</p>
            <p>Max size: 5MB</p>
            <p>Recommended: 400x400 pixels</p>
            <p>Formats: JPG, PNG, GIF, WebP</p>
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-2">
            Category Name *
          </label>
          <Input
            id="category-name"
            {...register('name', { 
              required: 'Category name is required',
              minLength: {
                value: 2,
                message: 'Category name must be at least 2 characters'
              },
              maxLength: {
                value: 100,
                message: 'Category name must be less than 100 characters'
              }
            })}
            placeholder="e.g., Electronics"
            error={errors.name?.message}
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="parent-id" className="block text-sm font-medium text-gray-700 mb-2">
            Parent Category (Optional)
          </label>
          <Input
            id="parent-id"
            {...register('parentId')}
            placeholder="Enter parent category ID"
            error={errors.parentId?.message}
            autoComplete="off"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="category-description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="category-description"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Describe this category..."
            {...register('description', {
              maxLength: {
                value: 500,
                message: 'Description must be less than 500 characters'
              }
            })}
            autoComplete="off"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="category-status" className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            id="category-status"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            {...register('status')}
            autoComplete="off"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* SEO Information */}
      <div className="pt-6 border-t">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <FolderPlus className="h-5 w-5 mr-2" />
          SEO Information (Optional)
        </h3>
        
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label htmlFor="meta-title" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Title
            </label>
            <Input
              id="meta-title"
              {...register('metaTitle', {
                maxLength: {
                  value: 60,
                  message: 'Meta title should be less than 60 characters'
                }
              })}
              placeholder="Meta title for search engines"
              error={errors.metaTitle?.message}
              autoComplete="off"
            />
          </div>

          <div>
            <label htmlFor="meta-description" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Description
            </label>
            <textarea
              id="meta-description"
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Meta description for search engines"
              {...register('metaDescription', {
                maxLength: {
                  value: 160,
                  message: 'Meta description should be less than 160 characters'
                }
              })}
              autoComplete="off"
            />
            {errors.metaDescription && (
              <p className="mt-1 text-sm text-red-600">{errors.metaDescription.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="meta-keywords" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Keywords
            </label>
            <Input
              id="meta-keywords"
              {...register('metaKeywords')}
              placeholder="Comma-separated keywords"
              autoComplete="off"
            />
            <p className="mt-1 text-xs text-gray-500">
              Separate keywords with commas (e.g., electronics, gadgets, tech)
            </p>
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
          {category ? 'Update Category' : 'Create Category'}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;