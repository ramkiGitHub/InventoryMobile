/**
 * Dashboard Service
 * API calls for dashboard analytics and statistics
 */

import { api } from './api.service';
import { API_ENDPOINTS } from '../config/api';
import {
  DashboardStats,
  WarehouseUtilization,
  CategoryDistribution,
  LowStockAlert,
} from '../types';

/**
 * Analytics Dashboard Response from Backend
 */
interface AnalyticsDashboardResponse {
  total_products: number;
  total_warehouses: number;
  total_inventory_value: string;
  total_stock_quantity: number;
  low_stock_alerts: number;
  inactive_products: number;
  active_warehouses: number;
  transactions_last_7_days: number;
  transactions_last_30_days: number;
  top_5_products_by_quantity: any[];
  top_5_products_by_value: any[];
  warehouse_distribution: any[];
  category_distribution: any[];
  recent_transactions: any[];
  generated_at: string;
}

class DashboardService {
  /**
   * Get complete analytics dashboard data
   */
  async getAnalyticsDashboard(): Promise<AnalyticsDashboardResponse> {
    const response = await api.get<AnalyticsDashboardResponse>(
      API_ENDPOINTS.REPORTS.DASHBOARD
    );
    return response.data;
  }

  /**
   * Get dashboard statistics and KPIs (legacy method, maps to analytics dashboard)
   */
  async getDashboardStats(): Promise<DashboardStats> {
    const analytics = await this.getAnalyticsDashboard();
    return {
      totalProducts: analytics.total_products,
      totalWarehouses: analytics.total_warehouses,
      totalInventoryValue: parseFloat(analytics.total_inventory_value.replace(/[^0-9.-]/g, '')),
      lowStockAlerts: analytics.low_stock_alerts,
      totalStockQuantity: analytics.total_stock_quantity,
      recentTransactions: analytics.transactions_last_7_days,
    };
  }

  /**
   * Get warehouse utilization data
   */
  async getWarehouseUtilization(): Promise<WarehouseUtilization[]> {
    const response = await api.get<{ items: any[] }>(
      API_ENDPOINTS.REPORTS.WAREHOUSE_UTILIZATION
    );
    return response.data.items.map((item: any) => ({
      warehouseId: item.warehouse_id,
      warehouseName: item.warehouse_name,
      warehouseCode: item.warehouse_code,
      city: item.city,
      totalProducts: item.total_products,
      totalQuantity: item.total_quantity,
      totalValue: parseFloat(item.total_value?.replace(/[^0-9.-]/g, '') || '0'),
      utilizationPercentage: item.utilization_percentage || 0,
    }));
  }

  /**
   * Get low stock alerts
   */
  async getLowStockAlerts(limit: number = 10): Promise<LowStockAlert[]> {
    try {
      // Fetch low stock inventory items
      const inventoryResponse = await api.get<any[]>(
        `${API_ENDPOINTS.REPORTS.LOW_STOCK_ALERTS}?limit=${limit}`
      );
      
      const inventoryItems = inventoryResponse.data;
      
      if (!inventoryItems || inventoryItems.length === 0) {
        return [];
      }

      // Get unique product and warehouse IDs
      const productIds = [...new Set(inventoryItems.map((item: any) => item.product_id))];
      const warehouseIds = [...new Set(inventoryItems.map((item: any) => item.warehouse_id))];

      // Fetch products and warehouses in parallel
      const [productsResponse, warehousesResponse] = await Promise.all([
        api.get(`${API_ENDPOINTS.PRODUCTS.LIST}?limit=1000`),
        api.get(`${API_ENDPOINTS.WAREHOUSES.LIST}?limit=100`),
      ]);

      const products = productsResponse.data.items || [];
      const warehouses = warehousesResponse.data.items || [];

      // Create lookup maps
      const productMap = new Map(products.map((p: any) => [p.id, p]));
      const warehouseMap = new Map(warehouses.map((w: any) => [w.id, w]));

      // Map inventory items to low stock alerts with product and warehouse details
      return inventoryItems.map((item: any) => {
        const product = productMap.get(item.product_id) as any;
        const warehouse = warehouseMap.get(item.warehouse_id) as any;
        const currentQty = item.quantity || 0;
        const minQty = item.minimum_stock_level || 0;

        return {
          inventoryId: item.id,
          productId: item.product_id,
          productName: product?.name || `Product #${item.product_id}`,
          productSku: product?.sku || 'N/A',
          warehouseId: item.warehouse_id,
          warehouseName: warehouse?.name || `Warehouse #${item.warehouse_id}`,
          currentQuantity: currentQty,
          minimumQuantity: minQty,
          shortage: Math.max(0, minQty - currentQty),
          severity: currentQty === 0 ? 'critical' : currentQty < minQty * 0.5 ? 'critical' : 'warning',
        };
      });
    } catch (error) {
      console.error('Error fetching low stock alerts:', error);
      return [];
    }
  }

  /**
   * Get recent transactions
   */
  async getRecentTransactions(limit: number = 10) {
    const response = await api.get(
      `${API_ENDPOINTS.TRANSACTIONS.LIST}?skip=0&limit=${limit}`
    );
    return response.data;
  }
}

export default new DashboardService();
