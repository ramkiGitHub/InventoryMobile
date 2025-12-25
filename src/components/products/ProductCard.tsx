/**
 * ProductCard Component
 * Displays product information in a card format
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { StatusBadge } from '../common';

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onPress }) => {
  return (
    <TouchableOpacity onPress={() => onPress(product)} activeOpacity={0.7}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name="package-variant"
                size={32}
                color={colors.primary}
              />
            </View>
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>
                {product.name}
              </Text>
              <Text style={styles.sku}>SKU: {product.sku}</Text>
              <Text style={styles.category}>{product.category}</Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.price}>{formatCurrency(product.price)}</Text>
              <StatusBadge status={product.status} size="small" />
            </View>
          </View>
          {product.description && (
            <Text style={styles.description} numberOfLines={2}>
              {product.description}
            </Text>
          )}
          {product.manufacturer && (
            <View style={styles.footer}>
              <MaterialCommunityIcons
                name="factory"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={styles.manufacturer}>{product.manufacturer}</Text>
            </View>
          )}
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    ...shadows.medium,
  },
  content: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  sku: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  category: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  right: {
    alignItems: 'flex-end',
  },
  price: {
    ...typography.h4,
    color: colors.success,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  manufacturer: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
});

export default ProductCard;
