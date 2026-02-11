import React, { useState, useEffect } from 'react';
import { Plus, Warehouse, MapPin, Package, Users, Filter, TrendingUp } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import WarehouseForm from '../../components/forms/WarehouseForm';
import { warehouseAPI } from '../../api';
import toast from 'react-hot-toast';

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchWarehouses();
  }, [searchTerm]);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const response = await warehouseAPI.getAll();
      
      // Ensure we always set an array, even if response.data is undefined or not an array
      const data = response?.data || [];
      setWarehouses(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to load warehouses');
      setWarehouses([]); // Reset to empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (warehouse) => {
    setSelectedWarehouse(warehouse);
    setIsModalOpen(true);
  };

  const handleDelete = async (warehouse) => {
    if (window.confirm(`Delete warehouse "${warehouse.name}"? This action cannot be undone.`)) {
      try {
        await warehouseAPI.delete(warehouse.id);
        toast.success('Warehouse deleted successfully');
        fetchWarehouses();
      } catch (error) {
        toast.error('Failed to delete warehouse');
      }
    }
  };

  const handleView = (warehouse) => {
    toast.success(`Viewing warehouse: ${warehouse.name}`);
    // Navigate to warehouse detail/inventory page
  };

  const handleCreate = () => {
    setSelectedWarehouse(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchWarehouses();
  };

  // Calculate warehouse statistics - Fixed with safe array check
  const getWarehouseStats = () => {
    // Ensure warehouses is an array before calling reduce
    if (!Array.isArray(warehouses)) {
      return {
        totalCapacity: 0,
        usedCapacity: 0,
        utilization: '0.0',
        activeWarehouses: 0,
        totalWarehouses: 0,
      };
    }

    const totalCapacity = warehouses.reduce((sum, wh) => sum + (Number(wh.capacity) || 0), 0);
    const usedCapacity = warehouses.reduce((sum, wh) => sum + (Number(wh.currentStock) || 0), 0);
    const utilization = totalCapacity > 0 ? (usedCapacity / totalCapacity) * 100 : 0;
    
    const activeWarehouses = warehouses.filter(wh => wh.status === 'active').length;
    
    return {
      totalCapacity,
      usedCapacity,
      utilization: utilization.toFixed(1),
      activeWarehouses,
      totalWarehouses: warehouses.length,
    };
  };

  const stats = getWarehouseStats();

  // Rest of your component remains the same...
  const columns = [
    // ... (your existing columns definition)
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Warehouses</h1>
          <p className="text-gray-600">Manage storage locations and capacity</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Warehouse
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* ... (your existing stats cards) */}
      </div>

      {/* Warehouses Table */}
      <DataTable
        columns={columns}
        data={warehouses || []} // Add fallback for data prop
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search warehouses by name, code, or location..."
        enableSelection={false}
        actions={['view', 'edit', 'delete']}
        exportOptions={true}
      />

      {/* Warehouse Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}
        size="xl"
      >
        <WarehouseForm
          warehouse={selectedWarehouse}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default Warehouses;