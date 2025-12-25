/**
 * Transaction Service
 * API calls for transaction management
 */

import { api } from './api.service';
import { API_ENDPOINTS } from '../config/api';
import {
  Transaction,
  TransactionListParams,
  PaginatedResponse,
} from '../types';

class TransactionService {
  /**
   * Get list of transactions with pagination and filters
   */
  async getTransactions(params?: TransactionListParams): Promise<PaginatedResponse<Transaction>> {
    const queryParams = new URLSearchParams();
    if (params?.skip !== undefined) queryParams.append('skip', params.skip.toString());
    if (params?.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params?.product_id) queryParams.append('product_id', params.product_id.toString());
    if (params?.warehouse_id) queryParams.append('warehouse_id', params.warehouse_id.toString());
    if (params?.transaction_type) queryParams.append('transaction_type', params.transaction_type);
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);

    const response = await api.get<PaginatedResponse<Transaction>>(
      `${API_ENDPOINTS.TRANSACTIONS.LIST}?${queryParams.toString()}`
    );
    return response.data;
  }

  /**
   * Get transaction by ID
   */
  async getTransactionById(id: number): Promise<Transaction> {
    const response = await api.get<Transaction>(API_ENDPOINTS.TRANSACTIONS.DETAIL(id));
    return response.data;
  }

  /**
   * Get transactions by reference number
   */
  async getTransactionByReference(reference: string): Promise<Transaction[]> {
    const response = await api.get<Transaction[]>(
      API_ENDPOINTS.TRANSACTIONS.BY_REFERENCE(reference)
    );
    return response.data;
  }

  /**
   * Get transactions for a specific product
   */
  async getTransactionsByProduct(productId: number, limit: number = 50): Promise<Transaction[]> {
    const response = await api.get<Transaction[]>(
      `/transactions/product/${productId}?limit=${limit}`
    );
    return response.data;
  }

  /**
   * Get transactions for a specific warehouse
   */
  async getTransactionsByWarehouse(warehouseId: number, limit: number = 50): Promise<Transaction[]> {
    const response = await api.get<Transaction[]>(
      `/transactions/warehouse/${warehouseId}?limit=${limit}`
    );
    return response.data;
  }

  /**
   * Get transactions by type
   */
  async getTransactionsByType(type: string, skip: number = 0, limit: number = 100): Promise<Transaction[]> {
    const response = await api.get<Transaction[]>(
      `/transactions/type/${type}?skip=${skip}&limit=${limit}`
    );
    return response.data;
  }

  /**
   * Get transactions in date range
   */
  async getTransactionsByDateRange(
    startDate: string,
    endDate: string,
    skip: number = 0,
    limit: number = 100
  ): Promise<Transaction[]> {
    const queryParams = new URLSearchParams();
    queryParams.append('start_date', startDate);
    queryParams.append('end_date', endDate);
    queryParams.append('skip', skip.toString());
    queryParams.append('limit', limit.toString());

    const response = await api.get<Transaction[]>(
      `/transactions/date-range?${queryParams.toString()}`
    );
    return response.data;
  }
}

export default new TransactionService();
