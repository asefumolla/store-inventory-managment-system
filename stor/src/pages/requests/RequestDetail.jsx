// src/pages/requests/RequestDetail.jsx
import React from 'react';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Truck, 
  Package, 
  Store, 
  User,
  Calendar,
  AlertCircle,
  Info,
  FileText,
  MapPin,
  Phone,
  Mail,
  ChevronRight
} from 'lucide-react';
import Button from '../../components/common/Button';

const RequestDetail = ({ request, onClose, onStatusUpdate }) => {
  if (!request) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    } catch {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-purple-100 text-purple-800 border-purple-200',
    };
    return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getUrgencyColor = (urgency) => {
    const colors = {
      low: 'bg-green-100 text-green-800 border-green-200',
      normal: 'bg-blue-100 text-blue-800 border-blue-200',
      high: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      critical: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[urgency] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const statusIcons = {
    pending: <Clock className="h-5 w-5" />,
    approved: <CheckCircle className="h-5 w-5" />,
    rejected: <XCircle className="h-5 w-5" />,
    processing: <Truck className="h-5 w-5" />,
    completed: <CheckCircle className="h-5 w-5" />,
  };

  const getStatusDescription = (status) => {
    const descriptions = {
      pending: 'Request is waiting for approval',
      approved: 'Request has been approved and is ready for processing',
      rejected: 'Request has been rejected',
      processing: 'Request is being processed and items are being prepared',
      completed: 'Request has been completed and items have been delivered',
    };
    return descriptions[status?.toLowerCase()] || 'Unknown status';
  };

  return (
    <div className="space-y-6">
      {/* Header with Status */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Request #{request.id}
          </h2>
          <div className="flex items-center mt-2 space-x-3">
            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium border ${getStatusColor(request.status)}`}>
              {statusIcons[request.status?.toLowerCase()]}
              <span className="ml-2 capitalize">{request.status}</span>
            </span>
            {request.urgency && request.urgency !== 'normal' && (
              <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium border ${getUrgencyColor(request.urgency)}`}>
                <AlertCircle className="h-4 w-4 mr-2" />
                {request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)} Priority
              </span>
            )}
          </div>
        </div>
        {!request.isSeen && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 border border-red-200">
            New
          </span>
        )}
      </div>

      {/* Status Description */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex">
          <Info className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-gray-900">Status Information</p>
            <p className="text-sm text-gray-600 mt-1">{getStatusDescription(request.status)}</p>
          </div>
        </div>
      </div>

      {/* Main Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column - Request Details */}
        <div className="space-y-6">
          {/* Product Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center mb-4">
              <Package className="h-5 w-5 text-blue-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Product Details</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Product Name</span>
                <span className="text-sm font-medium text-gray-900">{request.productName || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Quantity Requested</span>
                <span className="text-sm font-medium text-gray-900">{request.quantity || 0} units</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Product Code</span>
                <span className="text-sm font-medium text-gray-900">{request.productCode || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Store Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center mb-4">
              <Store className="h-5 w-5 text-green-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Store Details</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-start">
                <Store className="h-4 w-4 text-gray-400 mr-2 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{request.storeName || 'N/A'}</p>
                  <p className="text-xs text-gray-500">{request.storeLocation || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start">
                <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-0.5" />
                <p className="text-sm text-gray-600">{request.storeAddress || 'No address provided'}</p>
              </div>
              {request.storeContact && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600">{request.storeContact}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Timeline and Actions */}
        <div className="space-y-6">
          {/* Timeline */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center mb-4">
              <Calendar className="h-5 w-5 text-purple-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Timeline</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Request Created</p>
                  <p className="text-sm text-gray-500">{formatDate(request.createdAt)}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <ChevronRight className="h-6 w-6 text-gray-300 ml-1" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Current Status</p>
                  <p className="text-sm text-gray-500">{request.status?.charAt(0).toUpperCase() + request.status?.slice(1)}</p>
                </div>
              </div>
              
              {request.updatedAt && request.updatedAt !== request.createdAt && (
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">Last Updated</p>
                    <p className="text-sm text-gray-500">{formatDate(request.updatedAt)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Requester Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center mb-4">
              <User className="h-5 w-5 text-indigo-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Requester</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                  <User className="h-5 w-5 text-indigo-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">{request.requesterName || 'Unknown'}</p>
                  <p className="text-xs text-gray-500 capitalize">{request.requesterRole?.replace('_', ' ') || 'Staff'}</p>
                </div>
              </div>
              {request.requesterEmail && (
                <div className="flex items-center">
                  <Mail className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600">{request.requesterEmail}</p>
                </div>
              )}
              {request.requesterPhone && (
                <div className="flex items-center">
                  <Phone className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600">{request.requesterPhone}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      {request.notes && (
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center mb-4">
            <FileText className="h-5 w-5 text-amber-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Additional Notes</h3>
          </div>
          <div className="bg-amber-50 rounded-lg p-4">
            <p className="text-sm text-amber-800 whitespace-pre-wrap">{request.notes}</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Close
        </Button>
        
        {/* Status Update Buttons based on current status */}
        {request.status === 'pending' && (
          <>
            <Button
              type="button"
              variant="success"
              onClick={() => onStatusUpdate('approved')}
              className="flex-1"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => onStatusUpdate('rejected')}
              className="flex-1"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
          </>
        )}
        
        {request.status === 'approved' && (
          <Button
            type="button"
            variant="primary"
            onClick={() => onStatusUpdate('processing')}
            className="flex-1"
          >
            <Truck className="h-4 w-4 mr-2" />
            Mark as Processing
          </Button>
        )}
        
        {request.status === 'processing' && (
          <Button
            type="button"
            variant="success"
            onClick={() => onStatusUpdate('completed')}
            className="flex-1"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Mark as Completed
          </Button>
        )}
      </div>
    </div>
  );
};

export default RequestDetail;