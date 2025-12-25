/**
 * Skeleton Loader Component
 * Animated placeholder for loading states
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing } from '../../theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={[{ width: width as any, height: height as any, borderRadius: borderRadius as any }, style]}>
      <Animated.View
        style={[
          styles.skeleton,
          {
            width: '100%' as any,
            height: '100%' as any,
            borderRadius: borderRadius as any,
            opacity,
          },
        ]}
      />
    </View>
  );
};

interface SkeletonCardProps {
  showImage?: boolean;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ showImage = true }) => {
  return (
    <View style={styles.card}>
      {showImage && <Skeleton width="100%" height={150} style={styles.image} />}
      <View style={styles.cardContent}>
        <Skeleton width="70%" height={20} style={styles.title} />
        <Skeleton width="50%" height={16} style={styles.subtitle} />
        <View style={styles.row}>
          <Skeleton width="30%" height={16} />
          <Skeleton width="30%" height={16} />
        </View>
      </View>
    </View>
  );
};

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.listItem}>
          <Skeleton width={50} height={50} borderRadius={25} />
          <View style={styles.listItemContent}>
            <Skeleton width="80%" height={18} style={styles.listItemTitle} />
            <Skeleton width="60%" height={14} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.gray200,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  image: {
    marginBottom: 0,
  },
  cardContent: {
    padding: spacing.md,
  },
  title: {
    marginBottom: spacing.sm,
  },
  subtitle: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  list: {
    padding: spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listItemContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  listItemTitle: {
    marginBottom: spacing.xs,
  },
});

export default Skeleton;
