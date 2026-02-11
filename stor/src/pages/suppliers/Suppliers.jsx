import React, { useState, useEffect } from 'react';
import { Plus, Building2, Phone, Mail, MapPin, Users, Filter } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import SupplierForm from '../../components/forms/SupplierForm';
import { supplierAPI } from '../../api';
import toast from 'react-hot-toast';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);

  useEffect(() => {
    fetchSuppliers();
  }, []); // Removed searchTerm dependency

  // Filter suppliers based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredSuppliers(suppliers);
    } else {
      const filtered = suppliers.filter(supplier =>
        supplier.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.phone?.includes(searchTerm)
      );
      setFilteredSuppliers(filtered);
    }
  }, [searchTerm, suppliers]);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const response = await supplierAPI.getAll();
      
      // Handle different API response structures
      let suppliersData = [];
      
      if (Array.isArray(response.data)) {
        suppliersData = response.data;
      } else if (Array.isArray(response)) {
        suppliersData = response;
      } else if (response?.data?.suppliers) {
        suppliersData = response.data.suppliers;
      } else if (response?.suppliers) {
        suppliersData = response.suppliers;
      }
      
      // Ensure all suppliers have required fields
      const processedSuppliers = suppliersData.map(supplier => ({
        id: supplier.id || supplier._id || Math.random().toString(36).substr(2, 9),
        name: supplier.name || '',
        contactPerson: supplier.contactPerson || supplier.contact_person || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        city: supplier.city || '',
        state: supplier.state || '',
        country: supplier.country || '',
        postalCode: supplier.postalCode || supplier.postal_code || '',
        website: supplier.website || '',
        taxId: supplier.taxId || supplier.tax_id || '',
        paymentTerms: supplier.paymentTerms || supplier.payment_terms || 'net_30',
        status: supplier.status || 'active',
        notes: supplier.notes || '',
        products: Array.isArray(supplier.products) ? supplier.products : []
      }));
      
      setSuppliers(processedSuppliers);
      setFilteredSuppliers(processedSuppliers);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      toast.error('Failed to load suppliers');
      setSuppliers([]);
      setFilteredSuppliers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (supplier) => {
    setSelectedSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleDelete = async (supplier) => {
    if (window.confirm(`Delete supplier "${supplier.name}"? This will also remove all associated products.`)) {
      try {
        await supplierAPI.delete(supplier.id);
        toast.success('Supplier deleted successfully');
        fetchSuppliers();
      } catch (error) {
        toast.error('Failed to delete supplier');
      }
    }
  };

  const handleView = (supplier) => {
    toast.success(`Viewing supplier: ${supplier.name}`);
    // Navigate to supplier detail page or show details in modal
    console.log('View supplier:', supplier);
  };

  const handleCreate = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchSuppliers();
  };

  const columns = [
    {
      key: 'name',
      header: 'Supplier',
      render: (supplier) => (
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-900">{supplier.name}</p>
            <p className="text-sm text-gray-500">{supplier.contactPerson}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact Information',
      render: (supplier) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <Mail className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-gray-700 truncate" title={supplier.email}>
              {supplier.email}
            </span>
          </div>
          <div className="flex items-center text-sm">
            <Phone className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-gray-700">{supplier.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (supplier) => (
        <div className="flex items-center text-sm">
          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-700 truncate" title={`${supplier.city}, ${supplier.country}`}>
            {supplier.city}, {supplier.country}
          </span>
        </div>
      ),
    },
    {
      key: 'products',
      header: 'Products',
      render: (supplier) => (
        <div className="flex items-center">
          <Users className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-sm font-medium text-gray-900">
            {(supplier.products?.length || 0)} products
          </span>
        </div>
      ),
    },
    {
      key: 'paymentTerms',
      header: 'Payment Terms',
      render: (supplier) => {
        const paymentTerm = supplier.paymentTerms || 'net_30';
        const formattedTerm = paymentTerm
          .replace(/_/g, ' ')
          .replace(/\b\w/g, l => l.toUpperCase());
        
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            {formattedTerm}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (supplier) => {
        const status = supplier.status || 'active';
        let bgColor, textColor;
        
        switch (status) {
          case 'active':
            bgColor = 'bg-green-100';
            textColor = 'text-green-800';
            break;
          case 'pending':
            bgColor = 'bg-yellow-100';
            textColor = 'text-yellow-800';
            break;
          case 'suspended':
            bgColor = 'bg-red-100';
            textColor = 'text-red-800';
            break;
          default:
            bgColor = 'bg-gray-100';
            textColor = 'text-gray-800';
        }
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        );
      },
    },
  ];

  // Safe calculation functions
  const getActiveSuppliersCount = () => {
    if (!Array.isArray(suppliers)) return 0;
    return suppliers.filter(s => s.status === 'active').length;
  };

  const getPendingSuppliersCount = () => {
    if (!Array.isArray(suppliers)) return 0;
    return suppliers.filter(s => s.status === 'pending').length;
  };

  const getUniqueCountriesCount = () => {
    if (!Array.isArray(suppliers)) return 0;
    const countries = suppliers.map(s => s.country).filter(Boolean);
    return [...new Set(countries)].length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
          <p className="text-gray-600">Manage your suppliers and vendors</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Supplier
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(suppliers) ? suppliers.length : 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">
                {getActiveSuppliersCount()}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Phone className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending Approval</p>
              <p className="text-2xl font-bold text-gray-900">
                {getPendingSuppliersCount()}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Countries</p>
              <p className="text-2xl font-bold text-gray-900">
                {getUniqueCountriesCount()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Suppliers Table - UPDATED WITH CORRECT PROPS */}
      <DataTable
        columns={columns}
        data={filteredSuppliers}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search suppliers by name, email, or location..."
        // These custom props will now be added as data-* attributes
        enableSelection={false}
        exportOptions={true}
      />

      {/* Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedSupplier ? 'Edit Supplier' : 'Add New Supplier'}
        size="xl"
      >
        <SupplierForm
          supplier={selectedSupplier}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default Suppliers;