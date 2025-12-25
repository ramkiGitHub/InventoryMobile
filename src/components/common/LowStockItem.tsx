/**
 * Low Stock Alert Item Component
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';
import { LowStockAlert } from '../../types';

interface LowStockItemProps {
  item: LowStockAlert;
  onPress?: (item: LowStockAlert) => void;
}

export const LowStockItem: React.FC<LowStockItemProps> = ({ item, onPress }) => {
  const severityColor = item.severity === 'critical' ? colors.error : colors.warning;

  return (
    <TouchableOpacity
      style={[styles.container, { borderLeftColor: severityColor }]}
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="alert-circle"
          size={24}
          color={severityColor}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.productName}>{item.productName}</Text>
        <Text style={styles.sku}>SKU: {item.productSku}</Text>
        <Text style={styles.warehouse}>
          <MaterialCommunityIcons name="warehouse" size={12} color={colors.textSecondary} />
          {' '}{item.warehouseName}
        </Text>
      </View>
      <View style={styles.quantityContainer}>
        <Text style={[styles.quantity, { color: severityColor }]}>
          {item.currentQuantity}
        </Text>
        <Text style={styles.minLevel}>Min: {item.minimumQuantity}</Text>
        <Text style={[styles.shortage, { color: severityColor }]}>
          -{item.shortage}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  productName: {
    ...typography.body1,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  sku: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  warehouse: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  quantityContainer: {
    alignItems: 'flex-end',
  },
  quantity: {
    ...typography.h3,
    fontWeight: 'bold',
  },
  minLevel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  shortage: {
    ...typography.caption,
    fontWeight: '600',
  },
});

export default LowStockItem;
