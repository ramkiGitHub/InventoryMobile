/**
 * Warehouse Utilization Report Screen
 * Display warehouse capacity and utilization metrics
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { Text, IconButton, ProgressBar } from 'react-native-paper';
import { colors, spacing, typography } from '../../theme';
import { Loading, ErrorMessage, EmptyState } from '../../components/common';
import warehouseService from '../../services/warehouse.service';
import { Warehouse } from '../../types';

interface WarehouseUtilization extends Warehouse {
  totalProducts: number;
  utilization: number;
}

export const WarehouseUtilizationReportScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<WarehouseUtilization[]>([]);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setError(null);
      const response = await warehouseService.getWarehouses();
      const warehouses = response.items || [];
      
      // Mock utilization calculation (in real scenario, you'd get this from API)
      const utilizationData: WarehouseUtilization[] = warehouses.map((warehouse: Warehouse) => ({
        ...warehouse,
        totalProducts: Math.floor(Math.random() * 100) + 1,
        utilization: Math.random() * 100,
      }));

      setReportData(utilizationData);
    } catch (err: any) {
      console.error('Error fetching warehouse utilization report:', err);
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

  const getUtilizationColor = (utilization: number) => {
    if (utilization < 50) return colors.success;
    if (utilization < 80) return colors.warning;
    return colors.error;
  };

  const getUtilizationStatus = (utilization: number) => {
    if (utilization < 50) return 'Low';
    if (utilization < 80) return 'Moderate';
    return 'High';
  };

  const renderItem = ({ item }: { item: WarehouseUtilization }) => {
    const utilizationPercent = Math.round(item.utilization);
    const utilizationColor = getUtilizationColor(utilizationPercent);
    const status = getUtilizationStatus(utilizationPercent);

    return (
      <View style={styles.reportItem}>
        <View style={styles.itemHeader}>
          <Text style={styles.warehouseName}>{item.name}</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: `${utilizationColor}20` }
          ]}>
            <Text style={[styles.statusText, { color: utilizationColor }]}>
              {status}
            </Text>
          </View>
        </View>
        
        <Text style={styles.location}>{item.city}</Text>
        
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Total Products</Text>
            <Text style={styles.metricValue}>{item.totalProducts}</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Utilization</Text>
            <Text style={[styles.metricValue, { color: utilizationColor }]}>
              {utilizationPercent}%
            </Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.progressLabel}>Capacity Usage</Text>
          <ProgressBar
            progress={utilizationPercent / 100}
            color={utilizationColor}
            style={styles.progressBar}
          />
        </View>

        {item.status === 'ACTIVE' ? (
          <View style={styles.statusRow}>
            <Text style={[styles.activeStatus, { color: colors.success }]}>
              ● Active
            </Text>
          </View>
        ) : (
          <View style={styles.statusRow}>
            <Text style={[styles.activeStatus, { color: colors.textSecondary }]}>
              ● Inactive
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading report..." />;
  }

  if (error && reportData.length === 0) {
    return <ErrorMessage message={error} onRetry={fetchReport} />;
  }

  const avgUtilization = reportData.length > 0
    ? Math.round(reportData.reduce((sum, item) => sum + item.utilization, 0) / reportData.length)
    : 0;

  const highUtilizationCount = reportData.filter(item => item.utilization >= 80).length;
  const activeWarehousesCount = reportData.filter(item => item.status === 'ACTIVE').length;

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
            <Text style={styles.summaryLabel}>Active Warehouses</Text>
            <Text style={styles.summaryValue}>{activeWarehousesCount}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Avg Utilization</Text>
            <Text style={[styles.summaryValue, { color: getUtilizationColor(avgUtilization) }]}>
              {avgUtilization}%
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>High Utilization</Text>
            <Text style={[styles.summaryValue, { color: colors.warning }]}>
              {highUtilizationCount}
            </Text>
          </View>
        </View>
      </View>

      <FlatList
        data={reportData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="warehouse"
            title="No data available"
            message="No warehouses to display"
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
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  warehouseName: {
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
  location: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  metricValue: {
    ...typography.h4,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: spacing.md,
  },
  progressLabel: {
    ...typography.body2,
    marginBottom: spacing.sm,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeStatus: {
    ...typography.body2,
    fontWeight: '600',
  },
});

export default WarehouseUtilizationReportScreen;
