/**
 * Warehouses Screen
 * List all warehouses with search and filter
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { FAB, Chip, Menu } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing } from '../../theme';
import { Loading, ErrorMessage, EmptyState, SearchBar } from '../../components/common';
import { WarehouseCard } from '../../components/warehouses';
import warehouseService from '../../services/warehouse.service';
import dashboardService from '../../services/dashboard.service';
import { Warehouse, Status } from '../../types';
import { debounce } from '../../utils/helpers';

const ITEMS_PER_PAGE = 20;

export const WarehousesScreen: React.FC = () => {
  const navigation = useNavigation();
  
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseUtilization, setWarehouseUtilization] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<Status | 'ALL'>('ALL');
  const [cities, setCities] = useState<string[]>([]);
  
  // Menu states
  const [statusMenuVisible, setStatusMenuVisible] = useState(false);

  useEffect(() => {
    fetchCities();
    fetchData(true);
  }, []);

  useEffect(() => {
    fetchData(true);
  }, [selectedStatus]);

  const fetchCities = async () => {
    try {
      const data = await warehouseService.getCities();
      setCities(data);
    } catch (err) {
      console.error('Error fetching cities:', err);
    }
  };

  const fetchData = async (reset: boolean = false) => {
    try {
      setError(null);
      if (reset) {
        setLoading(true);
        setSkip(0);
      }

      const currentSkip = reset ? 0 : skip;

      // Fetch warehouses and utilization data in parallel
      const [warehousesResult, utilizationData] = await Promise.all([
        warehouseService.getWarehouses({
          skip: currentSkip,
          limit: ITEMS_PER_PAGE,
          include_inactive: selectedStatus !== 'ACTIVE',
        }),
        dashboardService.getWarehouseUtilization(),
      ]);

      // Handle empty or invalid response
      if (!warehousesResult || !Array.isArray(warehousesResult.items)) {
        console.warn('Invalid response structure:', warehousesResult);
        setWarehouses([]);
        setTotal(0);
        return;
      }

      // Filter out test warehouses and apply search/status filters
      let filteredWarehouses = warehousesResult.items.filter(warehouse => {
        const nameUpper = (warehouse.name || '').toUpperCase();
        const codeUpper = (warehouse.code || '').toUpperCase();
        return !nameUpper.includes('TEST') && 
               !codeUpper.includes('TEST') &&
               !nameUpper.includes('DUMMY');
      });

      // Apply search filter
      if (searchQuery) {
        filteredWarehouses = filteredWarehouses.filter(w => 
          w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.city.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // Apply status filter
      if (selectedStatus !== 'ALL') {
        filteredWarehouses = filteredWarehouses.filter(w => w.status === selectedStatus);
      }

      if (reset) {
        setWarehouses(filteredWarehouses);
      } else {
        setWarehouses(prev => [...prev, ...filteredWarehouses]);
      }

      setWarehouseUtilization(utilizationData);
      setTotal(filteredWarehouses.length);
      setSkip(currentSkip + filteredWarehouses.length);
    } catch (err: any) {
      console.error('Error fetching warehouses:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load warehouses');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = useCallback(
    debounce((text: string) => {
      setSearchQuery(text);
      fetchData(true);
    }, 500),
    [selectedStatus]
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(true);
  };

  const handleWarehousePress = (warehouse: Warehouse) => {
    (navigation as any).navigate('WarehouseDetail', { warehouseId: warehouse.id });
  };

  const handleAddWarehouse = () => {
    (navigation as any).navigate('WarehouseForm');
  };

  const handleStatusSelect = (status: Status | 'ALL') => {
    setSelectedStatus(status);
    setStatusMenuVisible(false);
  };

  const getWarehouseStats = (warehouseCode: string) => {
    const stats = warehouseUtilization.find(w => w.warehouseCode === warehouseCode);
    return {
      utilization: stats?.utilizationPercentage || 0,
      totalProducts: stats?.totalProducts || 0,
      totalQuantity: stats?.totalQuantity || 0,
    };
  };

  const renderItem = ({ item }: { item: Warehouse }) => {
    const stats = getWarehouseStats(item.code);
    return (
      <WarehouseCard
        warehouse={item}
        utilization={stats.utilization}
        totalProducts={stats.totalProducts}
        totalQuantity={stats.totalQuantity}
        onPress={handleWarehousePress}
      />
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading warehouses..." />;
  }

  if (error && warehouses.length === 0) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => {
          setLoading(true);
          fetchData(true);
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <SearchBar
        value={searchQuery}
        onChangeText={handleSearch}
        placeholder="Search warehouses..."
      />

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        <Menu
          visible={statusMenuVisible}
          onDismiss={() => setStatusMenuVisible(false)}
          anchor={
            <Chip
              mode="outlined"
              selected={selectedStatus !== 'ALL'}
              onPress={() => setStatusMenuVisible(true)}
              style={styles.chip}
            >
              {selectedStatus === 'ALL' ? 'All Status' : selectedStatus}
            </Chip>
          }
        >
          <Menu.Item onPress={() => handleStatusSelect('ALL')} title="All Status" />
          <Menu.Item onPress={() => handleStatusSelect('ACTIVE')} title="Active" />
          <Menu.Item onPress={() => handleStatusSelect('INACTIVE')} title="Inactive" />
          <Menu.Item onPress={() => handleStatusSelect('ARCHIVED')} title="Archived" />
        </Menu>

        {(selectedStatus !== 'ALL' || searchQuery) && (
          <Chip
            mode="outlined"
            onPress={() => {
              setSelectedStatus('ALL');
              setSearchQuery('');
              fetchData(true);
            }}
            style={styles.chip}
            icon="close"
          >
            Clear
          </Chip>
        )}
      </View>

      <FlatList
        data={warehouses}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        numColumns={2}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="warehouse"
            title="No Warehouses Found"
            message={
              searchQuery
                ? "No warehouses match your search"
                : "Start by adding your first warehouse"
            }
          />
        }
        contentContainerStyle={warehouses.length === 0 && styles.emptyList}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleAddWarehouse}
        color={colors.white}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  emptyList: {
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    backgroundColor: colors.primary,
  },
});

export default WarehousesScreen;
