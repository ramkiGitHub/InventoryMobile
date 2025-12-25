/**
 * Reports Service
 * API calls for generating and exporting reports
 */

import { api } from './api.service';
import { API_ENDPOINTS } from '../config/api';

export interface StockLevelReportItem {
  product_id: number;
  product_name: string;
  sku: string;
  category: string;
  warehouse_name: string;
  quantity: number;
  minimum_stock_level: number;
  maximum_stock_level: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked';
}

export interface InventoryMovementReportItem {
  transaction_id: number;
  date: string;
  transaction_type: string;
  product_name: string;
  sku: string;
  warehouse_name: string;
  quantity: number;
  reference?: string;
}

class ReportsService {
  /**
   * Get stock levels report
   */
  async getStockLevelsReport(params?: {
    category?: string;
    warehouse_id?: number;
    status?: string;
  }): Promise<StockLevelReportItem[]> {
    try {
      const response = await api.get('/inventory', { params });
      const inventoryItems = response.data.items || [];
      
      // Transform to report format (mock transformation for now)
      return inventoryItems.map((item: any) => ({
        product_id: item.product_id,
        product_name: item.product?.name || `Product #${item.product_id}`,
        sku: item.product?.sku || 'N/A',
        category: item.product?.category || 'Uncategorized',
        warehouse_name: item.warehouse?.name || `Warehouse #${item.warehouse_id}`,
        quantity: item.quantity,
        minimum_stock_level: item.minimum_stock_level || 0,
        maximum_stock_level: item.maximum_stock_level || 0,
        status: item.is_out_of_stock ? 'out_of_stock' :
                item.is_low_stock ? 'low_stock' :
                item.is_overstocked ? 'overstocked' : 'in_stock',
      }));
    } catch (error) {
      console.error('Error fetching stock levels report:', error);
      throw error;
    }
  }

  /**
   * Get inventory movements report
   */
  async getInventoryMovementsReport(params?: {
    start_date?: string;
    end_date?: string;
    product_id?: number;
    warehouse_id?: number;
    transaction_type?: string;
  }): Promise<InventoryMovementReportItem[]> {
    try {
      const response = await api.get('/transactions', { params });
      const transactions = response.data.items || [];
      
      return transactions.map((txn: any) => ({
        transaction_id: txn.id,
        date: txn.created_at,
        transaction_type: txn.transaction_type,
        product_name: txn.product?.name || `Product #${txn.product_id}`,
        sku: txn.product?.sku || 'N/A',
        warehouse_name: txn.warehouse?.name || `Warehouse #${txn.warehouse_id}`,
        quantity: txn.quantity,
        reference: txn.reference,
      }));
    } catch (error) {
      console.error('Error fetching inventory movements report:', error);
      throw error;
    }
  }

  /**
   * Export report to PDF
   */
  async exportToPDF(reportType: string, params?: any): Promise<Blob> {
    try {
      const response = await api.get(API_ENDPOINTS.REPORTS.EXPORT_PDF, {
        params: { report_type: reportType, ...params },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      throw error;
    }
  }

  /**
   * Export report to Excel
   */
  async exportToExcel(reportType: string, params?: any): Promise<Blob> {
    try {
      const response = await api.get(API_ENDPOINTS.REPORTS.EXPORT_EXCEL, {
        params: { report_type: reportType, ...params },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      throw error;
    }
  }
}

export default new ReportsService();
