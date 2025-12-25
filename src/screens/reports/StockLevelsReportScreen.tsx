/**
 * Stock Levels Report Screen
 * Display current stock levels with export options
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { Text, IconButton, Chip } from 'react-native-paper';
import { colors, spacing, typography } from '../../theme';
import { Loading, ErrorMessage, EmptyState } from '../../components/common';
import reportsService, { StockLevelReportItem } from '../../services/reports.service';

export const StockLevelsReportScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<StockLevelReportItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchReport();
  }, [statusFilter]);

  const fetchReport = async () => {
    try {
      setError(null);
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const data = await reportsService.getStockLevelsReport(params);
      setReportData(data);
    } catch (err: any) {
      console.error('Error fetching stock levels report:', err);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'out_of_stock': return colors.error;
      case 'low_stock': return colors.warning;
      case 'overstocked': return colors.info;
      default: return colors.success;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'out_of_stock': return 'Out of Stock';
      case 'low_stock': return 'Low Stock';
      case 'overstocked': return 'Overstocked';
      default: return 'In Stock';
    }
  };

  const renderItem = ({ item }: { item: StockLevelReportItem }) => (
    <View style={styles.reportItem}>
      <View style={styles.itemHeader}>
        <Text style={styles.productName}>{item.product_name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>
      <Text style={styles.sku}>SKU: {item.sku}</Text>
      <Text style={styles.warehouse}>{item.warehouse_name}</Text>
      <View style={styles.stockInfo}>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Current</Text>
          <Text style={styles.stockValue}>{item.quantity}</Text>
        </View>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Min</Text>
          <Text style={styles.stockValue}>{item.minimum_stock_level}</Text>
        </View>
        <View style={styles.stockItem}>
          <Text style={styles.stockLabel}>Max</Text>
          <Text style={styles.stockValue}>{item.maximum_stock_level}</Text>
        </View>
      </View>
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

      <View style={styles.filters}>
        <Chip
          selected={statusFilter === 'all'}
          onPress={() => setStatusFilter('all')}
          style={styles.chip}
        >
          All
        </Chip>
        <Chip
          selected={statusFilter === 'in_stock'}
          onPress={() => setStatusFilter('in_stock')}
          style={styles.chip}
        >
          In Stock
        </Chip>
        <Chip
          selected={statusFilter === 'low_stock'}
          onPress={() => setStatusFilter('low_stock')}
          style={styles.chip}
        >
          Low Stock
        </Chip>
        <Chip
          selected={statusFilter === 'out_of_stock'}
          onPress={() => setStatusFilter('out_of_stock')}
          style={styles.chip}
        >
          Out of Stock
        </Chip>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>Total Items: {reportData.length}</Text>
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
            icon="chart-bar"
            title="No data available"
            message="No stock levels to display"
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
  filters: {
    flexDirection: 'row',
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  chip: {
    marginRight: spacing.sm,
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
    marginBottom: spacing.xs,
  },
  productName: {
    ...typography.body1,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '600',
  },
  sku: {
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
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stockItem: {
    alignItems: 'center',
  },
  stockLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  stockValue: {
    ...typography.h4,
    fontWeight: '600',
  },
});

export default StockLevelsReportScreen;
