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
  ProductSearchParams,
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
   * Get product by ID
   */
  async getProductById(id: number): Promise<Product> {
    const response = await api.get<Product>(API_ENDPOINTS.PRODUCTS.DETAIL(id));
    return response.data;
  }

  /**
   * Search products
   */
  async searchProducts(params: ProductSearchParams): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    queryParams.append('q', params.q);
    if (params.category) queryParams.append('category', params.category);
    if (params.manufacturer) queryParams.append('manufacturer', params.manufacturer);
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString());

    const response = await api.get<PaginatedResponse<Product>>(
      `${API_ENDPOINTS.PRODUCTS.SEARCH}?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Create new product
   */
  async createProduct(data: ProductCreate): Promise<Product> {
    const response = await api.post<Product>(API_ENDPOINTS.PRODUCTS.CREATE, data);
    return response.data;
  }

  /**
   * Update product
   */
  async updateProduct(id: number, data: ProductUpdate): Promise<Product> {
    const response = await api.put<Product>(API_ENDPOINTS.PRODUCTS.UPDATE(id), data);
    return response.data;
  }

  /**
   * Activate product
   */
  async activateProduct(id: number): Promise<Product> {
    const response = await api.patch<Product>(API_ENDPOINTS.PRODUCTS.ACTIVATE(id));
    return response.data;
  }

  /**
   * Deactivate product
   */
  async deactivateProduct(id: number): Promise<Product> {
    const response = await api.patch<Product>(API_ENDPOINTS.PRODUCTS.DEACTIVATE(id));
    return response.data;
  }

  /**
   * Archive product
   */
  async archiveProduct(id: number): Promise<Product> {
    const response = await api.patch<Product>(API_ENDPOINTS.PRODUCTS.ARCHIVE(id));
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
