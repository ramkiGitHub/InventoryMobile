/**
 * Dashboard & Reports Type Definitions
 */

export interface DashboardStats {
  totalProducts: number;
  totalWarehouses: number;
  totalInventoryValue: number;
  lowStockAlerts: number;
  totalStockQuantity: number;
  recentTransactions: number;
}

export interface WarehouseUtilization {
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  city: string;
  capacity?: number;
  totalProducts: number;
  totalQuantity: number;
  totalValue: number;
  utilizationPercentage?: number;
}

export interface CategoryDistribution {
  category: string;
  product_count: number;
  total_quantity: number;
  total_value: string;
}

export interface LowStockAlert {
  inventoryId: number;
  productId: number;
  productName: string;
  productSku: string;
  warehouseId: number;
  warehouseName: string;
  currentQuantity: number;
  minimumQuantity: number;
  shortage: number;
  severity: 'critical' | 'warning';
}

export interface StockLevelReport {
  product_id: number;
  product_name: string;
  product_sku: string;
  category: string;
  warehouse_id: number;
  warehouse_name: string;
  warehouse_code: string;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  min_stock_level?: number;
  max_stock_level?: number;
  stock_value: string;
  status: string;
}

export interface InventoryMovement {
  date: string;
  transaction_type: string;
  product_name: string;
  product_sku: string;
  warehouse_name: string;
  quantity: number;
  reference_number?: string;
}
