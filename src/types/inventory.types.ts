/**
 * Inventory Type Definitions
 */

import { BaseEntity, StockStatus } from './common.types';
import { Product } from './product.types';
import { Warehouse } from './warehouse.types';

export interface InventoryLevel extends BaseEntity {
  product_id: number;
  warehouse_id: number;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  min_stock_level?: number;
  max_stock_level?: number;
  product?: Product;
  warehouse?: Warehouse;
}

export interface InventoryCreate {
  product_id: number;
  warehouse_id: number;
  quantity: number;
  min_stock_level?: number;
  max_stock_level?: number;
}

export interface InventoryUpdate {
  min_stock_level?: number;
  max_stock_level?: number;
}

export interface InventoryAdjustment {
  product_id: number;
  warehouse_id: number;
  quantity_change: number;
  reference_number?: string;
  notes?: string;
}

export interface InventoryTransfer {
  product_id: number;
  from_warehouse_id: number;
  to_warehouse_id: number;
  quantity: number;
  reference_number?: string;
  notes?: string;
}

export interface InventoryListParams {
  skip?: number;
  limit?: number;
  product_id?: number;
  warehouse_id?: number;
  status?: StockStatus;
}
