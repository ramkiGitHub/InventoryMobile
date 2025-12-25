/**
 * WarehouseCard Component
 * Displays warehouse information in a card format
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text, ProgressBar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { Warehouse } from '../../types';
import { StatusBadge } from '../common';

interface WarehouseCardProps {
  warehouse: Warehouse;
  utilization?: number;
  totalProducts?: number;
  totalQuantity?: number;
  onPress: (warehouse: Warehouse) => void;
}

export const WarehouseCard: React.FC<WarehouseCardProps> = ({
  warehouse,
  utilization = 0,
  totalProducts = 0,
  totalQuantity = 0,
  onPress,
}) => {
  const getUtilizationColor = (percent: number) => {
    if (percent >= 90) return colors.error;
    if (percent >= 75) return colors.warning;
    if (percent >= 50) return colors.info;
    return colors.success;
  };

  return (
    <TouchableOpacity onPress={() => onPress(warehouse)} activeOpacity={0.7} style={styles.container}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name="warehouse"
                size={36}
                color={colors.primary}
              />
            </View>
            <StatusBadge status={warehouse.status} size="small" />
          </View>

          <Text style={styles.name} numberOfLines={1}>
            {warehouse.name}
          </Text>
          <Text style={styles.code}>Code: {warehouse.code}</Text>
          <Text style={styles.city} numberOfLines={1}>
            <MaterialCommunityIcons name="map-marker" size={14} color={colors.textSecondary} />
            {' '}{warehouse.city}
          </Text>

          {utilization > 0 && (
            <View style={styles.utilizationSection}>
              <View style={styles.utilizationHeader}>
                <Text style={styles.utilizationLabel}>Utilization</Text>
                <Text style={[styles.utilizationPercent, { color: getUtilizationColor(utilization) }]}>
                  {utilization.toFixed(0)}%
                </Text>
              </View>
              <ProgressBar
                progress={utilization / 100}
                color={getUtilizationColor(utilization)}
                style={styles.progressBar}
              />
            </View>
          )}

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalProducts}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalQuantity}</Text>
              <Text style={styles.statLabel}>Stock</Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: spacing.xs,
  },
  card: {
    ...shadows.medium,
  },
  content: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  code: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  city: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  utilizationSection: {
    marginBottom: spacing.md,
  },
  utilizationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  utilizationLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  utilizationPercent: {
    ...typography.body1,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  stats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  statValue: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: 'bold',
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});

export default WarehouseCard;
