/**
 * Warehouses Service
 * API calls for warehouses management
 */

import { api } from './api.service';
import { API_ENDPOINTS } from '../config/api';
import {
  Warehouse,
  WarehouseCreate,
  WarehouseUpdate,
  WarehouseListParams,
  PaginatedResponse,
} from '../types';

class WarehouseService {
  /**
   * Get list of warehouses with pagination
   */
  async getWarehouses(params?: WarehouseListParams): Promise<PaginatedResponse<Warehouse>> {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.city) queryParams.append('city', params.city);
    if (params?.include_inactive) queryParams.append('include_inactive', 'true');

    const response = await api.get<PaginatedResponse<Warehouse>>(
      `${API_ENDPOINTS.WAREHOUSES.LIST}?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get warehouse by ID
   */
  async getWarehouseById(id: number): Promise<Warehouse> {
    const response = await api.get<Warehouse>(API_ENDPOINTS.WAREHOUSES.DETAIL(id));
    return response.data;
  }

  /**
   * Get warehouse by code
   */
  async getWarehouseByCode(code: string): Promise<Warehouse> {
    const response = await api.get<Warehouse>(API_ENDPOINTS.WAREHOUSES.BY_CODE(code));
    return response.data;
  }

  /**
   * Create new warehouse
   */
  async createWarehouse(data: WarehouseCreate): Promise<Warehouse> {
    const response = await api.post<Warehouse>(API_ENDPOINTS.WAREHOUSES.CREATE, data);
    return response.data;
  }

  /**
   * Update warehouse
   */
  async updateWarehouse(id: number, data: WarehouseUpdate): Promise<Warehouse> {
    const response = await api.put<Warehouse>(API_ENDPOINTS.WAREHOUSES.UPDATE(id), data);
    return response.data;
  }

  /**
   * Activate warehouse
   */
  async activateWarehouse(id: number): Promise<Warehouse> {
    const response = await api.patch<Warehouse>(API_ENDPOINTS.WAREHOUSES.ACTIVATE(id));
    return response.data;
  }

  /**
   * Deactivate warehouse
   */
  async deactivateWarehouse(id: number): Promise<Warehouse> {
    const response = await api.patch<Warehouse>(API_ENDPOINTS.WAREHOUSES.DEACTIVATE(id));
    return response.data;
  }

  /**
   * Archive warehouse
   */
  async archiveWarehouse(id: number): Promise<Warehouse> {
    const response = await api.patch<Warehouse>(API_ENDPOINTS.WAREHOUSES.ARCHIVE(id));
    return response.data;
  }

  /**
   * Get list of cities
   */
  async getCities(): Promise<string[]> {
    const response = await api.get<string[]>(API_ENDPOINTS.WAREHOUSES.CITIES);
    return response.data;
  }
}

export default new WarehouseService();
