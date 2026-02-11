import { useState, useEffect } from 'react';

const useLocalStorage = (key, initialValue) => {
  // Get from local storage then parse stored json or return initialValue
  const readValue = () => {
    // Prevent build error "window is undefined"
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  };

  const [storedValue, setStoredValue] = useState(readValue);

  // Return a wrapped version of useState's setter function that persists the new value to localStorage
  const setValue = (value) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Save to state
      setStoredValue(valueToStore);
      
      // Save to local storage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Listen for changes to this localStorage key in other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === key && e.newValue !== e.oldValue) {
        setStoredValue(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
};

// Specialized localStorage hooks
export const useLocalStorageObject = (key, initialValue = {}) => {
  const [value, setValue] = useLocalStorage(key, initialValue);

  const updateValue = (updates) => {
    setValue(prev => ({ ...prev, ...updates }));
  };

  const setProperty = (property, propertyValue) => {
    setValue(prev => ({ ...prev, [property]: propertyValue }));
  };

  const removeProperty = (property) => {
    setValue(prev => {
      const newValue = { ...prev };
      delete newValue[property];
      return newValue;
    });
  };

  const clear = () => {
    setValue({});
  };

  return {
    value,
    setValue,
    updateValue,
    setProperty,
    removeProperty,
    clear,
  };
};

export const useLocalStorageArray = (key, initialValue = []) => {
  const [value, setValue] = useLocalStorage(key, initialValue);

  const addItem = (item) => {
    setValue(prev => [...prev, item]);
  };

  const removeItem = (index) => {
    setValue(prev => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index, updatedItem) => {
    setValue(prev => prev.map((item, i) => i === index ? updatedItem : item));
  };

  const clear = () => {
    setValue([]);
  };

  return {
    value,
    setValue,
    addItem,
    removeItem,
    updateItem,
    clear,
  };
};

// Hook for managing user preferences
export const useUserPreferences = () => {
  const [preferences, setPreferences] = useLocalStorageObject('user_preferences', {
    theme: 'light',
    language: 'en',
    notifications: true,
    emailNotifications: true,
    compactMode: false,
    sidebarCollapsed: false,
    defaultPageSize: 10,
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
  });

  const updatePreference = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const resetPreferences = () => {
    setPreferences({
      theme: 'light',
      language: 'en',
      notifications: true,
      emailNotifications: true,
      compactMode: false,
      sidebarCollapsed: false,
      defaultPageSize: 10,
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
    });
  };

  return {
    preferences,
    updatePreference,
    resetPreferences,
    ...preferences,
  };
};

// Hook for managing recent searches
export const useRecentSearches = (maxItems = 10) => {
  const [searches, setSearches] = useLocalStorageArray('recent_searches', []);

  const addSearch = (searchTerm) => {
    if (!searchTerm.trim()) return;

    setSearches(prev => {
      const filtered = prev.filter(term => term !== searchTerm);
      const updated = [searchTerm, ...filtered];
      return updated.slice(0, maxItems);
    });
  };

  const clearSearches = () => {
    setSearches([]);
  };

  const removeSearch = (index) => {
    setSearches(prev => prev.filter((_, i) => i !== index));
  };

  return {
    searches,
    addSearch,
    clearSearches,
    removeSearch,
  };
};

export default useLocalStorage;