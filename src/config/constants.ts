/**
 * Application Constants
 */

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@inventory_auth_token',
  USER_DATA: '@inventory_user_data',
  REFRESH_TOKEN: '@inventory_refresh_token',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy hh:mm a',
  API: 'yyyy-MM-dd',
  ISO: "yyyy-MM-dd'T'HH:mm:ss",
};

// Status Types
export const STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ARCHIVED: 'ARCHIVED',
} as const;

// Transaction Types
export const TRANSACTION_TYPES = {
  PURCHASE: 'PURCHASE',
  SALE: 'SALE',
  ADJUSTMENT: 'ADJUSTMENT',
  TRANSFER_IN: 'TRANSFER_IN',
  TRANSFER_OUT: 'TRANSFER_OUT',
  RETURN: 'RETURN',
  DAMAGE: 'DAMAGE',
} as const;

// Stock Status
export const STOCK_STATUS = {
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  LOW_STOCK: 'LOW_STOCK',
  IN_STOCK: 'IN_STOCK',
  OVERSTOCKED: 'OVERSTOCKED',
} as const;

// Indian Cities
export const INDIAN_CITIES = [
  'Bangalore',
  'Mumbai',
  'New Delhi',
  'Hyderabad',
  'Kolkata',
  'Chennai',
  'Other',
];

// Validation
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 6,
  MIN_USERNAME_LENGTH: 3,
  MAX_PRODUCT_NAME_LENGTH: 200,
  MAX_WAREHOUSE_NAME_LENGTH: 200,
  MIN_PRICE: 0,
};

// Timeouts
export const TIMEOUTS = {
  API_REQUEST: 30000, // 30 seconds
  DEBOUNCE_SEARCH: 300, // 300ms
};

export default {
  STORAGE_KEYS,
  PAGINATION,
  DATE_FORMATS,
  STATUS,
  TRANSACTION_TYPES,
  STOCK_STATUS,
  INDIAN_CITIES,
  VALIDATION,
  TIMEOUTS,
};
