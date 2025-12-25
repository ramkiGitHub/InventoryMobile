/**
 * Transactions Screen
 * Placeholder for transactions management
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { EmptyState } from '../../components/common';
import { colors } from '../../theme';

export const TransactionsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <EmptyState
        icon="swap-horizontal"
        title="Transactions"
        message="Transactions management will be implemented in Phase 6"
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

export default TransactionsScreen;
