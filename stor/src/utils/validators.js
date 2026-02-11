export const required = (value) => {
  if (!value || value.toString().trim() === '') {
    return 'This field is required';
  }
  return true;
};

export const email = (value) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return 'Please enter a valid email address';
  }
  return true;
};

export const phone = (value) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  const cleaned = value.replace(/\D/g, '');
  if (!phoneRegex.test(cleaned)) {
    return 'Please enter a valid phone number';
  }
  return true;
};

export const minLength = (min) => (value) => {
  if (value && value.length < min) {
    return `Minimum ${min} characters required`;
  }
  return true;
};

export const maxLength = (max) => (value) => {
  if (value && value.length > max) {
    return `Maximum ${max} characters allowed`;
  }
  return true;
};

export const minValue = (min) => (value) => {
  if (value && parseFloat(value) < min) {
    return `Value must be at least ${min}`;
  }
  return true;
};

export const maxValue = (max) => (value) => {
  if (value && parseFloat(value) > max) {
    return `Value must be at most ${max}`;
  }
  return true;
};

export const numeric = (value) => {
  if (value && isNaN(value)) {
    return 'Value must be a number';
  }
  return true;
};

export const url = (value) => {
  try {
    new URL(value);
    return true;
  } catch {
    return 'Please enter a valid URL';
  }
};

// Combined validators
export const validators = {
  required,
  email,
  phone,
  minLength,
  maxLength,
  minValue,
  maxValue,
  numeric,
  url,
};