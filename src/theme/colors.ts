/**
 * Color Palette
 * Primary: Dark Blue (#1e3a8a)
 * Secondary: White (#ffffff)
 */

export const colors = {
  // Primary Colors
  primary: '#1e3a8a', // Dark Blue
  primaryLight: '#3b82f6',
  primaryDark: '#1e40af',
  
  // Secondary Colors
  secondary: '#ffffff', // White
  secondaryLight: '#f9fafb',
  secondaryDark: '#e5e7eb',
  
  // Status Colors
  success: '#10b981', // Green
  warning: '#f59e0b', // Orange
  error: '#ef4444', // Red
  info: '#3b82f6', // Blue
  
  // Grays
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  
  // Background
  background: '#f9fafb',
  backgroundDark: '#1f2937',
  surface: '#ffffff',
  surfaceDark: '#374151',
  
  // Text
  text: '#111827',
  textSecondary: '#6b7280',
  textLight: '#ffffff',
  textDisabled: '#9ca3af',
  
  // Border
  border: '#e5e7eb',
  borderDark: '#374151',
  
  // Status Badges
  activeBackground: '#d1fae5',
  activeText: '#065f46',
  inactiveBackground: '#fed7aa',
  inactiveText: '#92400e',
  archivedBackground: '#e5e7eb',
  archivedText: '#374151',
  
  // Transaction Types
  purchase: '#10b981',
  sale: '#ef4444',
  adjustment: '#f59e0b',
  transferIn: '#3b82f6',
  transferOut: '#8b5cf6',
  return: '#eab308',
  damage: '#dc2626',
  
  // Stock Status
  outOfStock: '#ef4444',
  lowStock: '#f59e0b',
  inStock: '#10b981',
  overstocked: '#3b82f6',
  
  // Misc
  overlay: 'rgba(0, 0, 0, 0.5)',
  shadow: 'rgba(0, 0, 0, 0.1)',
};

export type ColorKey = keyof typeof colors;

export default colors;
