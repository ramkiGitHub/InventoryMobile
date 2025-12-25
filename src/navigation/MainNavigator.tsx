/**
 * Main Navigator
 * Stack navigator with bottom tabs and header with logout
 */

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { IconButton, Menu } from 'react-native-paper';
import { Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import BottomTabNavigator from './BottomTabNavigator';
import ReportsScreen from '../screens/reports/ReportsScreen';

const Stack = createStackNavigator();

export const MainNavigator: React.FC = () => {
  const { logout, user } = useAuth();
  const [menuVisible, setMenuVisible] = React.useState(false);

  const handleLogout = () => {
    setMenuVisible(false);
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

  const HeaderRight = () => (
    <Menu
      visible={menuVisible}
      onDismiss={() => setMenuVisible(false)}
      anchor={
        <IconButton
          icon="account-circle"
          iconColor={colors.textLight}
          size={28}
          onPress={() => setMenuVisible(true)}
        />
      }
    >
      <Menu.Item
        leadingIcon="account"
        title={user?.name || 'User'}
        disabled
      />
      <Menu.Item
        leadingIcon="email"
        title={user?.email || ''}
        titleStyle={{ fontSize: 12 }}
        disabled
      />
      <Menu.Item
        leadingIcon="logout"
        onPress={handleLogout}
        title="Logout"
      />
    </Menu>
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.textLight,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerRight: () => <HeaderRight />,
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={BottomTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ title: 'Reports & Analytics' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
