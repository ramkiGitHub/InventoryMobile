/**
 * Inventory Screen
 * Placeholder for inventory management
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { EmptyState } from '../../components/common';
import { colors } from '../../theme';

export const InventoryScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <EmptyState
        icon="cube-outline"
        title="Inventory"
        message="Inventory management will be implemented in Phase 5"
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

export default InventoryScreen;
