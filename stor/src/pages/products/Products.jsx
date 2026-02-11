import React, { useState, useEffect } from 'react';
import { Plus, Filter, Download, Eye } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import ProductForm from '../../components/forms/ProductForm';
import { productAPI, categoryAPI } from '../../api';
import toast from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [searchTerm]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let response;
      
      if (searchTerm) {
        response = await productAPI.search(searchTerm);
      } else {
        response = await productAPI.getAll();
      }
      
      // Handle response data
      let productsData = [];
      if (response.data) {
        productsData = response.data;
      } else if (Array.isArray(response)) {
        productsData = response;
      }
      
      setProducts(productsData);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error(error.message || 'Failed to load products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      
      let categoriesData = [];
      if (response.data) {
        categoriesData = response.data;
      } else if (Array.isArray(response)) {
        categoriesData = response;
      }
      
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
      setCategories([]);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (product) => {
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      try {
        await productAPI.delete(product._id || product.id);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error(error.message || 'Failed to delete product');
      }
    }
  };

  const handleView = (product) => {
    toast.success(`Viewing ${product.name}`);
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchProducts();
  };

  const columns = [
    {
      key: 'image',
      header: 'Image',
      render: (product) => (
        <img
          src={product.image || 'https://via.placeholder.com/40'}
          alt={product.name}
          className="w-10 h-10 rounded-lg object-cover"
        />
      ),
    },
    {
      key: 'name',
      header: 'Product Name',
      render: (product) => (
        <div>
          <p className="font-medium text-gray-900">{product.name}</p>
          <p className="text-sm text-gray-500">{product.sku || product.code}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (product) => {
        const categoryName = product.category?.name || 
                           product.categoryName || 
                           'Uncategorized';
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            {categoryName}
          </span>
        );
      },
    },
    {
      key: 'price',
      header: 'Price',
      render: (product) => (
        <span className="font-semibold text-gray-900">
          ${parseFloat(product.price || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (product) => (
        <div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            product.stock < (product.minStock || 10)
              ? 'bg-red-100 text-red-800'
              : 'bg-green-100 text-green-800'
          }`}>
            {product.stock || 0} units
          </span>
          {product.stock < (product.minStock || 10) && (
            <p className="text-xs text-red-600 mt-1">Low Stock</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (product) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          product.status === 'active'
            ? 'bg-green-100 text-green-800'
            : product.status === 'inactive'
            ? 'bg-gray-100 text-gray-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {product.status || 'inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your product inventory</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Products Table */}
      <DataTable
        columns={columns}
        data={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search products by name or SKU..."
      />

      {/* Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedProduct ? 'Edit Product' : 'Add New Product'}
        size="xl"
      >
        <ProductForm
          product={selectedProduct}
          categories={categories}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default Products;