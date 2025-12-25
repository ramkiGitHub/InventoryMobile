/**
 * Reports Screen
 * Main menu for available reports
 */

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { ReportCard } from '../../components/reports';

export const ReportsScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.subtitle}>Generate and export inventory reports</Text>
      </View>

      <ScrollView style={styles.content}>
        <ReportCard
          icon="chart-bar"
          title="Stock Levels Report"
          description="Current stock levels across all warehouses"
          color={colors.primary}
          onPress={() => navigation.navigate('StockLevelsReport' as never)}
        />

        <ReportCard
          icon="swap-horizontal"
          title="Inventory Movements"
          description="Transaction history and inventory changes"
          color={colors.info}
          onPress={() => navigation.navigate('InventoryMovementsReport' as never)}
        />

        <ReportCard
          icon="alert-circle"
          title="Low Stock Alerts"
          description="Products below minimum stock level"
          color={colors.warning}
          onPress={() => navigation.navigate('LowStockReport' as never)}
        />

        <ReportCard
          icon="warehouse"
          title="Warehouse Utilization"
          description="Capacity usage across warehouses"
          color={colors.success}
          onPress={() => navigation.navigate('WarehouseUtilizationReport' as never)}
        />
      </ScrollView>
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
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.h5,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body1,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
});

export default ReportsScreen;
