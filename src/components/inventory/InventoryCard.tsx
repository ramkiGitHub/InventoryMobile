/**
 * Inventory Card Component
 * Display inventory item with stock indicators
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';
import { StatusBadge } from '../common';
import { InventoryLevel } from '../../types';

interface InventoryCardProps {
  inventory: InventoryLevel;
  productName?: string;
  productSku?: string;
  warehouseName?: string;
  onPress: () => void;
}

export const InventoryCard: React.FC<InventoryCardProps> = ({
  inventory,
  productName,
  productSku,
  warehouseName,
  onPress,
}) => {
  const getStockColor = (): string => {
    if (inventory.quantity === 0) return colors.error;
    if (inventory.is_low_stock) return colors.warning;
    if (inventory.is_overstocked) return colors.info;
    return colors.success;
  };

  const getStockLevelText = (): string => {
    if (inventory.quantity === 0) return 'OUT OF STOCK';
    if (inventory.is_low_stock) return 'LOW STOCK';
    if (inventory.is_overstocked) return 'OVERSTOCKED';
    return 'IN STOCK';
  };

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.row}>
          {/* Left Section - Icon & Indicator */}
          <View style={styles.leftSection}>
            <View style={[styles.iconContainer, { backgroundColor: `${getStockColor()}20` }]}>
              <MaterialCommunityIcons
                name="cube-outline"
                size={32}
                color={getStockColor()}
              />
            </View>
            <View style={[styles.stockIndicator, { backgroundColor: getStockColor() }]} />
          </View>

          {/* Middle Section - Details */}
          <View style={styles.middleSection}>
            <Text style={styles.productName} numberOfLines={1}>
              {productName || `Product #${inventory.product_id}`}
            </Text>
            {productSku && (
              <Text style={styles.sku} numberOfLines={1}>
                SKU: {productSku}
              </Text>
            )}
            <View style={styles.warehouseRow}>
              <MaterialCommunityIcons
                name="warehouse"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={styles.warehouseName} numberOfLines={1}>
                {warehouseName || `Warehouse #${inventory.warehouse_id}`}
              </Text>
            </View>
            <Text style={[styles.stockLevel, { color: getStockColor() }]}>
              {getStockLevelText()}
            </Text>
          </View>

          {/* Right Section - Quantity */}
          <View style={styles.rightSection}>
            <Text style={styles.quantity}>{inventory.quantity}</Text>
            <Text style={styles.unit}>units</Text>
            {inventory.minimum_stock_level > 0 && (
              <Text style={styles.minLevel}>
                Min: {inventory.minimum_stock_level}
              </Text>
            )}
            {inventory.reserved_quantity > 0 && (
              <Text style={styles.reserved}>
                Reserved: {inventory.reserved_quantity}
              </Text>
            )}
          </View>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  content: {
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSection: {
    alignItems: 'center',
    marginRight: spacing.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  stockIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  middleSection: {
    flex: 1,
    marginRight: spacing.md,
  },
  productName: {
    ...typography.body1,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  sku: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  warehouseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  warehouseName: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs / 2,
    flex: 1,
  },
  stockLevel: {
    ...typography.caption,
    fontWeight: '600',
  },
  rightSection: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  quantity: {
    ...typography.h2,
    color: colors.text,
    fontWeight: 'bold',
  },
  unit: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  minLevel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
  },
  reserved: {
    ...typography.caption,
    color: colors.warning,
    fontSize: 10,
    marginTop: spacing.xs / 2,
  },
});

export default InventoryCard;
