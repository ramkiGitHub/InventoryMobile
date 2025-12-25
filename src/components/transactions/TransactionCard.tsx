/**
 * Transaction Card Component
 * Display transaction with type-specific colors
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';
import { Transaction, TransactionType } from '../../types';
import { formatDateTime } from '../../utils/formatters';

interface TransactionCardProps {
  transaction: Transaction;
  productName?: string;
  warehouseName?: string;
  onPress: () => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  productName,
  warehouseName,
  onPress,
}) => {
  const getTypeColor = (type: TransactionType): string => {
    switch (type) {
      case 'PURCHASE':
        return colors.success;
      case 'SALE':
        return colors.info;
      case 'ADJUSTMENT':
        return colors.warning;
      case 'TRANSFER_IN':
      case 'TRANSFER_OUT':
        return colors.secondary;
      case 'RETURN':
        return colors.return;
      case 'DAMAGE':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getTypeIcon = (type: TransactionType): string => {
    switch (type) {
      case 'PURCHASE':
        return 'cart-plus';
      case 'SALE':
        return 'cash-register';
      case 'ADJUSTMENT':
        return 'tune-variant';
      case 'TRANSFER_IN':
        return 'arrow-down-bold-circle';
      case 'TRANSFER_OUT':
        return 'arrow-up-bold-circle';
      case 'RETURN':
        return 'undo-variant';
      case 'DAMAGE':
        return 'alert-circle';
      default:
        return 'swap-horizontal';
    }
  };

  const getTypeLabel = (type: TransactionType): string => {
    switch (type) {
      case 'TRANSFER_IN':
        return 'TRANSFER IN';
      case 'TRANSFER_OUT':
        return 'TRANSFER OUT';
      default:
        return type;
    }
  };

  const getQuantityDisplay = (type: TransactionType, qty: number): string => {
    const isIncoming = ['PURCHASE', 'TRANSFER_IN', 'RETURN'].includes(type);
    const prefix = isIncoming ? '+' : '-';
    const absQty = Math.abs(qty);
    return `${prefix}${absQty}`;
  };

  const getQuantityColor = (type: TransactionType): string => {
    const isIncoming = ['PURCHASE', 'TRANSFER_IN', 'RETURN'].includes(type);
    return isIncoming ? colors.success : colors.error;
  };

  const typeColor = getTypeColor(transaction.transaction_type);

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.row}>
          {/* Left Section - Type Icon & Badge */}
          <View style={styles.leftSection}>
            <View style={[styles.iconContainer, { backgroundColor: `${typeColor}20` }]}>
              <MaterialCommunityIcons
                name={getTypeIcon(transaction.transaction_type) as any}
                size={32}
                color={typeColor}
              />
            </View>
            <View style={[styles.typeBadge, { backgroundColor: typeColor }]}>
              <Text style={styles.typeBadgeText}>
                {getTypeLabel(transaction.transaction_type)}
              </Text>
            </View>
          </View>

          {/* Middle Section - Details */}
          <View style={styles.middleSection}>
            <Text style={styles.productName} numberOfLines={1}>
              {productName || `Product #${transaction.product_id}`}
            </Text>
            <View style={styles.warehouseRow}>
              <MaterialCommunityIcons
                name="warehouse"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={styles.warehouseName} numberOfLines={1}>
                {warehouseName || `Warehouse #${transaction.warehouse_id}`}
              </Text>
            </View>
            <Text style={styles.date}>
              {formatDateTime(transaction.created_at)}
            </Text>
            {transaction.reference && (
              <Text style={styles.reference} numberOfLines={1}>
                Ref: {transaction.reference}
              </Text>
            )}
          </View>

          {/* Right Section - Quantity */}
          <View style={styles.rightSection}>
            <Text
              style={[
                styles.quantity,
                { color: getQuantityColor(transaction.transaction_type) },
              ]}
            >
              {getQuantityDisplay(transaction.transaction_type, transaction.quantity)}
            </Text>
            <Text style={styles.unit}>units</Text>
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
    minWidth: 70,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  typeBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs / 2,
    borderRadius: 4,
    minWidth: 70,
    alignItems: 'center',
  },
  typeBadgeText: {
    ...typography.caption,
    color: colors.textLight,
    fontWeight: '600',
    fontSize: 9,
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
  warehouseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs / 2,
  },
  warehouseName: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs / 2,
    flex: 1,
  },
  date: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  reference: {
    ...typography.caption,
    color: colors.primary,
    fontSize: 11,
  },
  rightSection: {
    alignItems: 'flex-end',
    minWidth: 70,
  },
  quantity: {
    ...typography.h2,
    fontWeight: 'bold',
  },
  unit: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});

export default TransactionCard;
