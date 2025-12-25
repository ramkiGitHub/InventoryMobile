/**
 * Products Screen
 * Placeholder for products management
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { EmptyState } from '../../components/common';
import { colors, spacing } from '../../theme';

export const ProductsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <EmptyState
        icon="package-variant"
        title="Products"
        message="Products management will be implemented in Phase 3"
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

export default ProductsScreen;
