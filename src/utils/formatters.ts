/**
 * Formatting Utilities
 */

import { format, parseISO } from 'date-fns';
import { DATE_FORMATS } from '../config/constants';

/**
 * Format currency in INR
 */
export const formatCurrency = (amount: number | string): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
    return '₹0.00';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(numAmount);
};

/**
 * Format currency in Indian numbering system (Crores/Lakhs)
 */
export const formatIndianCurrency = (amount: number | string): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numAmount) || numAmount === null || numAmount === undefined) {
    return '₹0';
  }

  const absAmount = Math.abs(numAmount);
  const sign = numAmount < 0 ? '-' : '';

  if (absAmount >= 10000000) {
    // Crores (1 Crore = 10 Million)
    return `${sign}₹${(absAmount / 10000000).toFixed(2)}Cr`;
  } else if (absAmount >= 100000) {
    // Lakhs (1 Lakh = 100 Thousand)
    return `${sign}₹${(absAmount / 100000).toFixed(2)}L`;
  } else if (absAmount >= 1000) {
    // Thousands
    return `${sign}₹${(absAmount / 1000).toFixed(2)}K`;
  } else {
    return `${sign}₹${absAmount.toFixed(2)}`;
  }
};

/**
 * Format number with commas
 */
export const formatNumber = (num: number): string => {
  if (isNaN(num) || num === null || num === undefined) {
    return '0';
  }
  return new Intl.NumberFormat('en-IN').format(num);
};

/**
 * Format date
 */
export const formatDate = (
  dateString: string,
  formatStr: string = DATE_FORMATS.DISPLAY
): string => {
  try {
    const date = parseISO(dateString);
    return format(date, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

/**
 * Format date with time
 */
export const formatDateTime = (dateString: string): string => {
  return formatDate(dateString, DATE_FORMATS.DISPLAY_WITH_TIME);
};

/**
 * Format percentage
 */
export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, maxLength: number = 50): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Format SKU for display
 */
export const formatSKU = (sku: string): string => {
  return sku.toUpperCase();
};

/**
 * Format phone number
 */
export const formatPhone = (phone: string): string => {
  // Remove non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format Indian phone number
  if (cleaned.length === 10) {
    return `+91-${cleaned.substring(0, 5)}-${cleaned.substring(5)}`;
  }
  
  return phone;
};

export default {
  formatCurrency,
  formatIndianCurrency,
  formatNumber,
  formatDate,
  formatDateTime,
  formatPercentage,
  truncate,
  formatSKU,
  formatPhone,
};
