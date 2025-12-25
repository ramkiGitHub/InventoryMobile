/**
 * Products Service
 * API calls for products management
 */

import { api } from './api.service';
import { API_ENDPOINTS } from '../config/api';
import {
  Product,
  ProductCreate,
  ProductUpdate,
  ProductListParams,
  PaginatedResponse,
} from '../types';

class ProductService {
  /**
   * Get list of products with pagination
   */
  async getProducts(params?: ProductListParams): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.include_inactive) queryParams.append('include_inactive', 'true');

    const response = await api.get<PaginatedResponse<Product>>(
      `${API_ENDPOINTS.PRODUCTS.LIST}?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get categories list
   */
  async getCategories(): Promise<string[]> {
    const response = await api.get<string[]>(API_ENDPOINTS.PRODUCTS.CATEGORIES);
    return response.data;
  }

  /**
   * Get manufacturers list
   */
  async getManufacturers(): Promise<string[]> {
    const response = await api.get<string[]>(API_ENDPOINTS.PRODUCTS.MANUFACTURERS);
    return response.data;
  }
}

export default new ProductService();
