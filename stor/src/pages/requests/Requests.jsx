// src/pages/requests/Requests.jsx
import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Plus, 
  Filter, 
  Eye, 
  Edit2, 
  CheckCircle, 
  XCircle,
  Clock,
  Truck,
  Package,
  Calendar,
  Search,
  Store,
  AlertCircle,
  CheckSquare,
  XSquare,
  RefreshCw
} from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import RequestForm from './RequestForm';
import RequestDetail from './RequestDetail';
import { requestAPI, productAPI, storeAPI } from '../../api';
import toast from 'react-hot-toast';

const Requests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    unseen: 0
  });
  
  // Get user from localStorage
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  });
  
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async (search = '') => {
    try {
      setLoading(true);
      let response;
      
      if (search) {
        response = await requestAPI.search(search);
      } else {
        response = await requestAPI.getAll();
      }
      
      // Check if response.data is an array
      let requestsData = [];
      if (response && response.data) {
        if (Array.isArray(response.data)) {
          requestsData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          requestsData = response.data.data;
        } else if (response.data.requests && Array.isArray(response.data.requests)) {
          requestsData = response.data.requests;
        }
      }
      
      setRequests(requestsData);
      
      // Calculate stats
      calculateStats(requestsData);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to fetch requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (requestsData) => {
    const stats = {
      total: requestsData.length,
      pending: 0,
      approved: 0,
      rejected: 0,
      unseen: 0
    };
    
    requestsData.forEach(request => {
      const status = request.status?.toLowerCase();
      if (status === 'pending') stats.pending++;
      if (status === 'approved') stats.approved++;
      if (status === 'rejected') stats.rejected++;
      if (!request.isSeen && user.role !== 'store_staff') stats.unseen++;
    });
    
    setStats(stats);
  };

  const markAsSeen = async (id) => {
    try {
      await requestAPI.markAsSeen(id);
      // Update local state
      setRequests(prev => prev.map(req => 
        req.id === id ? { ...req, isSeen: true } : req
      ));
    } catch (error) {
      console.error('Error marking as seen:', error);
    }
  };

  const updateRequest = async (id, data) => {
    try {
      const response = await requestAPI.update(id, data);
      toast.success('Request updated successfully');
      return response.data;
    } catch (error) {
      console.error('Error updating request:', error);
      toast.error('Failed to update request');
      throw error;
    }
  };

  const deleteRequest = async (id) => {
    try {
      const response = await requestAPI.delete(id);
      toast.success('Request deleted successfully');
      return response.data;
    } catch (error) {
      console.error('Error deleting request:', error);
      toast.error('Failed to delete request');
      throw error;
    }
  };

  const handleSearch = () => {
    fetchRequests(searchTerm);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    fetchRequests();
  };

  const handleCreate = () => {
    setSelectedRequest(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (request) => {
    setSelectedRequest(request);
    setIsFormModalOpen(true);
  };

  const handleView = (request) => {
    setSelectedRequest(request);
    setIsDetailModalOpen(true);
    
    // Mark as seen if not already
    if (!request.isSeen && user.role !== 'store_staff') {
      markAsSeen(request.id);
    }
  };

  const handleStatusUpdate = async (status) => {
    if (!selectedRequest) return;
    
    try {
      await updateRequest(selectedRequest.id, { status });
      toast.success(`Request ${status} successfully`);
      fetchRequests();
      setIsDetailModalOpen(false);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      try {
        const result = await deleteRequest(id);
        if (result?.success) {
          toast.success('Request deleted successfully');
          fetchRequests();
        }
      } catch (error) {
        toast.error('Failed to delete request');
      }
    }
  };

  const filteredRequests = requests.filter(request => {
    if (statusFilter === 'all') return true;
    return request.status === statusFilter;
  });

  const getActions = (request) => {
    const baseActions = [
      {
        name: 'view',
        icon: Eye,
        label: 'View Details',
        onClick: () => handleView(request),
        variant: 'outline',
      },
    ];

    // Only allow edit for pending requests and if user is requester or admin
    if (request.status === 'pending' && 
        (user.role === 'admin' || request.requesterId === user.id)) {
      baseActions.push({
        name: 'edit',
        icon: Edit2,
        label: 'Edit',
        onClick: () => handleEdit(request),
        variant: 'outline',
      });
    }

    // Status update actions for admins and warehouse managers
    if (['admin', 'warehouse_manager'].includes(user.role)) {
      if (request.status === 'pending') {
        baseActions.push({
          name: 'approve',
          icon: CheckSquare,
          label: 'Approve',
          onClick: () => handleStatusUpdate('approved'),
          variant: 'success',
        });
        baseActions.push({
          name: 'reject',
          icon: XSquare,
          label: 'Reject',
          onClick: () => handleStatusUpdate('rejected'),
          variant: 'danger',
        });
      } else if (request.status === 'approved') {
        baseActions.push({
          name: 'process',
          icon: Truck,
          label: 'Mark as Processing',
          onClick: () => handleStatusUpdate('processing'),
          variant: 'primary',
        });
      } else if (request.status === 'processing') {
        baseActions.push({
          name: 'complete',
          icon: CheckCircle,
          label: 'Complete',
          onClick: () => handleStatusUpdate('completed'),
          variant: 'success',
        });
      }
    }

    // Delete action for admins and request creators
    if (user.role === 'admin' || request.requesterId === user.id) {
      baseActions.push({
        name: 'delete',
        icon: XCircle,
        label: 'Delete',
        onClick: () => handleDelete(request.id),
        variant: 'danger',
      });
    }

    return baseActions;
  };

  const handleFormSubmitSuccess = () => {
    setIsFormModalOpen(false);
    fetchRequests();
  };

  return (
    <div className="space-y-6">
      {/* Header - KEEP the New Request button here */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Requests</h1>
          <p className="text-gray-600">Manage product requests from stores</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => fetchRequests()}
            loading={loading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Request
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ClipboardList className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              {stats.unseen > 0 && user.role !== 'store_staff' && (
                <p className="text-sm text-red-600 mt-1">
                  {stats.unseen} unseen
                </p>
              )}
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Search by product, store, or ID..."
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Search Button */}
          <div>
            <Button 
              variant="primary" 
              className="w-full"
              onClick={handleSearch}
              loading={loading}
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm ? 'Try a different search term or clear the search' : 'No requests available'}
            </p>
            {searchTerm && (
              <Button variant="outline" onClick={handleClearSearch}>
                Clear Search
              </Button>
            )}
            {/* REMOVED the second Create Request button from empty state */}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Request
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Requester
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ClipboardList className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="font-medium text-gray-900">
                            REQ-{String(request.id || '').padStart(4, '0')}
                          </p>
                          <p className="text-sm text-gray-500">
                            {request.productName || 'Unknown Product'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Package className="h-4 w-4 text-gray-400 mr-2" />
                          <span>{request.quantity || 0} units</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Store className="h-4 w-4 text-gray-400 mr-2" />
                          <span>{request.storeName || 'Unknown Store'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          <span>
                            {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                        {request.urgency === 'high' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Urgent
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          {
                            pending: 'bg-yellow-100 text-yellow-800',
                            approved: 'bg-green-100 text-green-800',
                            rejected: 'bg-red-100 text-red-800',
                            processing: 'bg-blue-100 text-blue-800',
                            completed: 'bg-purple-100 text-purple-800',
                          }[request.status] || 'bg-gray-100 text-gray-800'
                        }`}>
                          {{
                            pending: <Clock className="h-3 w-3 mr-1" />,
                            approved: <CheckCircle className="h-3 w-3 mr-1" />,
                            rejected: <XCircle className="h-3 w-3 mr-1" />,
                            processing: <Truck className="h-3 w-3 mr-1" />,
                            completed: <CheckCircle className="h-3 w-3 mr-1" />,
                          }[request.status]}
                          {request.status ? request.status.charAt(0).toUpperCase() + request.status.slice(1) : 'Pending'}
                        </span>
                        {!request.isSeen && user.role !== 'store_staff' && (
                          <span className="ml-2 w-2 h-2 bg-red-500 rounded-full"></span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {request.requesterName || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {request.requesterRole || 'Staff'}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getActions(request).map((action, index) => (
                          <Button
                            key={index}
                            variant={action.variant || 'outline'}
                            size="sm"
                            onClick={action.onClick}
                            className="flex items-center"
                          >
                            <action.icon className="h-3 w-3 mr-1" />
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedRequest ? 'Edit Request' : 'Create New Request'}
        size="lg"
      >
        <RequestForm
          request={selectedRequest}
          onSubmitSuccess={handleFormSubmitSuccess}
          onCancel={() => setIsFormModalOpen(false)}
          user={user}
        />
      </Modal>

      {/* Request Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Request Details - REQ-${selectedRequest?.id?.toString().padStart(4, '0') || ''}`}
        size="lg"
      >
        {selectedRequest && (
          <RequestDetail
            request={selectedRequest}
            onClose={() => setIsDetailModalOpen(false)}
            onStatusUpdate={handleStatusUpdate}
          />
        )}
      </Modal>
    </div>
  );
};

export default Requests;