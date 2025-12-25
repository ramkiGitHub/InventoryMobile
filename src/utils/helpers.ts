/**
 * Helper Utilities
 */

import { Status, StockStatus, TransactionType } from '../types';
import { colors } from '../theme';

/**
 * Get status badge color
 */
export const getStatusColor = (status: Status): string => {
  switch (status) {
    case 'ACTIVE':
      return colors.success;
    case 'INACTIVE':
      return colors.warning;
    case 'ARCHIVED':
      return colors.gray500;
    default:
      return colors.gray500;
  }
};

/**
 * Get stock status color
 */
export const getStockStatusColor = (status: StockStatus): string => {
  switch (status) {
    case 'OUT_OF_STOCK':
      return colors.outOfStock;
    case 'LOW_STOCK':
      return colors.lowStock;
    case 'IN_STOCK':
      return colors.inStock;
    case 'OVERSTOCKED':
      return colors.overstocked;
    default:
      return colors.gray500;
  }
};

/**
 * Get transaction type color
 */
export const getTransactionTypeColor = (type: TransactionType): string => {
  switch (type) {
    case 'PURCHASE':
      return colors.purchase;
    case 'SALE':
      return colors.sale;
    case 'ADJUSTMENT':
      return colors.adjustment;
    case 'TRANSFER_IN':
      return colors.transferIn;
    case 'TRANSFER_OUT':
      return colors.transferOut;
    case 'RETURN':
      return colors.return;
    case 'DAMAGE':
      return colors.damage;
    default:
      return colors.gray500;
  }
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Calculate stock status
 */
export const calculateStockStatus = (
  quantity: number,
  minLevel?: number,
  maxLevel?: number
): StockStatus => {
  if (quantity === 0) return 'OUT_OF_STOCK';
  if (minLevel && quantity <= minLevel) return 'LOW_STOCK';
  if (maxLevel && quantity >= maxLevel) return 'OVERSTOCKED';
  return 'IN_STOCK';
};

/**
 * Generate random ID (for mock data)
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export default {
  getStatusColor,
  getStockStatusColor,
  getTransactionTypeColor,
  debounce,
  calculateStockStatus,
  generateId,
};
