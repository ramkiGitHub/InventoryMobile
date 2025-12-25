/**
 * Inventory Screen
 * List all inventory with filters and search
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Chip, Menu } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing } from '../../theme';
import { Loading, ErrorMessage, EmptyState, SearchBar } from '../../components/common';
import { InventoryCard } from '../../components/inventory';
import inventoryService from '../../services/inventory.service';
import productService from '../../services/product.service';
import warehouseService from '../../services/warehouse.service';
import { InventoryLevel, Product, Warehouse } from '../../types';
import { debounce } from '../../utils/helpers';

const ITEMS_PER_PAGE = 20;

type StockFilter = 'ALL' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'IN_STOCK' | 'OVERSTOCKED';

export const InventoryScreen: React.FC = () => {
  const navigation = useNavigation();
  
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [inventory, setInventory] = useState<InventoryLevel[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('ALL');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
  
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Map<number, Product>>(new Map());
  const [warehouseMap, setWarehouseMap] = useState<Map<number, Warehouse>>(new Map());
  
  // Menu states
  const [stockMenuVisible, setStockMenuVisible] = useState(false);
  const [warehouseMenuVisible, setWarehouseMenuVisible] = useState(false);

  useEffect(() => {
    fetchWarehouses();
    fetchData(true);
  }, []);

  useEffect(() => {
    fetchData(true);
  }, [stockFilter, selectedWarehouseId]);

  const fetchWarehouses = async () => {
    try {
      const result = await warehouseService.getWarehouses({ limit: 100 });
      if (result?.items) {
        setWarehouses(result.items);
      }
    } catch (err) {
      console.error('Error fetching warehouses:', err);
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

      let result;
      const params: any = {
        skip: currentSkip,
        limit: ITEMS_PER_PAGE,
        include_inactive: false,
      };

      if (selectedWarehouseId) {
        params.warehouse_id = selectedWarehouseId;
      }

      result = await inventoryService.getInventory(params);

      // Handle empty or invalid response
      if (!result || !Array.isArray(result.items)) {
        console.warn('Invalid response structure:', result);
        setInventory([]);
        setTotal(0);
        return;
      }

      // Apply stock filter
      let filteredInventory = result.items;
      
      if (stockFilter !== 'ALL') {
        filteredInventory = filteredInventory.filter(inv => {
          switch (stockFilter) {
            case 'LOW_STOCK':
              return inv.is_low_stock && inv.quantity > 0;
            case 'OUT_OF_STOCK':
              return inv.quantity === 0;
            case 'IN_STOCK':
              return inv.quantity > 0 && !inv.is_low_stock && !inv.is_overstocked;
            case 'OVERSTOCKED':
              return inv.is_overstocked;
            default:
              return true;
          }
        });
      }

      // Apply search filter
      if (searchQuery && products.size > 0) {
        filteredInventory = filteredInventory.filter(inv => {
          const product = products.get(inv.product_id);
          if (!product) return false;
          
          const nameMatch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
          const skuMatch = product.sku.toLowerCase().includes(searchQuery.toLowerCase());
          
          return nameMatch || skuMatch;
        });
      }

      // Fetch product and warehouse details for display
      await fetchProductsAndWarehouses(filteredInventory);

      if (reset) {
        setInventory(filteredInventory);
      } else {
        setInventory(prev => [...prev, ...filteredInventory]);
      }
      
      setTotal(filteredInventory.length);
      setSkip(currentSkip + filteredInventory.length);
    } catch (err: any) {
      console.error('Error fetching inventory:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchProductsAndWarehouses = async (inventoryItems: InventoryLevel[]) => {
    try {
      const productIds = [...new Set(inventoryItems.map(inv => inv.product_id))];
      const warehouseIds = [...new Set(inventoryItems.map(inv => inv.warehouse_id))];

      // Fetch products
      const productPromises = productIds.map(id => 
        inventoryService.getProduct(id).catch(() => null)
      );
      const fetchedProducts = await Promise.all(productPromises);
      
      const newProductsMap = new Map(products);
      fetchedProducts.forEach((product, index) => {
        if (product) {
          newProductsMap.set(productIds[index], product);
        }
      });
      setProducts(newProductsMap);

      // Fetch warehouses
      const warehousePromises = warehouseIds.map(id => 
        inventoryService.getWarehouse(id).catch(() => null)
      );
      const fetchedWarehouses = await Promise.all(warehousePromises);
      
      const newWarehousesMap = new Map(warehouseMap);
      fetchedWarehouses.forEach((warehouse, index) => {
        if (warehouse) {
          newWarehousesMap.set(warehouseIds[index], warehouse);
        }
      });
      setWarehouseMap(newWarehousesMap);
    } catch (err) {
      console.error('Error fetching details:', err);
    }
  };

  const handleSearch = useCallback(
    debounce((text: string) => {
      setSearchQuery(text);
      fetchData(true);
    }, 500),
    [stockFilter, selectedWarehouseId, products]
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(true);
  };

  const handleLoadMore = () => {
    if (!loading && inventory.length < total) {
      fetchData(false);
    }
  };

  const renderInventoryCard = ({ item }: { item: InventoryLevel }) => {
    const product = products.get(item.product_id);
    const warehouse = warehouseMap.get(item.warehouse_id);

    return (
      <InventoryCard
        inventory={item}
        productName={product?.name}
        productSku={product?.sku}
        warehouseName={warehouse?.name}
        onPress={() => (navigation as any).navigate('InventoryDetail', { inventoryId: item.id })}
      />
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading inventory..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => fetchData(true)} />;
  }

  const getStockFilterLabel = () => {
    switch (stockFilter) {
      case 'LOW_STOCK': return 'Low Stock';
      case 'OUT_OF_STOCK': return 'Out of Stock';
      case 'IN_STOCK': return 'In Stock';
      case 'OVERSTOCKED': return 'Overstocked';
      default: return 'All Stock';
    }
  };

  const getWarehouseFilterLabel = () => {
    if (!selectedWarehouseId) return 'All Warehouses';
    const warehouse = warehouses.find(w => w.id === selectedWarehouseId);
    return warehouse?.name || 'Select Warehouse';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SearchBar
          placeholder="Search by product name or SKU..."
          onChangeText={handleSearch}
        />
        
        <View style={styles.filterRow}>
          <Menu
            visible={stockMenuVisible}
            onDismiss={() => setStockMenuVisible(false)}
            anchor={
              <Chip
                mode="outlined"
                onPress={() => setStockMenuVisible(true)}
                style={styles.chip}
                icon="filter-variant"
              >
                {getStockFilterLabel()}
              </Chip>
            }
          >
            <Menu.Item onPress={() => { setStockFilter('ALL'); setStockMenuVisible(false); }} title="All Stock" />
            <Menu.Item onPress={() => { setStockFilter('IN_STOCK'); setStockMenuVisible(false); }} title="In Stock" />
            <Menu.Item onPress={() => { setStockFilter('LOW_STOCK'); setStockMenuVisible(false); }} title="Low Stock" />
            <Menu.Item onPress={() => { setStockFilter('OUT_OF_STOCK'); setStockMenuVisible(false); }} title="Out of Stock" />
            <Menu.Item onPress={() => { setStockFilter('OVERSTOCKED'); setStockMenuVisible(false); }} title="Overstocked" />
          </Menu>

          <Menu
            visible={warehouseMenuVisible}
            onDismiss={() => setWarehouseMenuVisible(false)}
            anchor={
              <Chip
                mode="outlined"
                onPress={() => setWarehouseMenuVisible(true)}
                style={styles.chip}
                icon="warehouse"
              >
                {getWarehouseFilterLabel()}
              </Chip>
            }
          >
            <Menu.Item
              onPress={() => { setSelectedWarehouseId(null); setWarehouseMenuVisible(false); }}
              title="All Warehouses"
            />
            {warehouses.map(warehouse => (
              <Menu.Item
                key={warehouse.id}
                onPress={() => { setSelectedWarehouseId(warehouse.id); setWarehouseMenuVisible(false); }}
                title={warehouse.name}
              />
            ))}
          </Menu>
        </View>
      </View>

      <FlatList
        data={inventory}
        renderItem={renderInventoryCard}
        keyExtractor={(item) => item.id.toString()}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="package-variant"
            title="No inventory found"
            message="Try adjusting your filters"
          />
        }
        contentContainerStyle={inventory.length === 0 ? styles.emptyContainer : undefined}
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
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  chip: {
    marginRight: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default InventoryScreen;
