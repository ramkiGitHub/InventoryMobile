/**
 * Services Index
 */

export { default as apiClient, api } from './api.service';
export { default as authService } from './auth.service';
export { default as dashboardService } from './dashboard.service';
export { default as productService } from './product.service';
export { default as warehouseService } from './warehouse.service';
export { default as inventoryService } from './inventory.service';
export { default as transactionService } from './transaction.service';
export type { LoginCredentials, User, AuthResponse } from './auth.service';
