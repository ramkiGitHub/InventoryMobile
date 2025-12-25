/**
 * Dashboard Screen
 * Main landing screen with analytics and KPIs
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Text, Card, Button, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing, typography, shadows } from '../../theme';
import { Loading, ErrorMessage, EmptyState } from '../../components/common';
import KPICard from '../../components/common/KPICard';
import LowStockItem from '../../components/common/LowStockItem';
import BarChart from '../../components/charts/BarChart';
import { ReportCard } from '../../components/reports';
import dashboardService from '../../services/dashboard.service';
import productService from '../../services/product.service';
import { DashboardStats, LowStockAlert, WarehouseUtilization } from '../../types';
import { formatDateTime, formatIndianCurrency, formatPercentage } from '../../utils/formatters';

export const DashboardScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [lowStockAlerts, setLowStockAlerts] = useState<LowStockAlert[]>([]);
  const [warehouseData, setWarehouseData] = useState<WarehouseUtilization[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchDashboardData = async () => {
    try {
      setError(null);
      
      // Fetch all dashboard data in parallel
      const [statsData, lowStockData, warehouseUtilData, categoriesData] = await Promise.all([
        dashboardService.getDashboardStats(),
        dashboardService.getLowStockAlerts(5),
        dashboardService.getWarehouseUtilization(),
        productService.getCategories(),
      ]);

      setStats(statsData);
      setLowStockAlerts(lowStockData);
      setWarehouseData(warehouseUtilData);
      setCategories(categoriesData);
      setLastUpdated(new Date().toISOString());
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.detail || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData();
  }, []);

  if (loading && !refreshing) {
    return <Loading message="Loading dashboard..." />;
  }

  if (error && !stats) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => {
          setLoading(true);
          fetchDashboardData();
        }}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.content}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome back, {user?.name || 'User'}!</Text>
          <Text style={styles.dateText}>
            {lastUpdated ? formatDateTime(lastUpdated) : ''}
          </Text>
        </View>

        {/* KPI Cards */}
        {stats && (
          <View style={styles.kpiSection}>
            <View style={styles.kpiRow}>
              <KPICard
                title="Total Products"
                value={stats.totalProducts || 0}
                icon="package-variant"
                color={colors.primary}
              />
              <KPICard
                title="Warehouses"
                value={stats.totalWarehouses || 0}
                icon="warehouse"
                color={colors.info}
              />
            </View>
            <View style={styles.kpiRow}>
              <KPICard
                title="Inventory Value"
                value={formatIndianCurrency(stats.totalInventoryValue || 0)}
                icon="cash"
                color={colors.success}
              />
              <KPICard
                title="Low Stock Alerts"
                value={stats.lowStockAlerts || 0}
                icon="alert-circle"
                color={colors.warning}
              />
            </View>
            <View style={styles.kpiRow}>
              <KPICard
                title="Total Stock"
                value={stats.totalStockQuantity || 0}
                icon="cube-outline"
                color={colors.primaryLight}
              />
              <KPICard
                title="Recent Transactions"
                value={stats.recentTransactions || 0}
                icon="swap-horizontal"
                color={colors.info}
              />
            </View>
          </View>
        )}

        {/* Warehouse Utilization */}
        {warehouseData.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Warehouse Utilization</Text>
              <Text style={styles.sectionSubtitle}>Capacity utilization by location</Text>
              <View style={styles.warehouseList}>
                {warehouseData.slice(0, 5).map((warehouse, index) => {
                  const utilization = warehouse.utilizationPercentage || 0;
                  const utilizationColor = 
                    utilization >= 80 ? colors.error :
                    utilization >= 60 ? colors.warning :
                    utilization >= 40 ? colors.info :
                    colors.success;
                  
                  return (
                    <View key={index} style={styles.warehouseItem}>
                      <View style={styles.warehouseInfo}>
                        <Text style={styles.warehouseName}>{warehouse.warehouseName}</Text>
                        <Text style={styles.warehouseCity}>{warehouse.city}</Text>
                      </View>
                      <View style={styles.utilizationBadge}>
                        <Text style={[styles.utilizationText, { color: utilizationColor }]}>
                          {formatPercentage(utilization)}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Reports Section */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Reports & Analytics</Text>
                <Text style={styles.sectionSubtitle}>
                  Generate detailed inventory reports
                </Text>
              </View>
              <Button
                mode="text"
                compact
                onPress={() => navigation.navigate('Reports' as never)}
              >
                View All
              </Button>
            </View>
            <Divider style={styles.divider} />
            <View style={styles.reportsGrid}>
              <ReportCard
                icon="chart-bar"
                title="Stock Levels"
                description="Current stock across warehouses"
                color={colors.primary}
                onPress={() => navigation.navigate('StockLevelsReport' as never)}
              />
              <ReportCard
                icon="swap-horizontal"
                title="Inventory Movements"
                description="Transaction history"
                color={colors.info}
                onPress={() => navigation.navigate('InventoryMovementsReport' as never)}
              />
              <ReportCard
                icon="alert-circle"
                title="Low Stock Alerts"
                description="Items below minimum level"
                color={colors.warning}
                onPress={() => navigation.navigate('LowStockReport' as never)}
              />
              <ReportCard
                icon="warehouse"
                title="Warehouse Utilization"
                description="Capacity usage metrics"
                color={colors.success}
                onPress={() => navigation.navigate('WarehouseUtilizationReport' as never)}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Low Stock Alerts */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Low Stock Alerts</Text>
                <Text style={styles.sectionSubtitle}>
                  {lowStockAlerts.length} items need attention
                </Text>
              </View>
              {lowStockAlerts.length > 0 && (
                <Button
                  mode="text"
                  compact
                  onPress={() => Alert.alert('Info', 'Navigate to Inventory screen')}
                >
                  View All
                </Button>
              )}
            </View>
            <Divider style={styles.divider} />
            {lowStockAlerts.length > 0 ? (
              lowStockAlerts.map((alert, index) => (
                <LowStockItem
                  key={index}
                  item={alert}
                  onPress={() => Alert.alert('Product', `View details for ${alert.productName}`)}
                />
              ))
            ) : (
              <EmptyState
                icon="check-circle"
                title="All Good!"
                message="No low stock items at the moment"
              />
            )}
          </Card.Content>
        </Card>

        {/* Categories Info */}
        {categories.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Product Categories</Text>
              <Text style={styles.sectionSubtitle}>
                {categories.length} categories available
              </Text>
              <View style={styles.categoryChips}>
                {categories.slice(0, 6).map((category, index) => (
                  <View key={index} style={styles.categoryChip}>
                    <Text style={styles.categoryText}>{category}</Text>
                  </View>
                ))}
                {categories.length > 6 && (
                  <View style={styles.categoryChip}>
                    <Text style={styles.categoryText}>+{categories.length - 6} more</Text>
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
  },
  welcomeSection: {
    marginBottom: spacing.lg,
  },
  welcomeText: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  dateText: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  kpiSection: {
    marginBottom: spacing.md,
  },
  kpiRow: {
    flexDirection: 'row',
    marginHorizontal: -spacing.xs,
  },
  card: {
    marginBottom: spacing.md,
    ...shadows.medium,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  divider: {
    marginBottom: spacing.md,
  },
  reportsGrid: {
    marginTop: spacing.sm,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
  },
  categoryChip: {
    backgroundColor: colors.primaryLight + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  categoryText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  warehouseList: {
    marginTop: spacing.md,
  },
  warehouseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  warehouseInfo: {
    flex: 1,
  },
  warehouseName: {
    ...typography.body1,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  warehouseCity: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  utilizationBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  utilizationText: {
    ...typography.body1,
    fontWeight: 'bold',
  },
});

export default DashboardScreen;
