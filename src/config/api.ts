/**
 * API Configuration
 * Base URL and API endpoints configuration
 */

// For Android Emulator, use 10.0.2.2 to access localhost
// For iOS Simulator, use localhost
// For physical device, use your machine's IP address (e.g., 192.168.x.x)
export const API_BASE_URL = 'http://10.0.2.2:8000/api/v1';

export const API_ENDPOINTS = {
  // Authentication (Mock)
  AUTH: {
    LOGIN: '/auth/login',
  },
  
  // Products
  PRODUCTS: {
    LIST: '/products',
    CREATE: '/products',
    DETAIL: (id: number) => `/products/${id}`,
    UPDATE: (id: number) => `/products/${id}`,
    DELETE: (id: number) => `/products/${id}`,
    SEARCH: '/products/search',
    BY_SKU: (sku: string) => `/products/sku/${sku}`,
    CATEGORIES: '/products/categories',
    MANUFACTURERS: '/products/manufacturers',
    ACTIVATE: (id: number) => `/products/${id}/activate`,
    DEACTIVATE: (id: number) => `/products/${id}/deactivate`,
    ARCHIVE: (id: number) => `/products/${id}/archive`,
  },
  
  // Warehouses
  WAREHOUSES: {
    LIST: '/warehouses',
    CREATE: '/warehouses',
    DETAIL: (id: number) => `/warehouses/${id}`,
    UPDATE: (id: number) => `/warehouses/${id}`,
    BY_CODE: (code: string) => `/warehouses/code/${code}`,
    CITIES: '/warehouses/cities',
    ACTIVATE: (id: number) => `/warehouses/${id}/activate`,
    DEACTIVATE: (id: number) => `/warehouses/${id}/deactivate`,
    ARCHIVE: (id: number) => `/warehouses/${id}/archive`,
  },
  
  // Inventory
  INVENTORY: {
    LIST: '/inventory',
    CREATE: '/inventory',
    DETAIL: (id: number) => `/inventory/${id}`,
    UPDATE: (id: number) => `/inventory/${id}`,
    ADJUST: '/inventory/adjust',
    TRANSFER: '/inventory/transfer',
    BY_PRODUCT: (productId: number) => `/inventory?product_id=${productId}`,
    BY_WAREHOUSE: (warehouseId: number) => `/inventory?warehouse_id=${warehouseId}`,
  },
  
  // Transactions
  TRANSACTIONS: {
    LIST: '/transactions',
    DETAIL: (id: number) => `/transactions/${id}`,
    BY_REFERENCE: (reference: string) => `/transactions/reference/${reference}`,
    TYPES: '/transactions/types',
  },
  
  // Reports
  REPORTS: {
    DASHBOARD: '/reports/analytics/dashboard',
    QUICK_STATS: '/reports/quick-stats',
    STOCK_LEVELS: '/reports/stock-levels',
    LOW_STOCK_ALERTS: '/inventory/low-stock',
    INVENTORY_MOVEMENTS: '/reports/inventory-movements',
    WAREHOUSE_UTILIZATION: '/reports/warehouse-utilization',
    EXPORT_EXCEL: '/reports/export/excel',
    EXPORT_PDF: '/reports/export/pdf',
  },
  
  // Health
  HEALTH: {
    CHECK: '/health',
    READY: '/ready',
  },
};

export default {
  API_BASE_URL,
  API_ENDPOINTS,
};
