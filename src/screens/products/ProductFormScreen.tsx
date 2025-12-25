/**
 * Product Form Screen
 * Add or Edit product with validation
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Card, Text, Menu, RadioButton } from 'react-native-paper';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, spacing, typography, shadows } from '../../theme';
import { Loading, ErrorMessage } from '../../components/common';
import productService from '../../services/product.service';
import { Product, ProductCreate, ProductUpdate, Status } from '../../types';

type ProductFormRouteProp = RouteProp<{ params?: { productId?: number } }, 'params'>;

export const ProductFormScreen: React.FC = () => {
  const route = useRoute<ProductFormRouteProp>();
  const navigation = useNavigation();
  const productId = route.params?.productId;
  const isEdit = !!productId;

  // Form state
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [minStockLevel, setMinStockLevel] = useState('');
  const [maxStockLevel, setMaxStockLevel] = useState('');
  const [status, setStatus] = useState<Status>('ACTIVE');

  const [categories, setCategories] = useState<string[]>([]);
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchProduct();
    }
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await productService.getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
      // Set default categories if API fails
      setCategories(['Laptops', 'Desktops', 'Monitors', 'Keyboards', 'Mice', 'Accessories']);
    }
  };

  const fetchProduct = async () => {
    try {
      setError(null);
      const data = await productService.getProductById(productId!);
      setSku(data.sku);
      setName(data.name);
      setCategory(data.category);
      setManufacturer(data.manufacturer || '');
      setPrice(data.price.toString());
      setDescription(data.description || '');
      setMinStockLevel(data.min_stock_level?.toString() || '');
      setMaxStockLevel(data.max_stock_level?.toString() || '');
      setStatus(data.status);
    } catch (err: any) {
      console.error('Error fetching product:', err);
      setError(err.response?.data?.detail || 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!sku.trim()) {
      newErrors.sku = 'SKU is required';
    } else if (sku.length < 2) {
      newErrors.sku = 'SKU must be at least 2 characters';
    }

    if (!name.trim()) {
      newErrors.name = 'Product name is required';
    } else if (name.length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }

    if (!category.trim()) {
      newErrors.category = 'Category is required';
    }

    if (!price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      newErrors.price = 'Price must be a positive number';
    }

    if (minStockLevel && (isNaN(parseInt(minStockLevel)) || parseInt(minStockLevel) < 0)) {
      newErrors.minStockLevel = 'Must be a non-negative number';
    }

    if (maxStockLevel && (isNaN(parseInt(maxStockLevel)) || parseInt(maxStockLevel) < 0)) {
      newErrors.maxStockLevel = 'Must be a non-negative number';
    }

    if (
      minStockLevel &&
      maxStockLevel &&
      parseInt(minStockLevel) > parseInt(maxStockLevel)
    ) {
      newErrors.maxStockLevel = 'Max must be greater than min';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    try {
      setSaving(true);

      const productData: ProductCreate | ProductUpdate = {
        name: name.trim(),
        category: category.trim(),
        price: parseFloat(price),
        description: description.trim() || undefined,
        manufacturer: manufacturer.trim() || undefined,
        min_stock_level: minStockLevel ? parseInt(minStockLevel) : undefined,
        max_stock_level: maxStockLevel ? parseInt(maxStockLevel) : undefined,
      };

      if (isEdit) {
        await productService.updateProduct(productId!, productData);
        Alert.alert('Success', 'Product updated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await productService.createProduct({
          sku: sku.trim(),
          ...productData,
        } as ProductCreate);
        Alert.alert('Success', 'Product created successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: any) {
      console.error('Error saving product:', err);
      Alert.alert(
        'Error',
        err.response?.data?.detail || 'Failed to save product'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading message="Loading product..." />;
  }

  if (error && isEdit) {
    return <ErrorMessage message={error} onRetry={fetchProduct} />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll}>
        {/* Basic Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <TextInput
              label="SKU *"
              value={sku}
              onChangeText={setSku}
              mode="outlined"
              disabled={isEdit}
              error={!!errors.sku}
              style={styles.input}
            />
            {errors.sku && <Text style={styles.errorText}>{errors.sku}</Text>}

            <TextInput
              label="Product Name *"
              value={name}
              onChangeText={setName}
              mode="outlined"
              error={!!errors.name}
              style={styles.input}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            <Menu
              visible={categoryMenuVisible}
              onDismiss={() => setCategoryMenuVisible(false)}
              anchor={
                <TextInput
                  label="Category *"
                  value={category}
                  onChangeText={setCategory}
                  mode="outlined"
                  right={<TextInput.Icon icon="menu-down" onPress={() => setCategoryMenuVisible(true)} />}
                  error={!!errors.category}
                  style={styles.input}
                  placeholder="Type or select category"
                />
              }
            >
              {categories.length > 0 ? (
                categories.map(cat => (
                  <Menu.Item
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      setCategoryMenuVisible(false);
                    }}
                    title={cat}
                  />
                ))
              ) : (
                <Menu.Item title="No categories available" disabled />
              )}
            </Menu>
            {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}

            <TextInput
              label="Manufacturer"
              value={manufacturer}
              onChangeText={setManufacturer}
              mode="outlined"
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Pricing */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Pricing</Text>

            <TextInput
              label="Unit Price (₹) *"
              value={price}
              onChangeText={setPrice}
              mode="outlined"
              keyboardType="decimal-pad"
              left={<TextInput.Affix text="₹" />}
              error={!!errors.price}
              style={styles.input}
            />
            {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
          </Card.Content>
        </Card>

        {/* Stock Management */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Stock Levels</Text>

            <TextInput
              label="Minimum Stock Level"
              value={minStockLevel}
              onChangeText={setMinStockLevel}
              mode="outlined"
              keyboardType="number-pad"
              error={!!errors.minStockLevel}
              style={styles.input}
            />
            {errors.minStockLevel && (
              <Text style={styles.errorText}>{errors.minStockLevel}</Text>
            )}

            <TextInput
              label="Maximum Stock Level"
              value={maxStockLevel}
              onChangeText={setMaxStockLevel}
              mode="outlined"
              keyboardType="number-pad"
              error={!!errors.maxStockLevel}
              style={styles.input}
            />
            {errors.maxStockLevel && (
              <Text style={styles.errorText}>{errors.maxStockLevel}</Text>
            )}
          </Card.Content>
        </Card>

        {/* Description */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Description</Text>

            <TextInput
              label="Product Description"
              value={description}
              onChangeText={setDescription}
              mode="outlined"
              multiline
              numberOfLines={4}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.button}
          >
            {isEdit ? 'Update Product' : 'Create Product'}
          </Button>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            disabled={saving}
            style={styles.button}
          >
            Cancel
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  card: {
    margin: spacing.md,
    ...shadows.medium,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  input: {
    marginBottom: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
    marginLeft: spacing.sm,
  },
  actions: {
    padding: spacing.md,
  },
  button: {
    marginBottom: spacing.sm,
  },
});

export default ProductFormScreen;
