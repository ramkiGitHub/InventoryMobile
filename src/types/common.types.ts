/**
 * Common Type Definitions
 */

export type Status = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export type TransactionType =
  | 'PURCHASE'
  | 'SALE'
  | 'ADJUSTMENT'
  | 'TRANSFER_IN'
  | 'TRANSFER_OUT'
  | 'RETURN'
  | 'DAMAGE';

export type StockStatus = 'OUT_OF_STOCK' | 'LOW_STOCK' | 'IN_STOCK' | 'OVERSTOCKED';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ApiError {
  message: string;
  detail?: string;
  status?: number;
}

export interface BaseEntity {
  id: number;
  created_at: string;
  updated_at: string;
  status: Status;
}
