/**
 * Inventory Detail Screen
 * Display detailed inventory information with actions
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card, Text, Button, Divider, ProgressBar } from 'react-native-paper';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { Loading, ErrorMessage, StatusBadge } from '../../components/common';
import inventoryService from '../../services/inventory.service';
import { InventoryLevel, Product, Warehouse } from '../../types';
import { formatDateTime } from '../../utils/formatters';

type InventoryDetailRouteProp = RouteProp<{ params: { inventoryId: number } }, 'params'>;

export const InventoryDetailScreen: React.FC = () => {
  const route = useRoute<InventoryDetailRouteProp>();
  const navigation = useNavigation();
  const { inventoryId } = route.params;

  const [loading, setLoading] = useState(true);
  const [inventory, setInventory] = useState<InventoryLevel | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInventoryDetails();
  }, [inventoryId]);

  const fetchInventoryDetails = async () => {
    try {
      setError(null);
      setLoading(true);

      const inventoryData = await inventoryService.getInventoryById(inventoryId);
      setInventory(inventoryData);

      // Fetch product and warehouse details in parallel
      const [productData, warehouseData] = await Promise.all([
        inventoryService.getProduct(inventoryData.product_id),
        inventoryService.getWarehouse(inventoryData.warehouse_id),
      ]);

      setProduct(productData);
      setWarehouse(warehouseData);
    } catch (err: any) {
      console.error('Error fetching inventory details:', err);
      setError(err.response?.data?.detail || 'Failed to load inventory details');
    } finally {
      setLoading(false);
    }
  };

  const getStockColor = (): string => {
    if (!inventory) return colors.textSecondary;
    if (inventory.quantity === 0) return colors.error;
    if (inventory.is_low_stock) return colors.warning;
    if (inventory.is_overstocked) return colors.info;
    return colors.success;
  };

  const getStockStatusText = (): string => {
    if (!inventory) return 'Unknown';
    if (inventory.quantity === 0) return 'OUT OF STOCK';
    if (inventory.is_low_stock) return 'LOW STOCK';
    if (inventory.is_overstocked) return 'OVERSTOCKED';
    return 'IN STOCK';
  };

  const getStockPercentage = (): number => {
    if (!inventory || !inventory.maximum_stock_level) return 0;
    return Math.min((inventory.quantity / inventory.maximum_stock_level) * 100, 100);
  };

  const handleViewProduct = () => {
    if (product) {
      (navigation as any).navigate('ProductDetail', { productId: product.id });
    }
  };

  const handleViewWarehouse = () => {
    if (warehouse) {
      (navigation as any).navigate('WarehouseDetail', { warehouseId: warehouse.id });
    }
  };

  if (loading) {
    return <Loading message="Loading inventory details..." />;
  }

  if (error || !inventory) {
    return (
      <ErrorMessage
        message={error || 'Inventory not found'}
        onRetry={fetchInventoryDetails}
      />
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header with Stock Status */}
      <Card style={styles.card}>
        <Card.Content style={styles.headerContent}>
          <View style={[styles.stockRing, { borderColor: getStockColor() }]}>
            <View style={styles.stockRingInner}>
              <Text style={[styles.quantityLarge, { color: getStockColor() }]}>
                {inventory.quantity}
              </Text>
              <Text style={styles.unitText}>units</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStockColor() }]}>
            <Text style={styles.statusText}>{getStockStatusText()}</Text>
          </View>
          {inventory.reserved_quantity > 0 && (
            <Text style={styles.reservedText}>
              {inventory.reserved_quantity} units reserved
            </Text>
          )}
        </Card.Content>
      </Card>

      {/* Product Information Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>Product Information</Text>
            {product && (
              <TouchableOpacity onPress={handleViewProduct}>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={24}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}
          </View>
          <Divider style={styles.divider} />
          
          {product ? (
            <>
              <View style={styles.productRow}>
                <View style={styles.productIcon}>
                  <MaterialCommunityIcons
                    name="cube-outline"
                    size={40}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productSku}>SKU: {product.sku}</Text>
                  <Text style={styles.productCategory}>{product.category}</Text>
                  {product.manufacturer && (
                    <Text style={styles.manufacturer}>
                      Mfr: {product.manufacturer}
                    </Text>
                  )}
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.loadingText}>Loading product details...</Text>
          )}
        </Card.Content>
      </Card>

      {/* Warehouse Information Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>Warehouse Location</Text>
            {warehouse && (
              <TouchableOpacity onPress={handleViewWarehouse}>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={24}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}
          </View>
          <Divider style={styles.divider} />
          
          {warehouse ? (
            <View style={styles.warehouseRow}>
              <View style={styles.warehouseIcon}>
                <MaterialCommunityIcons
                  name="warehouse"
                  size={40}
                  color={colors.secondary}
                />
              </View>
              <View style={styles.warehouseInfo}>
                <Text style={styles.warehouseName}>{warehouse.name}</Text>
                <Text style={styles.warehouseCode}>Code: {warehouse.code}</Text>
                <Text style={styles.warehouseCity}>
                  <MaterialCommunityIcons name="map-marker" size={14} /> {warehouse.city}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={styles.loadingText}>Loading warehouse details...</Text>
          )}
        </Card.Content>
      </Card>

      {/* Stock Details Card */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Stock Details</Text>
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Current Quantity</Text>
            <Text style={[styles.valueHighlight, { color: getStockColor() }]}>
              {inventory.quantity} units
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Available Quantity</Text>
            <Text style={styles.value}>{inventory.available_quantity} units</Text>
          </View>

          {inventory.reserved_quantity > 0 && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Reserved Quantity</Text>
              <Text style={[styles.value, { color: colors.warning }]}>
                {inventory.reserved_quantity} units
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.label}>Minimum Level</Text>
            <Text style={styles.value}>
              {inventory.minimum_stock_level > 0 
                ? `${inventory.minimum_stock_level} units` 
                : 'Not set'}
            </Text>
          </View>

          {inventory.maximum_stock_level && (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Maximum Level</Text>
                <Text style={styles.value}>{inventory.maximum_stock_level} units</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.label}>Available Space</Text>
                <Text style={styles.value}>
                  {inventory.maximum_stock_level - inventory.quantity} units
                </Text>
              </View>

              <View style={styles.progressSection}>
                <Text style={styles.progressLabel}>Capacity Utilization</Text>
                <ProgressBar
                  progress={getStockPercentage() / 100}
                  color={getStockColor()}
                  style={styles.progressBar}
                />
                <Text style={styles.progressText}>
                  {getStockPercentage().toFixed(1)}% filled
                </Text>
              </View>
            </>
          )}

          {inventory.reorder_point && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Reorder Point</Text>
              <Text style={styles.value}>{inventory.reorder_point} units</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.label}>Last Updated</Text>
            <Text style={styles.value}>{formatDateTime(inventory.updated_at)}</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Divider style={styles.divider} />
          
          <Button
            mode="outlined"
            onPress={handleViewProduct}
            disabled={!product}
            style={styles.actionButton}
            icon="package-variant"
          >
            View Product Details
          </Button>
          
          <Button
            mode="outlined"
            onPress={handleViewWarehouse}
            disabled={!warehouse}
            style={styles.actionButton}
            icon="warehouse"
          >
            View Warehouse Details
          </Button>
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
  stockRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  stockRingInner: {
    alignItems: 'center',
  },
  quantityLarge: {
    ...typography.h1,
    fontSize: 48,
    fontWeight: 'bold',
  },
  unitText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    marginBottom: spacing.sm,
  },
  statusText: {
    ...typography.caption,
    color: colors.textLight,
    fontWeight: '600',
  },
  reservedText: {
    ...typography.caption,
    color: colors.warning,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
  },
  divider: {
    marginBottom: spacing.md,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    ...typography.body1,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  productSku: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  productCategory: {
    ...typography.caption,
    color: colors.primary,
  },
  manufacturer: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  warehouseRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warehouseIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${colors.secondary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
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
  warehouseCode: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs / 2,
  },
  warehouseCity: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  loadingText: {
    ...typography.body2,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  label: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  value: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '500',
  },
  valueHighlight: {
    ...typography.body1,
    fontWeight: 'bold',
    fontSize: 18,
  },
  progressSection: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  progressLabel: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: spacing.xs,
  },
  progressText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  actionButton: {
    marginBottom: spacing.sm,
  },
});

export default InventoryDetailScreen;
