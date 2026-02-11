import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Edit, Trash2, Eye, Filter } from 'lucide-react';

const DataTable = ({
  columns,
  data,
  onEdit,
  onDelete,
  onView,
  onSearch,
  searchPlaceholder = "Search...",
  loading = false,
  pagination = true,
  itemsPerPage = 10,
  totalItems,
  onPageChange,
  currentPage: externalPage,
  enableSelection, // Custom prop for selection functionality
  exportOptions, // Custom prop for export functionality
  ...props // Use rest operator to capture other props
}) => {
  const [internalPage, setInternalPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filteredData, setFilteredData] = useState([]);

  const currentPage = externalPage !== undefined ? externalPage : internalPage;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || Math.ceil(filteredData.length / itemsPerPage);

  useEffect(() => {
    if (onSearch && searchTerm) {
      const timer = setTimeout(() => {
        onSearch(searchTerm);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchTerm, onSearch]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    if (!onSearch) {
      // Client-side filtering if no onSearch prop provided
      const filtered = data.filter(item =>
        columns.some(col => {
          const value = item[col.key];
          return value && value.toString().toLowerCase().includes(e.target.value.toLowerCase());
        })
      );
      setFilteredData(filtered);
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      if (onPageChange) {
        onPageChange(page);
      } else {
        setInternalPage(page);
      }
    }
  };

  const renderData = onSearch ? data : filteredData.length > 0 ? filteredData : data;

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="animate-pulse">
          <div className="h-12 bg-gray-200"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 border-b border-gray-200"></div>
          ))}
        </div>
      </div>
    );
  }

  // Create an object with only valid HTML attributes for the root div
  const validProps = {};
  const dataProps = {};
  
  // Separate valid HTML props from custom props
  Object.keys(props).forEach(key => {
    // Check if the prop is a valid HTML attribute or data-* attribute
    if (key.startsWith('data-') || key.startsWith('aria-') || 
        ['id', 'className', 'style', 'title', 'role'].includes(key.toLowerCase())) {
      validProps[key] = props[key];
    }
  });

  // Add data attributes for custom props if needed
  if (enableSelection !== undefined) {
    dataProps['data-enableselection'] = enableSelection;
  }
  
  if (exportOptions !== undefined) {
    dataProps['data-exportoptions'] = exportOptions;
  }

  return (
    <div 
      className="bg-white shadow rounded-lg overflow-hidden"
      {...dataProps}
      {...validProps}
    >
      {/* Search Bar */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={handleSearch}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort(column.key)}
                >
                  <div className="flex items-center space-x-1">
                    <span>{column.header}</span>
                    {sortConfig.key === column.key && (
                      <ChevronRight className={`h-4 w-4 transform ${sortConfig.direction === 'desc' ? 'rotate-90' : '-rotate-90'}`} />
                    )}
                  </div>
                </th>
              ))}
              {(onEdit || onDelete || onView) && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {renderData.length > 0 ? (
              renderData.map((item, index) => (
                <tr key={item.id || index} className="hover:bg-gray-50">
                  {columns.map((column) => (
                    <td key={column.key} className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {column.render ? column.render(item) : item[column.key]}
                      </div>
                    </td>
                  ))}
                  {(onEdit || onDelete || onView) && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {onView && (
                          <button
                            onClick={() => onView(item)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            onClick={() => onEdit(item)}
                            className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(item)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + ((onEdit || onDelete || onView) ? 1 : 0)}
                  className="px-6 py-12 text-center"
                >
                  <div className="text-gray-500">No data found</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const pageNumber = i + 1;
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`px-3 py-1 rounded-lg ${
                    currentPage === pageNumber
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;