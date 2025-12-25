/**
 * Inventory Service
 * API calls for inventory management
 */

import { api } from './api.service';
import { API_ENDPOINTS } from '../config/api';
import {
  InventoryLevel,
  InventoryCreate,
  InventoryUpdate,
  InventoryAdjustment,
  InventoryListParams,
  PaginatedResponse,
  Product,
  Warehouse,
} from '../types';

class InventoryService {
  /**
   * Get list of inventory with pagination
   */
  async getInventory(params?: InventoryListParams): Promise<PaginatedResponse<InventoryLevel>> {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.include_inactive) queryParams.append('include_inactive', 'true');
    if (params?.product_id) queryParams.append('product_id', params.product_id.toString());
    if (params?.warehouse_id) queryParams.append('warehouse_id', params.warehouse_id.toString());

    const response = await api.get<PaginatedResponse<InventoryLevel>>(
      `${API_ENDPOINTS.INVENTORY.LIST}?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get inventory by ID
   */
  async getInventoryById(id: number): Promise<InventoryLevel> {
    const response = await api.get<InventoryLevel>(API_ENDPOINTS.INVENTORY.DETAIL(id));
    return response.data;
  }

  /**
   * Get inventory by product ID
   */
  async getInventoryByProduct(productId: number): Promise<InventoryLevel[]> {
    const response = await api.get<InventoryLevel[]>(
      `/inventory/product/${productId}`
    );
    return response.data;
  }

  /**
   * Get inventory by warehouse ID
   */
  async getInventoryByWarehouse(warehouseId: number): Promise<InventoryLevel[]> {
    const response = await api.get<InventoryLevel[]>(
      `/inventory/warehouse/${warehouseId}`
    );
    return response.data;
  }

  /**
   * Get low stock items
   */
  async getLowStockItems(skip: number = 0, limit: number = 100): Promise<InventoryLevel[]> {
    const response = await api.get<InventoryLevel[]>(
      `/inventory/low-stock?skip=${skip}&limit=${limit}`
    );
    return response.data;
  }

  /**
   * Create new inventory
   */
  async createInventory(data: InventoryCreate): Promise<InventoryLevel> {
    const response = await api.post<InventoryLevel>(API_ENDPOINTS.INVENTORY.CREATE, data);
    return response.data;
  }

  /**
   * Update inventory
   */
  async updateInventory(id: number, data: InventoryUpdate): Promise<InventoryLevel> {
    const response = await api.put<InventoryLevel>(
      API_ENDPOINTS.INVENTORY.UPDATE(id),
      data
    );
    return response.data;
  }

  /**
   * Adjust inventory quantity
   */
  async adjustInventory(id: number, adjustment: InventoryAdjustment): Promise<InventoryLevel> {
    const response = await api.post<InventoryLevel>(
      `/inventory/${id}/adjust`,
      adjustment
    );
    return response.data;
  }

  /**
   * Get product details
   */
  async getProduct(productId: number): Promise<Product> {
    const response = await api.get<Product>(`/products/${productId}`);
    return response.data;
  }

  /**
   * Get warehouse details
   */
  async getWarehouse(warehouseId: number): Promise<Warehouse> {
    const response = await api.get<Warehouse>(`/warehouses/${warehouseId}`);
    return response.data;
  }
}

export default new InventoryService();
