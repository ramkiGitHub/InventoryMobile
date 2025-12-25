/**
 * Drawer Navigator
 * Side drawer navigation with user profile and logout
 */

import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { Avatar, Text, Divider, Drawer as PaperDrawer } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, typography } from '../theme';

import BottomTabNavigator from './BottomTabNavigator';
import ReportsScreen from '../screens/reports/ReportsScreen';

const Drawer = createDrawerNavigator();

// Custom Drawer Content
const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <DrawerContentScrollView {...props} style={styles.drawerContent}>
      {/* User Profile Section */}
      <View style={styles.profileSection}>
        <Avatar.Text
          size={64}
          label={user?.name?.charAt(0).toUpperCase() || 'U'}
          style={styles.avatar}
        />
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
        <Text style={styles.userRole}>{user?.role || 'Manager'}</Text>
      </View>

      <Divider style={styles.divider} />

      {/* Navigation Items */}
      <DrawerItemList {...props} />

      <Divider style={styles.divider} />

      {/* Logout Item */}
      <PaperDrawer.Item
        label="Logout"
        icon={({ size, color }) => (
          <MaterialCommunityIcons name="logout" size={size} color={color} />
        )}
        onPress={handleLogout}
        style={styles.logoutItem}
      />
    </DrawerContentScrollView>
  );
};

export const DrawerNavigator: React.FC = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: colors.primary,
        drawerInactiveTintColor: colors.gray600,
        drawerStyle: {
          backgroundColor: colors.surface,
        },
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.textLight,
        headerShown: false, // We'll use the tab navigator's header
      }}
    >
      <Drawer.Screen
        name="Main"
        component={BottomTabNavigator}
        options={{
          drawerLabel: 'Home',
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="file-chart" size={size} color={color} />
          ),
          headerShown: true,
        }}
      />
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerContent: {
    flex: 1,
  },
  profileSection: {
    padding: spacing.lg,
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  avatar: {
    backgroundColor: colors.primaryLight,
    marginBottom: spacing.md,
  },
  userName: {
    ...typography.h3,
    color: colors.textLight,
    marginBottom: spacing.xs,
  },
  userEmail: {
    ...typography.body2,
    color: colors.textLight,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  userRole: {
    ...typography.caption,
    color: colors.textLight,
    opacity: 0.7,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  divider: {
    marginVertical: spacing.sm,
  },
  logoutItem: {
    marginHorizontal: spacing.sm,
  },
});

export default DrawerNavigator;
