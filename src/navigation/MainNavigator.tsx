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
import ProductDetailScreen from '../screens/products/ProductDetailScreen';
import ProductFormScreen from '../screens/products/ProductFormScreen';
import { WarehouseDetailScreen, WarehouseFormScreen } from '../screens/warehouses';
import { InventoryDetailScreen } from '../screens/inventory';
import { 
  StockLevelsReportScreen, 
  InventoryMovementsReportScreen,
  LowStockReportScreen,
  WarehouseUtilizationReportScreen
} from '../screens/reports';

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
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ title: 'Product Details' }}
      />
      <Stack.Screen
        name="ProductForm"
        component={ProductFormScreen}
        options={({ route }: any) => ({
          title: route.params?.productId ? 'Edit Product' : 'Add Product',
        })}
      />
      <Stack.Screen
        name="WarehouseDetail"
        component={WarehouseDetailScreen}
        options={{ title: 'Warehouse Details' }}
      />
      <Stack.Screen
        name="WarehouseForm"
        component={WarehouseFormScreen}
        options={({ route }: any) => ({
          title: route.params?.warehouseId ? 'Edit Warehouse' : 'Add Warehouse',
        })}
      />
      <Stack.Screen
        name="InventoryDetail"
        component={InventoryDetailScreen}
        options={{ title: 'Inventory Details' }}
      />
      <Stack.Screen
        name="StockLevelsReport"
        component={StockLevelsReportScreen}
        options={{ title: 'Stock Levels Report' }}
      />
      <Stack.Screen
        name="InventoryMovementsReport"
        component={InventoryMovementsReportScreen}
        options={{ title: 'Inventory Movements Report' }}
      />
      <Stack.Screen
        name="LowStockReport"
        component={LowStockReportScreen}
        options={{ title: 'Low Stock Alerts' }}
      />
      <Stack.Screen
        name="WarehouseUtilizationReport"
        component={WarehouseUtilizationReportScreen}
        options={{ title: 'Warehouse Utilization' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
