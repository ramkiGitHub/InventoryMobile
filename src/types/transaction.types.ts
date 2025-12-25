/**
 * Transaction Type Definitions
 */

import { BaseEntity, TransactionType } from './common.types';
import { Product } from './product.types';
import { Warehouse } from './warehouse.types';

export interface Transaction extends BaseEntity {
  product_id: number;
  warehouse_id: number;
  transaction_type: TransactionType;
  quantity: number;
  reference?: string;
  notes?: string;
  performed_by?: string;
  destination_warehouse_id?: number;
  previous_quantity?: number;
  new_quantity?: number;
  product?: Product;
  warehouse?: Warehouse;
  destination_warehouse?: Warehouse;
}

export interface TransactionListParams {
  skip?: number;
  limit?: number;
  product_id?: number;
  warehouse_id?: number;
  transaction_type?: TransactionType;
  start_date?: string;
  end_date?: string;
}
