/**
 * Bar Chart Component
 * Simple horizontal bar chart for warehouse utilization
 */

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { colors, spacing, typography } from '../../theme';

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarChartData[];
  maxValue?: number;
  height?: number;
}

export const BarChart: React.FC<BarChartProps> = ({ data, maxValue, height = 200 }) => {
  const chartWidth = Dimensions.get('window').width - spacing.lg * 4;
  const max = maxValue || Math.max(...data.map((d) => d.value));

  return (
    <View style={[styles.container, { height }]}>
      {data.map((item, index) => {
        const barWidth = (item.value / max) * chartWidth;
        const percentage = ((item.value / max) * 100).toFixed(1);

        return (
          <View key={index} style={styles.barContainer}>
            <Text style={styles.label}>{item.label}</Text>
            <View style={styles.barWrapper}>
              <View
                style={[
                  styles.bar,
                  {
                    width: barWidth,
                    backgroundColor: item.color || colors.primary,
                  },
                ]}
              />
              <Text style={styles.value}>{item.value}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
  },
  barContainer: {
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  barWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bar: {
    height: 24,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  value: {
    ...typography.body2,
    fontWeight: '600',
    color: colors.text,
  },
});

export default BarChart;
