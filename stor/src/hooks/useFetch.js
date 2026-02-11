import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const useFetch = (url, options = {}, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refetchCount, setRefetchCount] = useState(0);

  const fetchData = useCallback(async () => {
    if (!url) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.status === 'fail') {
        throw new Error(result.message || 'Request failed');
      }

      setData(result.data || result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch data';
      setError(errorMessage);
      
      // Don't show toast for 404 errors or if it's a silent request
      if (!options.silent && !url.includes('404')) {
        toast.error(errorMessage);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(options), ...dependencies]);

  const refetch = () => {
    setRefetchCount(prev => prev + 1);
  };

  useEffect(() => {
    if (url && !options.manual) {
      fetchData();
    }
  }, [url, refetchCount, fetchData, options.manual]);

  return {
    data,
    loading,
    error,
    refetch,
    setData,
  };
};

// Specialized hooks
export const useAPI = (apiFunction, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (params) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiFunction(params);
      
      if (response.status === 'success') {
        setData(response.data);
        if (options.onSuccess) {
          options.onSuccess(response.data);
        }
      } else {
        throw new Error(response.message || 'API request failed');
      }
      
      return response;
    } catch (err) {
      setError(err.message);
      
      if (options.onError) {
        options.onError(err);
      } else if (!options.silent) {
        toast.error(err.message || 'An error occurred');
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, options]);

  return {
    data,
    loading,
    error,
    execute,
    setData,
  };
};

// Hook for paginated data
export const usePaginatedFetch = (apiFunction, initialPage = 1, pageSize = 10) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const fetchPage = useCallback(async (pageNumber = page) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiFunction({
        page: pageNumber,
        limit: pageSize,
      });
      
      if (response.status === 'success') {
        setData(response.data || []);
        setTotalPages(response.totalPages || 1);
        setTotalItems(response.totalItems || 0);
      } else {
        throw new Error(response.message || 'Failed to fetch data');
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [apiFunction, page, pageSize]);

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setPage(pageNumber);
      fetchPage(pageNumber);
    }
  };

  const nextPage = () => {
    if (page < totalPages) {
      goToPage(page + 1);
    }
  };

  const prevPage = () => {
    if (page > 1) {
      goToPage(page - 1);
    }
  };

  useEffect(() => {
    fetchPage();
  }, []);

  return {
    data,
    loading,
    error,
    page,
    totalPages,
    totalItems,
    goToPage,
    nextPage,
    prevPage,
    refresh: fetchPage,
  };
};

export default useFetch;