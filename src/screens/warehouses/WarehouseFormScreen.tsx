/**
 * Warehouse Form Screen
 * Add or Edit warehouse with validation
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Card, Text, Menu } from 'react-native-paper';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { colors, spacing, typography, shadows } from '../../theme';
import { Loading, ErrorMessage } from '../../components/common';
import warehouseService from '../../services/warehouse.service';
import { Warehouse, WarehouseCreate, WarehouseUpdate } from '../../types';
import { isValidEmail, isValidPhone } from '../../utils/validators';

type WarehouseFormRouteProp = RouteProp<{ params?: { warehouseId?: number } }, 'params'>;

export const WarehouseFormScreen: React.FC = () => {
  const route = useRoute<WarehouseFormRouteProp>();
  const navigation = useNavigation();
  const warehouseId = route.params?.warehouseId;
  const isEdit = !!warehouseId;

  // Form state
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [capacity, setCapacity] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const [cities, setCities] = useState<string[]>([]);
  const [cityMenuVisible, setCityMenuVisible] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchCities();
    if (isEdit) {
      fetchWarehouse();
    }
  }, []);

  const fetchCities = async () => {
    try {
      const data = await warehouseService.getCities();
      setCities(data || []);
    } catch (err) {
      console.error('Error fetching cities:', err);
      // Set default Indian cities if API fails
      setCities(['Bangalore', 'Hyderabad', 'Mumbai', 'New Delhi', 'Kolkata', 'Chennai', 'Pune']);
    }
  };

  const fetchWarehouse = async () => {
    try {
      setError(null);
      const data = await warehouseService.getWarehouseById(warehouseId!);
      setCode(data.code);
      setName(data.name);
      setCity(data.city);
      setAddress(data.address || '');
      setCapacity(data.capacity?.toString() || '');
      setContactPerson(data.contact_person || '');
      setContactPhone(data.contact_phone || '');
      setContactEmail(data.contact_email || '');
    } catch (err: any) {
      console.error('Error fetching warehouse:', err);
      setError(err.response?.data?.detail || 'Failed to load warehouse');
    } finally {
      setLoading(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!code.trim()) {
      newErrors.code = 'Warehouse code is required';
    } else if (code.length < 2) {
      newErrors.code = 'Code must be at least 2 characters';
    }

    if (!name.trim()) {
      newErrors.name = 'Warehouse name is required';
    } else if (name.length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }

    if (!city.trim()) {
      newErrors.city = 'City is required';
    }

    if (capacity && (isNaN(parseInt(capacity)) || parseInt(capacity) <= 0)) {
      newErrors.capacity = 'Capacity must be a positive number';
    }

    if (contactEmail && !isValidEmail(contactEmail)) {
      newErrors.contactEmail = 'Invalid email format';
    }

    if (contactPhone && !isValidPhone(contactPhone)) {
      newErrors.contactPhone = 'Invalid phone number (10 digits)';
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

      const warehouseData: WarehouseCreate | WarehouseUpdate = {
        name: name.trim(),
        city: city.trim(),
        address: address.trim() || undefined,
        capacity: capacity ? parseInt(capacity) : undefined,
        contact_person: contactPerson.trim() || undefined,
        contact_phone: contactPhone.trim() || undefined,
        contact_email: contactEmail.trim() || undefined,
      };

      if (isEdit) {
        await warehouseService.updateWarehouse(warehouseId!, warehouseData);
        Alert.alert('Success', 'Warehouse updated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await warehouseService.createWarehouse({
          code: code.trim(),
          ...warehouseData,
        } as WarehouseCreate);
        Alert.alert('Success', 'Warehouse created successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: any) {
      console.error('Error saving warehouse:', err);
      Alert.alert(
        'Error',
        err.response?.data?.detail || 'Failed to save warehouse'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading message="Loading warehouse..." />;
  }

  if (error && isEdit) {
    return <ErrorMessage message={error} onRetry={fetchWarehouse} />;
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
              label="Warehouse Code *"
              value={code}
              onChangeText={setCode}
              mode="outlined"
              disabled={isEdit}
              error={!!errors.code}
              style={styles.input}
            />
            {errors.code && <Text style={styles.errorText}>{errors.code}</Text>}

            <TextInput
              label="Warehouse Name *"
              value={name}
              onChangeText={setName}
              mode="outlined"
              error={!!errors.name}
              style={styles.input}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            <Menu
              visible={cityMenuVisible}
              onDismiss={() => setCityMenuVisible(false)}
              anchor={
                <TextInput
                  label="City *"
                  value={city}
                  onChangeText={setCity}
                  mode="outlined"
                  right={<TextInput.Icon icon="menu-down" onPress={() => setCityMenuVisible(true)} />}
                  error={!!errors.city}
                  style={styles.input}
                  placeholder="Type or select city"
                />
              }
            >
              {cities.length > 0 ? (
                cities.map(cityName => (
                  <Menu.Item
                    key={cityName}
                    onPress={() => {
                      setCity(cityName);
                      setCityMenuVisible(false);
                    }}
                    title={cityName}
                  />
                ))
              ) : (
                <Menu.Item title="No cities available" disabled />
              )}
            </Menu>
            {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}

            <TextInput
              label="Address"
              value={address}
              onChangeText={setAddress}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <TextInput
              label="Capacity (units)"
              value={capacity}
              onChangeText={setCapacity}
              mode="outlined"
              keyboardType="number-pad"
              error={!!errors.capacity}
              style={styles.input}
            />
            {errors.capacity && <Text style={styles.errorText}>{errors.capacity}</Text>}
          </Card.Content>
        </Card>

        {/* Contact Information */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Contact Information</Text>

            <TextInput
              label="Contact Person"
              value={contactPerson}
              onChangeText={setContactPerson}
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Contact Phone"
              value={contactPhone}
              onChangeText={setContactPhone}
              mode="outlined"
              keyboardType="phone-pad"
              error={!!errors.contactPhone}
              style={styles.input}
              placeholder="10-digit phone number"
            />
            {errors.contactPhone && (
              <Text style={styles.errorText}>{errors.contactPhone}</Text>
            )}

            <TextInput
              label="Contact Email"
              value={contactEmail}
              onChangeText={setContactEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              error={!!errors.contactEmail}
              style={styles.input}
            />
            {errors.contactEmail && (
              <Text style={styles.errorText}>{errors.contactEmail}</Text>
            )}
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
            {isEdit ? 'Update Warehouse' : 'Create Warehouse'}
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

export default WarehouseFormScreen;
