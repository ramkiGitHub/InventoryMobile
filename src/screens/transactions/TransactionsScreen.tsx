/**
 * Transactions Screen
 * List all transactions with filters
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Chip, Menu } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing } from '../../theme';
import { Loading, ErrorMessage, EmptyState, SearchBar } from '../../components/common';
import { TransactionCard } from '../../components/transactions';
import transactionService from '../../services/transaction.service';
import inventoryService from '../../services/inventory.service';
import { Transaction, TransactionType, Product, Warehouse } from '../../types';
import { debounce } from '../../utils/helpers';

const ITEMS_PER_PAGE = 20;

type TransactionFilter = 'ALL' | TransactionType;

export const TransactionsScreen: React.FC = () => {
  const navigation = useNavigation();
  
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionFilter>('ALL');
  
  const [products, setProducts] = useState<Map<number, Product>>(new Map());
  const [warehouses, setWarehouses] = useState<Map<number, Warehouse>>(new Map());
  
  // Menu states
  const [typeMenuVisible, setTypeMenuVisible] = useState(false);

  useEffect(() => {
    fetchData(true);
  }, []);

  useEffect(() => {
    fetchData(true);
  }, [typeFilter]);

  const fetchData = async (reset: boolean = false) => {
    try {
      setError(null);
      if (reset) {
        setLoading(true);
        setSkip(0);
      }

      const currentSkip = reset ? 0 : skip;

      const params: any = {
        skip: currentSkip,
        limit: ITEMS_PER_PAGE,
      };

      if (typeFilter !== 'ALL') {
        params.transaction_type = typeFilter;
      }

      const result = await transactionService.getTransactions(params);

      // Handle empty or invalid response
      if (!result || !Array.isArray(result.items)) {
        console.warn('Invalid response structure:', result);
        setTransactions([]);
        setTotal(0);
        return;
      }

      // Apply search filter
      let filteredTransactions = result.items;
      if (searchQuery && products.size > 0) {
        filteredTransactions = filteredTransactions.filter(txn => {
          const product = products.get(txn.product_id);
          if (!product) return false;
          
          const nameMatch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
          const skuMatch = product.sku.toLowerCase().includes(searchQuery.toLowerCase());
          const refMatch = txn.reference?.toLowerCase().includes(searchQuery.toLowerCase());
          
          return nameMatch || skuMatch || refMatch;
        });
      }

      // Fetch product and warehouse details
      await fetchProductsAndWarehouses(filteredTransactions);

      if (reset) {
        setTransactions(filteredTransactions);
      } else {
        // Remove duplicates by ID when appending
        setTransactions(prev => {
          const existingIds = new Set(prev.map(t => t.id));
          const newTransactions = filteredTransactions.filter(t => !existingIds.has(t.id));
          return [...prev, ...newTransactions];
        });
      }
      
      setTotal(result.total || filteredTransactions.length);
      setSkip(currentSkip + filteredTransactions.length);
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchProductsAndWarehouses = async (transactionItems: Transaction[]) => {
    try {
      const productIds = [...new Set(transactionItems.map(txn => txn.product_id))];
      const warehouseIds = [...new Set(transactionItems.map(txn => txn.warehouse_id))];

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
      
      const newWarehousesMap = new Map(warehouses);
      fetchedWarehouses.forEach((warehouse, index) => {
        if (warehouse) {
          newWarehousesMap.set(warehouseIds[index], warehouse);
        }
      });
      setWarehouses(newWarehousesMap);
    } catch (err) {
      console.error('Error fetching details:', err);
    }
  };

  const handleSearch = useCallback(
    debounce((text: string) => {
      setSearchQuery(text);
      fetchData(true);
    }, 500),
    [typeFilter, products]
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(true);
  };

  const handleLoadMore = () => {
    if (!loading && transactions.length < total) {
      fetchData(false);
    }
  };

  const renderTransactionCard = ({ item }: { item: Transaction }) => {
    const product = products.get(item.product_id);
    const warehouse = warehouses.get(item.warehouse_id);

    return (
      <TransactionCard
        transaction={item}
        productName={product?.name}
        warehouseName={warehouse?.name}
        onPress={() => {
          // Navigation to TransactionDetail will be added after creating the detail screen
          console.log('Transaction detail:', item.id);
        }}
      />
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading transactions..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => fetchData(true)} />;
  }

  const getTypeFilterLabel = () => {
    switch (typeFilter) {
      case 'PURCHASE': return 'Purchase';
      case 'SALE': return 'Sale';
      case 'ADJUSTMENT': return 'Adjustment';
      case 'TRANSFER_IN': return 'Transfer In';
      case 'TRANSFER_OUT': return 'Transfer Out';
      case 'RETURN': return 'Return';
      case 'DAMAGE': return 'Damage';
      default: return 'All Types';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SearchBar
          value={searchQuery}
          placeholder="Search by product, SKU, or reference..."
          onChangeText={handleSearch}
        />
        
        <View style={styles.filterRow}>
          <Menu
            visible={typeMenuVisible}
            onDismiss={() => setTypeMenuVisible(false)}
            anchor={
              <Chip
                mode="outlined"
                onPress={() => setTypeMenuVisible(true)}
                style={styles.chip}
                icon="filter-variant"
              >
                {getTypeFilterLabel()}
              </Chip>
            }
          >
            <Menu.Item onPress={() => { setTypeFilter('ALL'); setTypeMenuVisible(false); }} title="All Types" />
            <Menu.Item onPress={() => { setTypeFilter('PURCHASE'); setTypeMenuVisible(false); }} title="Purchase" />
            <Menu.Item onPress={() => { setTypeFilter('SALE'); setTypeMenuVisible(false); }} title="Sale" />
            <Menu.Item onPress={() => { setTypeFilter('ADJUSTMENT'); setTypeMenuVisible(false); }} title="Adjustment" />
            <Menu.Item onPress={() => { setTypeFilter('TRANSFER_IN'); setTypeMenuVisible(false); }} title="Transfer In" />
            <Menu.Item onPress={() => { setTypeFilter('TRANSFER_OUT'); setTypeMenuVisible(false); }} title="Transfer Out" />
            <Menu.Item onPress={() => { setTypeFilter('RETURN'); setTypeMenuVisible(false); }} title="Return" />
            <Menu.Item onPress={() => { setTypeFilter('DAMAGE'); setTypeMenuVisible(false); }} title="Damage" />
          </Menu>
        </View>
      </View>

      <FlatList
        data={transactions}
        renderItem={renderTransactionCard}
        keyExtractor={(item) => item.id.toString()}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="swap-horizontal"
            title="No transactions found"
            message="Try adjusting your filters"
          />
        }
        contentContainerStyle={transactions.length === 0 ? styles.emptyContainer : undefined}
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

export default TransactionsScreen;
