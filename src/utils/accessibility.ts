/**
 * Accessibility Utilities
 * Helper functions and constants for accessibility
 */

import { Platform } from 'react-native';

/**
 * Minimum touch target size (44x44 for iOS, 48x48 for Android)
 */
export const MIN_TOUCH_TARGET_SIZE = Platform.OS === 'ios' ? 44 : 48;

/**
 * Create accessible label for status badge
 */
export const getStatusAccessibilityLabel = (status: string): string => {
  switch (status) {
    case 'ACTIVE':
      return 'Status: Active';
    case 'INACTIVE':
      return 'Status: Inactive';
    case 'ARCHIVED':
      return 'Status: Archived';
    default:
      return `Status: ${status}`;
  }
};

/**
 * Create accessible label for transaction type
 */
export const getTransactionTypeAccessibilityLabel = (type: string): string => {
  const typeLabels: Record<string, string> = {
    PURCHASE: 'Purchase transaction',
    SALE: 'Sale transaction',
    ADJUSTMENT: 'Inventory adjustment',
    TRANSFER_IN: 'Transfer in',
    TRANSFER_OUT: 'Transfer out',
    RETURN: 'Return transaction',
    DAMAGE: 'Damage report',
  };
  return typeLabels[type] || `Transaction type: ${type}`;
};

/**
 * Create accessible label for stock status
 */
export const getStockStatusAccessibilityLabel = (
  quantity: number,
  minLevel?: number,
  maxLevel?: number
): string => {
  if (quantity === 0) {
    return 'Out of stock';
  }
  if (minLevel && quantity < minLevel) {
    return `Low stock: ${quantity} units, below minimum of ${minLevel}`;
  }
  if (maxLevel && quantity > maxLevel) {
    return `Overstocked: ${quantity} units, above maximum of ${maxLevel}`;
  }
  return `In stock: ${quantity} units`;
};

/**
 * Format date for accessibility
 */
export const formatDateForAccessibility = (date: string): string => {
  const dateObj = new Date(date);
  return dateObj.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  });
};

/**
 * Format currency for accessibility
 */
export const formatCurrencyForAccessibility = (amount: number): string => {
  return `${amount.toLocaleString('en-IN')} rupees`;
};

/**
 * Create accessible label for KPI card
 */
export const getKPIAccessibilityLabel = (title: string, value: string | number): string => {
  return `${title}: ${value}`;
};

/**
 * Create accessible hint for action buttons
 */
export const getActionAccessibilityHint = (action: string, item: string): string => {
  const hints: Record<string, string> = {
    view: `Opens detailed view of ${item}`,
    edit: `Opens form to edit ${item}`,
    delete: `Deletes this ${item}`,
    add: `Opens form to add new ${item}`,
    refresh: `Refreshes the ${item} list`,
    filter: `Opens filter options for ${item}`,
    search: `Search for ${item}`,
  };
  return hints[action] || `Performs ${action} on ${item}`;
};
