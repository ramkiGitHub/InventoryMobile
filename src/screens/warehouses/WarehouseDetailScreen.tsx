/**
 * Warehouse Detail Screen
 * Displays detailed warehouse information with actions
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, Divider } from 'react-native-paper';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { Loading, ErrorMessage, StatusBadge } from '../../components/common';
import warehouseService from '../../services/warehouse.service';
import { Warehouse } from '../../types';
import { formatDate } from '../../utils/formatters';

type WarehouseDetailRouteProp = RouteProp<{ params: { warehouseId: number } }, 'params'>;

export const WarehouseDetailScreen: React.FC = () => {
  const route = useRoute<WarehouseDetailRouteProp>();
  const navigation = useNavigation();
  const { warehouseId } = route.params;

  const [loading, setLoading] = useState(true);
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchWarehouse();
  }, [warehouseId]);

  const fetchWarehouse = async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await warehouseService.getWarehouseById(warehouseId);
      setWarehouse(data);
    } catch (err: any) {
      console.error('Error fetching warehouse:', err);
      setError(err.response?.data?.detail || 'Failed to load warehouse details');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    (navigation as any).navigate('WarehouseForm', { warehouseId });
  };

  const handleActivate = async () => {
    try {
      setActionLoading(true);
      await warehouseService.activateWarehouse(warehouseId);
      Alert.alert('Success', 'Warehouse activated successfully');
      fetchWarehouse();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.detail || 'Failed to activate warehouse');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivate = async () => {
    Alert.alert(
      'Deactivate Warehouse',
      'Are you sure you want to deactivate this warehouse?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(true);
              await warehouseService.deactivateWarehouse(warehouseId);
              Alert.alert('Success', 'Warehouse deactivated successfully');
              fetchWarehouse();
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.detail || 'Failed to deactivate warehouse');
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
      'Archive Warehouse',
      'Are you sure you want to archive this warehouse? This action can be reversed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(true);
              await warehouseService.archiveWarehouse(warehouseId);
              Alert.alert('Success', 'Warehouse archived successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.detail || 'Failed to archive warehouse');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <Loading message="Loading warehouse details..." />;
  }

  if (error || !warehouse) {
    return (
      <ErrorMessage
        message={error || 'Warehouse not found'}
        onRetry={fetchWarehouse}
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
              name="warehouse"
              size={80}
              color={colors.primary}
            />
          </View>
          <Text style={styles.headerTitle}>{warehouse.name}</Text>
          <StatusBadge status={warehouse.status} />
        </Card.Content>
      </Card>

      {/* Basic Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Code</Text>
            <Text style={styles.value}>{warehouse.code}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{warehouse.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>City</Text>
            <Text style={styles.value}>{warehouse.city}</Text>
          </View>
          
          {warehouse.address && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Address</Text>
              <Text style={styles.valueMultiline}>{warehouse.address}</Text>
            </View>
          )}

          {warehouse.capacity && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Capacity</Text>
              <Text style={styles.value}>{warehouse.capacity} units</Text>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Contact Information */}
      {(warehouse.contact_person || warehouse.contact_phone || warehouse.contact_email) && (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <Divider style={styles.divider} />
            
            {warehouse.contact_person && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Contact Person</Text>
                <Text style={styles.value}>{warehouse.contact_person}</Text>
              </View>
            )}
            
            {warehouse.contact_phone && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.value}>{warehouse.contact_phone}</Text>
              </View>
            )}
            
            {warehouse.contact_email && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{warehouse.contact_email}</Text>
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
            <Text style={styles.value}>{formatDate(warehouse.created_at)}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Last Updated</Text>
            <Text style={styles.value}>{formatDate(warehouse.updated_at)}</Text>
          </View>
          
          {warehouse.archived_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Archived</Text>
              <Text style={styles.value}>{formatDate(warehouse.archived_at)}</Text>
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
            Edit Warehouse
          </Button>
          
          {warehouse.status === 'ACTIVE' && (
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
          
          {warehouse.status === 'INACTIVE' && (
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
          
          {warehouse.status !== 'ARCHIVED' && (
            <Button
              mode="outlined"
              onPress={handleArchive}
              disabled={actionLoading}
              style={styles.button}
              icon="archive"
              textColor={colors.error}
            >
              Archive Warehouse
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
  headerTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.sm,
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
  button: {
    marginBottom: spacing.sm,
  },
});

export default WarehouseDetailScreen;
