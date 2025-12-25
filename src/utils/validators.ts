/**
 * Validation Utilities
 */

import { VALIDATION } from '../config/constants';

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (Indian format)
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^(\+91[-\s]?)?[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Validate password
 */
export const isValidPassword = (password: string): boolean => {
  return password.length >= VALIDATION.MIN_PASSWORD_LENGTH;
};

/**
 * Validate username
 */
export const isValidUsername = (username: string): boolean => {
  return username.length >= VALIDATION.MIN_USERNAME_LENGTH;
};

/**
 * Validate SKU format
 */
export const isValidSKU = (sku: string): boolean => {
  // Alphanumeric with hyphens allowed
  const skuRegex = /^[A-Z0-9-]+$/i;
  return skuRegex.test(sku) && sku.length > 0 && sku.length <= 50;
};

/**
 * Validate price
 */
export const isValidPrice = (price: number): boolean => {
  return price > VALIDATION.MIN_PRICE;
};

/**
 * Validate required field
 */
export const isRequired = (value: string | number | null | undefined): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};

export default {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isValidUsername,
  isValidSKU,
  isValidPrice,
  isRequired,
};
