export const USER_ROLES = {
  ADMIN: 'admin',
  WAREHOUSE_MANAGER: 'warehouse_manager',
  STORE_STAFF: 'store_staff',
};

export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  OUT_OF_STOCK: 'out_of_stock',
  DISCONTINUED: 'discontinued',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
};

export const WAREHOUSE_TYPES = {
  MAIN: 'main',
  REGIONAL: 'regional',
  TEMPORARY: 'temporary',
};

export const CURRENCY = {
  SYMBOL: '$',
  CODE: 'USD',
  NAME: 'US Dollar',
};

export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  DATABASE: 'YYYY-MM-DD',
  FULL: 'MMMM DD, YYYY hh:mm A',
};

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PER_PAGE: 10,
  PER_PAGE_OPTIONS: [10, 25, 50, 100],
};