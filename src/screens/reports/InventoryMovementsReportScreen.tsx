/**
 * Inventory Movements Report Screen
 * Display transaction history with export options
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { colors, spacing, typography } from '../../theme';
import { Loading, ErrorMessage, EmptyState } from '../../components/common';
import reportsService, { InventoryMovementReportItem } from '../../services/reports.service';
import { formatDateTime } from '../../utils/formatters';

export const InventoryMovementsReportScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<InventoryMovementReportItem[]>([]);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setError(null);
      const data = await reportsService.getInventoryMovementsReport();
      setReportData(data);
    } catch (err: any) {
      console.error('Error fetching inventory movements report:', err);
      setError(err.message || 'Failed to load report');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchReport();
  };

  const handleExportPDF = async () => {
    try {
      Alert.alert('Export', 'PDF export functionality will be available soon');
    } catch (err) {
      Alert.alert('Error', 'Failed to export PDF');
    }
  };

  const handleExportExcel = async () => {
    try {
      Alert.alert('Export', 'Excel export functionality will be available soon');
    } catch (err) {
      Alert.alert('Error', 'Failed to export Excel');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'PURCHASE': return colors.success;
      case 'SALE': return colors.info;
      case 'ADJUSTMENT': return colors.warning;
      case 'RETURN': return colors.return;
      case 'DAMAGE': return colors.error;
      default: return colors.textSecondary;
    }
  };

  const renderItem = ({ item }: { item: InventoryMovementReportItem }) => (
    <View style={styles.reportItem}>
      <View style={styles.itemHeader}>
        <View style={[styles.typeBadge, { backgroundColor: `${getTypeColor(item.transaction_type)}20` }]}>
          <Text style={[styles.typeText, { color: getTypeColor(item.transaction_type) }]}>
            {item.transaction_type}
          </Text>
        </View>
        <Text style={styles.date}>{formatDateTime(item.date)}</Text>
      </View>
      <Text style={styles.productName}>{item.product_name}</Text>
      <Text style={styles.sku}>SKU: {item.sku}</Text>
      <Text style={styles.warehouse}>{item.warehouse_name}</Text>
      <View style={styles.quantityRow}>
        <Text style={styles.quantityLabel}>Quantity:</Text>
        <Text style={[styles.quantityValue, { 
          color: item.quantity >= 0 ? colors.success : colors.error 
        }]}>
          {item.quantity >= 0 ? '+' : ''}{item.quantity}
        </Text>
      </View>
      {item.reference && (
        <Text style={styles.reference}>Ref: {item.reference}</Text>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return <Loading message="Loading report..." />;
  }

  if (error && reportData.length === 0) {
    return <ErrorMessage message={error} onRetry={fetchReport} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerActions}>
          <IconButton icon="file-pdf-box" size={24} onPress={handleExportPDF} />
          <IconButton icon="file-excel" size={24} onPress={handleExportExcel} />
        </View>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>Total Transactions: {reportData.length}</Text>
      </View>

      <FlatList
        data={reportData}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.transaction_id}-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="swap-horizontal"
            title="No data available"
            message="No inventory movements to display"
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  summary: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryText: {
    ...typography.body1,
    fontWeight: '600',
  },
  reportItem: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  typeText: {
    ...typography.caption,
    fontWeight: '600',
  },
  date: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  productName: {
    ...typography.body1,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  sku: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  warehouse: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  quantityLabel: {
    ...typography.body1,
    color: colors.textSecondary,
  },
  quantityValue: {
    ...typography.h4,
    fontWeight: 'bold',
  },
  reference: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});

export default InventoryMovementsReportScreen;
