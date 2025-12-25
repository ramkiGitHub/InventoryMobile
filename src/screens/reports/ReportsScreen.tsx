/**
 * Reports Screen
 * Placeholder for reports and export
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { EmptyState } from '../../components/common';
import { colors } from '../../theme';

export const ReportsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <EmptyState
        icon="file-chart"
        title="Reports"
        message="Reports and export will be implemented in Phase 7"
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

export default ReportsScreen;
