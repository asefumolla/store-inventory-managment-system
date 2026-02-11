import React, { useState, useEffect } from 'react';
import { Plus, Users, Phone, Mail, MapPin, Briefcase, Filter, TrendingUp } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { agentAPI } from '../../api';
import toast from 'react-hot-toast';

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAgents();
  }, [searchTerm]);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      let response;
      
      if (searchTerm) {
        response = await agentAPI.search(searchTerm);
      } else {
        response = await agentAPI.getAll();
      }
      
      // Debug API response
      console.log('Agents API Response:', response);
      
      // Handle different API response structures
      if (response && typeof response === 'object') {
        // Check common response structures
        if (response.data && Array.isArray(response.data)) {
          setAgents(response.data);
        } 
        else if (Array.isArray(response)) {
          setAgents(response);
        }
        else if (response.results && Array.isArray(response.results)) {
          setAgents(response.results);
        }
        else if (response.agents && Array.isArray(response.agents)) {
          setAgents(response.agents);
        }
        else {
          console.warn('Agents API did not return an array. Response:', response);
          setAgents([]);
        }
      } else {
        console.warn('Agents API returned unexpected response:', response);
        setAgents([]);
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
      toast.error('Failed to load agents');
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleEdit = (agent) => {
    if (!agent) return;
    setSelectedAgent(agent);
    setIsModalOpen(true);
  };

  const handleDelete = async (agent) => {
    if (!agent || !agent.id) return;
    
    if (window.confirm(`Delete agent "${agent.name || 'this agent'}"? This action cannot be undone.`)) {
      try {
        await agentAPI.delete(agent.id);
        toast.success('Agent deleted successfully');
        fetchAgents();
      } catch (error) {
        toast.error('Failed to delete agent');
      }
    }
  };

  const handleView = (agent) => {
    if (agent && agent.name) {
      toast.success(`Viewing agent: ${agent.name}`);
    } else {
      toast.success('Viewing agent');
    }
    // Navigate to agent detail page
  };

  const handleCreate = () => {
    setSelectedAgent(null);
    setIsModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsModalOpen(false);
    fetchAgents();
  };

  const calculateAgentStats = () => {
    // Initialize default stats
    const defaultStats = {
      totalAgents: 0,
      activeAgents: 0,
      totalSales: '0.00',
      averageCommission: '0.00',
      newAgents: 0,
    };

    // Check if agents is an array
    if (!Array.isArray(agents)) {
      console.warn('Agents is not an array:', agents);
      return defaultStats;
    }

    // Return early if array is empty
    if (agents.length === 0) {
      return defaultStats;
    }

    try {
      const activeAgents = agents.filter(agent => {
        const status = agent?.status?.toLowerCase();
        return status === 'active';
      }).length;
      
      const totalSales = agents.reduce((sum, agent) => {
        const sales = agent?.totalSales || 0;
        return sum + (typeof sales === 'number' ? sales : parseFloat(sales) || 0);
      }, 0);
      
      const totalCommission = agents.reduce((sum, agent) => {
        const commission = agent?.commissionEarned || 0;
        return sum + (typeof commission === 'number' ? commission : parseFloat(commission) || 0);
      }, 0);
      
      const averageCommission = agents.length > 0 
        ? (totalCommission / agents.length).toFixed(2)
        : '0.00';
      
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const newAgents = agents.filter(agent => {
        try {
          if (!agent || !agent.joinDate) return false;
          const joinDate = new Date(agent.joinDate);
          return joinDate >= thirtyDaysAgo;
        } catch (error) {
          console.warn('Error parsing join date:', error);
          return false;
        }
      }).length;
      
      return {
        totalAgents: agents.length,
        activeAgents,
        totalSales: totalSales.toFixed(2),
        averageCommission,
        newAgents,
      };
    } catch (error) {
      console.error('Error calculating agent stats:', error);
      return defaultStats;
    }
  };

  const stats = calculateAgentStats();

  const columns = [
    {
      key: 'name',
      header: 'Agent',
      render: (agent) => {
        if (!agent) return <span className="text-gray-400">No data</span>;
        
        return (
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-900">{agent.name || 'Unnamed Agent'}</p>
              <p className="text-sm text-gray-500">{agent.code || 'No code'}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (agent) => {
        if (!agent) return <span className="text-gray-400">No data</span>;
        
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Phone className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-gray-700">{agent.phone || 'No phone'}</span>
            </div>
            <div className="flex items-center text-sm">
              <Mail className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-gray-700">{agent.email || 'No email'}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'location',
      header: 'Location',
      render: (agent) => {
        if (!agent) return <span className="text-gray-400">No data</span>;
        
        const location = agent.city || agent.country ? 
          `${agent.city || ''}${agent.city && agent.country ? ', ' : ''}${agent.country || ''}`.trim() :
          'No location';
        
        return (
          <div className="flex items-center text-sm">
            <MapPin className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-gray-700">{location}</span>
          </div>
        );
      },
    },
    {
      key: 'performance',
      header: 'Performance',
      render: (agent) => {
        if (!agent) return <span className="text-gray-400">No data</span>;
        
        const totalSales = agent.totalSales || 0;
        const displaySales = typeof totalSales === 'number' ? totalSales : parseFloat(totalSales) || 0;
        const commissionEarned = agent.commissionEarned || 0;
        const displayCommission = typeof commissionEarned === 'number' ? commissionEarned : parseFloat(commissionEarned) || 0;
        
        return (
          <div className="space-y-1">
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-gray-400 mr-2" />
              <span className="text-sm font-medium text-gray-900">
                ${displaySales.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Commission: ${displayCommission.toFixed(2)}
            </p>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Type',
      render: (agent) => {
        if (!agent) return <span className="text-gray-400">No data</span>;
        
        const type = agent.type?.toLowerCase() || 'unknown';
        const displayType = type.charAt(0).toUpperCase() + type.slice(1);
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            type === 'sales' ? 'bg-blue-100 text-blue-800' :
            type === 'distributor' ? 'bg-green-100 text-green-800' :
            type === 'affiliate' ? 'bg-purple-100 text-purple-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {displayType}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (agent) => {
        if (!agent) return <span className="text-gray-400">No data</span>;
        
        const status = agent.status?.toLowerCase() || 'unknown';
        const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            status === 'active' ? 'bg-green-100 text-green-800' :
            status === 'inactive' ? 'bg-gray-100 text-gray-800' :
            status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {displayStatus}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agents</h1>
          <p className="text-gray-600">Manage sales agents and distributors</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Agent
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Agents</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalAgents}</p>
              <p className="text-sm text-green-600 mt-1">
                {stats.activeAgents} active
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalSales}</p>
              <p className="text-sm text-green-600 mt-1">
                Generated by agents
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Commission</p>
              <p className="text-2xl font-bold text-gray-900">${stats.averageCommission}</p>
              <p className="text-sm text-gray-500 mt-1">
                Per agent
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Briefcase className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">New Agents</p>
              <p className="text-2xl font-bold text-gray-900">{stats.newAgents}</p>
              <p className="text-sm text-green-600 mt-1">
                Last 30 days
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Agents Table */}
      <DataTable
        columns={columns}
        data={agents}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onSearch={handleSearch}
        loading={loading}
        searchPlaceholder="Search agents by name, email, or location..."
        enableSelection={false}
        actions={['view', 'edit', 'delete']}
        exportOptions={true}
      />

      {/* Agent Modal (Create/Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedAgent ? 'Edit Agent' : 'Add New Agent'}
        size="lg"
      >
        <AgentForm
          agent={selectedAgent}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

// Agent Form Component
const AgentForm = ({ agent, onSubmitSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      code: formData.get('code'),
      type: formData.get('type'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      address: formData.get('address'),
      city: formData.get('city'),
      state: formData.get('state'),
      country: formData.get('country'),
      postalCode: formData.get('postalCode'),
      joinDate: formData.get('joinDate'),
      commissionRate: formData.get('commissionRate'),
      targetAmount: formData.get('targetAmount'),
      status: formData.get('status'),
      notes: formData.get('notes'),
    };

    try {
      let response;
      if (agent && agent.id) {
        response = await agentAPI.update(agent.id, data);
        toast.success('Agent updated successfully');
      } else {
        response = await agentAPI.create(data);
        toast.success('Agent created successfully');
      }

      if (response?.status === 'success' || response?.success) {
        onSubmitSuccess();
      } else {
        toast.error('Operation completed but API response format unexpected');
      }
    } catch (error) {
      console.error('Error saving agent:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to save agent');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Agent Name *
          </label>
          <input
            type="text"
            name="name"
            required
            defaultValue={agent?.name}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., John Smith"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Agent Code *
          </label>
          <input
            type="text"
            name="code"
            required
            defaultValue={agent?.code}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., AG-001"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Agent Type *
          </label>
          <select
            name="type"
            required
            defaultValue={agent?.type || 'sales'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="sales">Sales Agent</option>
            <option value="distributor">Distributor</option>
            <option value="affiliate">Affiliate</option>
            <option value="broker">Broker</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            name="status"
            defaultValue={agent?.status || 'active'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Contact Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            required
            defaultValue={agent?.email}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="agent@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            name="phone"
            required
            defaultValue={agent?.phone}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="+1 (555) 123-4567"
          />
        </div>
      </div>

      {/* Address Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Street Address
          </label>
          <input
            type="text"
            name="address"
            defaultValue={agent?.address}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="123 Main Street"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            City
          </label>
          <input
            type="text"
            name="city"
            defaultValue={agent?.city}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="New York"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State / Province
          </label>
          <input
            type="text"
            name="state"
            defaultValue={agent?.state}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="NY"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Country
          </label>
          <input
            type="text"
            name="country"
            defaultValue={agent?.country}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="United States"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Postal Code
          </label>
          <input
            type="text"
            name="postalCode"
            defaultValue={agent?.postalCode}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="10001"
          />
        </div>
      </div>

      {/* Employment Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Join Date
          </label>
          <input
            type="date"
            name="joinDate"
            defaultValue={agent?.joinDate || new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Commission Rate (%)
          </label>
          <input
            type="number"
            name="commissionRate"
            step="0.01"
            min="0"
            max="100"
            defaultValue={agent?.commissionRate || 10}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Monthly Target ($)
          </label>
          <input
            type="number"
            name="targetAmount"
            min="0"
            step="0.01"
            defaultValue={agent?.targetAmount}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="e.g., 5000"
          />
        </div>
      </div>

      {/* Additional Information */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes
        </label>
        <textarea
          name="notes"
          rows={3}
          defaultValue={agent?.notes}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          placeholder="Additional notes about this agent..."
        />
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
          {agent ? 'Update Agent' : 'Create Agent'}
        </Button>
      </div>
    </form>
  );
};

export default Agents;