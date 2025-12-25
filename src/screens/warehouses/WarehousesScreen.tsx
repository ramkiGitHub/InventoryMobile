/**
 * Warehouses Screen
 * Placeholder for warehouses management
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { EmptyState } from '../../components/common';
import { colors } from '../../theme';

export const WarehousesScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <EmptyState
        icon="warehouse"
        title="Warehouses"
        message="Warehouses management will be implemented in Phase 4"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

export default WarehousesScreen;
