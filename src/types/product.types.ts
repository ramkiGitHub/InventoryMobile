/**
 * Product Type Definitions
 */

import { BaseEntity, Status } from './common.types';

export interface Product extends BaseEntity {
  sku: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  manufacturer?: string;
  specifications?: string;
  min_stock_level?: number;
  max_stock_level?: number;
  archived_at?: string;
}

export interface ProductCreate {
  sku: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  manufacturer?: string;
  specifications?: string;
  min_stock_level?: number;
  max_stock_level?: number;
}

export interface ProductUpdate {
  name?: string;
  category?: string;
  price?: number;
  description?: string;
  manufacturer?: string;
  specifications?: string;
  min_stock_level?: number;
  max_stock_level?: number;
}

export interface ProductListParams {
  skip?: number;
  limit?: number;
  include_inactive?: boolean;
}

export interface ProductSearchParams {
  q: string;
  category?: string;
  manufacturer?: string;
  skip?: number;
  limit?: number;
}
