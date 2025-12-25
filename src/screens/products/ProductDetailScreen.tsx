/**
 * Product Detail Screen
 * Displays detailed product information with actions
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, Divider, IconButton } from 'react-native-paper';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { Loading, ErrorMessage, StatusBadge } from '../../components/common';
import productService from '../../services/product.service';
import { Product } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

type ProductDetailRouteProp = RouteProp<{ params: { productId: number } }, 'params'>;

export const ProductDetailScreen: React.FC = () => {
  const route = useRoute<ProductDetailRouteProp>();
  const navigation = useNavigation();
  const { productId } = route.params;

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await productService.getProductById(productId);
      setProduct(data);
    } catch (err: any) {
      console.error('Error fetching product:', err);
      setError(err.response?.data?.detail || 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    (navigation as any).navigate('ProductForm', { productId });
  };

  const handleActivate = async () => {
    try {
      setActionLoading(true);
      await productService.activateProduct(productId);
      Alert.alert('Success', 'Product activated successfully');
      fetchProduct();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.detail || 'Failed to activate product');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivate = async () => {
    Alert.alert(
      'Deactivate Product',
      'Are you sure you want to deactivate this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(true);
              await productService.deactivateProduct(productId);
              Alert.alert('Success', 'Product deactivated successfully');
              fetchProduct();
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.detail || 'Failed to deactivate product');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleArchive = async () => {
    Alert.alert(
      'Archive Product',
      'Are you sure you want to archive this product? This action can be reversed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(true);
              await productService.archiveProduct(productId);
              Alert.alert('Success', 'Product archived successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.detail || 'Failed to archive product');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <Loading message="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <ErrorMessage
        message={error || 'Product not found'}
        onRetry={fetchProduct}
      />
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header with Icon */}
      <Card style={styles.card}>
        <Card.Content style={styles.headerContent}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons
              name="package-variant"
              size={80}
              color={colors.primary}
            />
          </View>
          <StatusBadge status={product.status} />
        </Card.Content>
      </Card>

      {/* Basic Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>SKU</Text>
            <Text style={styles.value}>{product.sku}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{product.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Category</Text>
            <Text style={styles.value}>{product.category}</Text>
          </View>
          
          {product.manufacturer && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Manufacturer</Text>
              <Text style={styles.value}>{product.manufacturer}</Text>
            </View>
          )}
          
          {product.description && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.valueMultiline}>{product.description}</Text>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Pricing */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Unit Price</Text>
            <Text style={styles.priceValue}>{formatCurrency(product.price)}</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Stock Levels */}
      {(product.min_stock_level || product.max_stock_level) && (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Stock Management</Text>
            <Divider style={styles.divider} />
            
            {product.min_stock_level && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Minimum Stock Level</Text>
                <Text style={styles.value}>{product.min_stock_level} units</Text>
              </View>
            )}
            
            {product.max_stock_level && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Maximum Stock Level</Text>
                <Text style={styles.value}>{product.max_stock_level} units</Text>
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Audit Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Audit Information</Text>
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Created</Text>
            <Text style={styles.value}>{formatDate(product.created_at)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Last Updated</Text>
            <Text style={styles.value}>{formatDate(product.updated_at)}</Text>
          </View>
          
          {product.archived_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Archived</Text>
              <Text style={styles.value}>{formatDate(product.archived_at)}</Text>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Action Buttons */}
      <Card style={styles.card}>
        <Card.Content>
          <Button
            mode="contained"
            onPress={handleEdit}
            disabled={actionLoading}
            style={styles.button}
            icon="pencil"
          >
            Edit Product
          </Button>
          
          {product.status === 'ACTIVE' && (
            <Button
              mode="outlined"
              onPress={handleDeactivate}
              disabled={actionLoading}
              style={styles.button}
              icon="pause-circle"
              textColor={colors.warning}
            >
              Deactivate
            </Button>
          )}
          
          {product.status === 'INACTIVE' && (
            <Button
              mode="outlined"
              onPress={handleActivate}
              disabled={actionLoading}
              style={styles.button}
              icon="play-circle"
              textColor={colors.success}
            >
              Activate
            </Button>
          )}
          
          {product.status !== 'ARCHIVED' && (
            <Button
              mode="outlined"
              onPress={handleArchive}
              disabled={actionLoading}
              style={styles.button}
              icon="archive"
              textColor={colors.error}
            >
              Archive Product
            </Button>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    margin: spacing.md,
    ...shadows.medium,
  },
  headerContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  divider: {
    marginBottom: spacing.md,
  },
  infoRow: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  value: {
    ...typography.body1,
    color: colors.text,
  },
  valueMultiline: {
    ...typography.body1,
    color: colors.text,
    lineHeight: 22,
  },
  priceValue: {
    ...typography.h3,
    color: colors.success,
    fontWeight: 'bold',
  },
  button: {
    marginBottom: spacing.sm,
  },
});

export default ProductDetailScreen;
