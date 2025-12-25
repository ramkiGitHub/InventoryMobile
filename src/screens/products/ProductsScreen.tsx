/**
 * Products Screen
 * List all products with search, filter, and pagination
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { FAB, Chip, Menu, Button, Portal, Dialog, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing } from '../../theme';
import { Loading, ErrorMessage, EmptyState } from '../../components/common';
import SearchBar from '../../components/common/SearchBar';
import ProductCard from '../../components/products/ProductCard';
import productService from '../../services/product.service';
import { Product, Status } from '../../types';
import { debounce } from '../../utils/helpers';

const ITEMS_PER_PAGE = 20;

export const ProductsScreen: React.FC = () => {
  const navigation = useNavigation();
  
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<Status | 'ALL'>('ALL');
  const [categories, setCategories] = useState<string[]>([]);
  
  // Menu states
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [statusMenuVisible, setStatusMenuVisible] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts(true);
  }, [selectedCategory, selectedStatus]);

  const fetchCategories = async () => {
    try {
      const data = await productService.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchProducts = async (reset: boolean = false) => {
    try {
      setError(null);
      if (reset) {
        setLoading(true);
        setSkip(0);
      } else {
        setLoadingMore(true);
      }

      const currentSkip = reset ? 0 : skip;
      
      let result;
      if (searchQuery) {
        result = await productService.searchProducts({
          q: searchQuery,
          category: selectedCategory || undefined,
          skip: currentSkip,
          limit: ITEMS_PER_PAGE,
        });
      } else {
        result = await productService.getProducts({
          skip: currentSkip,
          limit: ITEMS_PER_PAGE,
          include_inactive: selectedStatus !== 'ACTIVE',
        });

        // Filter by category if selected
        if (selectedCategory && result?.items) {
          result.items = result.items.filter(p => p.category === selectedCategory);
        }

        // Filter by status if not ALL
        if (selectedStatus !== 'ALL' && result?.items) {
          result.items = result.items.filter(p => p.status === selectedStatus);
        }
      }

      // Handle empty or invalid response
      if (!result || !Array.isArray(result.items)) {
        console.warn('Invalid response structure:', result);
        setProducts([]);
        setTotal(0);
        return;
      }

      // Filter out test products
      const filteredItems = result.items.filter(product => {
        const nameUpper = (product.name || '').toUpperCase();
        const skuUpper = (product.sku || '').toUpperCase();
        return !nameUpper.includes('TEST') && 
               !skuUpper.includes('TEST') &&
               !nameUpper.includes('DUMMY') &&
               !nameUpper.includes('SAMPLE');
      });

      if (reset) {
        setProducts(filteredItems);
      } else {
        setProducts(prev => [...prev, ...filteredItems]);
      }
      
      setTotal(filteredItems.length);
      setSkip(currentSkip + filteredItems.length);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleSearch = useCallback(
    debounce((text: string) => {
      setSearchQuery(text);
      fetchProducts(true);
    }, 500),
    [selectedCategory, selectedStatus]
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts(true);
  };

  const handleLoadMore = () => {
    if (!loadingMore && products.length < total) {
      fetchProducts(false);
    }
  };

  const handleProductPress = (product: Product) => {
    (navigation as any).navigate('ProductDetail', { productId: product.id });
  };

  const handleAddProduct = () => {
    (navigation as any).navigate('ProductForm');
  };

  const handleCategorySelect = (category: string | null) => {
    setSelectedCategory(category);
    setCategoryMenuVisible(false);
  };

  const handleStatusSelect = (status: Status | 'ALL') => {
    setSelectedStatus(status);
    setStatusMenuVisible(false);
  };

  const renderItem = ({ item }: { item: Product }) => (
    <ProductCard product={item} onPress={handleProductPress} />
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footer}>
        <Loading message="Loading more..." />
      </View>
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading products..." />;
  }

  if (error && products.length === 0) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => {
          setLoading(true);
          fetchProducts(true);
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <SearchBar
        value={searchQuery}
        onChangeText={handleSearch}
        placeholder="Search by SKU or name..."
      />

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        <Menu
          visible={categoryMenuVisible}
          onDismiss={() => setCategoryMenuVisible(false)}
          anchor={
            <Chip
              mode="outlined"
              selected={selectedCategory !== null}
              onPress={() => setCategoryMenuVisible(true)}
              style={styles.chip}
            >
              {selectedCategory || 'All Categories'}
            </Chip>
          }
        >
          <Menu.Item onPress={() => handleCategorySelect(null)} title="All Categories" />
          {categories.map(category => (
            <Menu.Item
              key={category}
              onPress={() => handleCategorySelect(category)}
              title={category}
            />
          ))}
        </Menu>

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

        {(selectedCategory || selectedStatus !== 'ALL' || searchQuery) && (
          <Chip
            mode="outlined"
            onPress={() => {
              setSelectedCategory(null);
              setSelectedStatus('ALL');
              setSearchQuery('');
              fetchProducts(true);
            }}
            style={styles.chip}
            icon="close"
          >
            Clear
          </Chip>
        )}
      </View>

      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <EmptyState
            icon="package-variant-closed"
            title="No Products Found"
            message={
              searchQuery
                ? "No products match your search"
                : "Start by adding your first product"
            }
          />
        }
        contentContainerStyle={products.length === 0 && styles.emptyList}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleAddProduct}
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
  footer: {
    paddingVertical: spacing.md,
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

export default ProductsScreen;
