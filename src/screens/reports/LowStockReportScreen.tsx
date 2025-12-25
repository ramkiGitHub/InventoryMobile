/**
 * Low Stock Report Screen
 * Display products below minimum stock level
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { Text, IconButton } from 'react-native-paper';
import { colors, spacing, typography } from '../../theme';
import { Loading, ErrorMessage, EmptyState } from '../../components/common';
import reportsService, { StockLevelReportItem } from '../../services/reports.service';

export const LowStockReportScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<StockLevelReportItem[]>([]);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setError(null);
      const data = await reportsService.getStockLevelsReport({ status: 'low_stock' });
      // Filter to only include low stock and out of stock items
      const filteredData = data.filter(
        item => item.status === 'low_stock' || item.status === 'out_of_stock'
      );
      setReportData(filteredData);
    } catch (err: any) {
      console.error('Error fetching low stock report:', err);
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

  const getStockPercentage = (item: StockLevelReportItem) => {
    if (item.minimum_stock_level === 0) return 0;
    return Math.round((item.quantity / item.minimum_stock_level) * 100);
  };

  const renderItem = ({ item }: { item: StockLevelReportItem }) => {
    const percentage = getStockPercentage(item);
    const isOutOfStock = item.status === 'out_of_stock';

    return (
      <View style={styles.reportItem}>
        <View style={styles.itemHeader}>
          <Text style={styles.productName}>{item.product_name}</Text>
          <View style={[
            styles.alertBadge,
            { backgroundColor: isOutOfStock ? `${colors.error}20` : `${colors.warning}20` }
          ]}>
            <Text style={[
              styles.alertText,
              { color: isOutOfStock ? colors.error : colors.warning }
            ]}>
              {isOutOfStock ? 'OUT OF STOCK' : 'LOW STOCK'}
            </Text>
          </View>
        </View>
        <Text style={styles.sku}>SKU: {item.sku}</Text>
        <Text style={styles.category}>Category: {item.category}</Text>
        <Text style={styles.warehouse}>{item.warehouse_name}</Text>
        
        <View style={styles.stockInfo}>
          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>Current Stock:</Text>
            <Text style={[styles.stockValue, { color: isOutOfStock ? colors.error : colors.warning }]}>
              {item.quantity}
            </Text>
          </View>
          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>Minimum Required:</Text>
            <Text style={styles.stockValue}>{item.minimum_stock_level}</Text>
          </View>
          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>Stock Level:</Text>
            <Text style={[
              styles.percentageValue,
              { color: isOutOfStock ? colors.error : colors.warning }
            ]}>
              {percentage}%
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.actionText}>
            {isOutOfStock 
              ? '⚠️ Immediate restock required'
              : `⚠️ Order ${item.minimum_stock_level - item.quantity} units`
            }
          </Text>
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading report..." />;
  }

  if (error && reportData.length === 0) {
    return <ErrorMessage message={error} onRetry={fetchReport} />;
  }

  const outOfStockCount = reportData.filter(item => item.status === 'out_of_stock').length;
  const lowStockCount = reportData.filter(item => item.status === 'low_stock').length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerActions}>
          <IconButton icon="file-pdf-box" size={24} onPress={handleExportPDF} />
          <IconButton icon="file-excel" size={24} onPress={handleExportExcel} />
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Out of Stock</Text>
            <Text style={[styles.summaryValue, { color: colors.error }]}>
              {outOfStockCount}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Low Stock</Text>
            <Text style={[styles.summaryValue, { color: colors.warning }]}>
              {lowStockCount}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Alerts</Text>
            <Text style={styles.summaryValue}>{reportData.length}</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={reportData}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.product_id}-${item.warehouse_name}-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="check-circle"
            title="All stock levels normal"
            message="No low stock alerts at this time"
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    ...typography.h2,
    fontWeight: 'bold',
  },
  reportItem: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: 8,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  productName: {
    ...typography.body1,
    fontWeight: '600',
    flex: 1,
  },
  alertBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  alertText: {
    ...typography.caption,
    fontWeight: 'bold',
  },
  sku: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  category: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  warehouse: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  stockInfo: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  stockLabel: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  stockValue: {
    ...typography.body1,
    fontWeight: '600',
  },
  percentageValue: {
    ...typography.h4,
    fontWeight: 'bold',
  },
  actionRow: {
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: `${colors.warning}10`,
    borderRadius: 4,
  },
  actionText: {
    ...typography.body2,
    color: colors.warning,
    fontWeight: '600',
  },
});

export default LowStockReportScreen;
