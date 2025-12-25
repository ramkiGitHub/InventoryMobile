/**
 * KPI Card Component
 * Displays key performance indicator with icon and trend
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { formatNumber, formatCurrency } from '../../utils/formatters';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: string;
  color?: string;
  isCurrency?: boolean;
  onPress?: () => void;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  icon,
  color = colors.primary,
  isCurrency = false,
  onPress,
}) => {
  const formattedValue = isCurrency
    ? formatCurrency(value as number)
    : typeof value === 'number'
    ? formatNumber(value)
    : value;

  const CardWrapper = onPress ? TouchableOpacity : View;
  const accessibilityLabel = `${title}: ${formattedValue}`;

  return (
    <CardWrapper
      onPress={onPress}
      activeOpacity={0.7}
      accessible={true}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityHint={onPress ? `View detailed ${title}` : undefined}
    >
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
              <MaterialCommunityIcons name={icon as any} size={24} color={color} />
            </View>
          </View>
          <Text style={styles.value}>{formattedValue}</Text>
          <Text style={styles.title}>{title}</Text>
        </Card.Content>
      </Card>
    </CardWrapper>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: spacing.xs,
    ...shadows.medium,
  },
  content: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.body2,
    color: colors.textSecondary,
  },
});

export default KPICard;
