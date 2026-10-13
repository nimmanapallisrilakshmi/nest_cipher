import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, FileLock2, ScanSearch, KeyRound, History, Layers } from 'lucide-react-native';
import { MainTabParamList } from '../types';
import { colors } from '../theme';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { ProtectFileScreen } from '../screens/dashboard/ProtectFileScreen';
import { ScanRecoverScreen } from '../screens/dashboard/ScanRecoverScreen';
import { SecurityKeysScreen } from '../screens/dashboard/SecurityKeysScreen';
import { ActivityScreen } from '../screens/dashboard/ActivityScreen';
import { ProtectionLayersScreen } from '../screens/dashboard/ProtectionLayersScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.red,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: '#f4f8f7',
          borderTopColor: colors.line,
          paddingBottom: 4,
          paddingTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Protect"
        component={ProtectFileScreen}
        options={{
          tabBarLabel: 'Protect',
          tabBarIcon: ({ color, size }) => <FileLock2 color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="ScanRecover"
        component={ScanRecoverScreen}
        options={{
          tabBarLabel: 'Scan',
          tabBarIcon: ({ color, size }) => <ScanSearch color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="SecurityKeys"
        component={SecurityKeysScreen}
        options={{
          tabBarLabel: 'Keys',
          tabBarIcon: ({ color, size }) => <KeyRound color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Activity"
        component={ActivityScreen}
        options={{
          tabBarIcon: ({ color, size }) => <History color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="ProtectionLayers"
        component={ProtectionLayersScreen}
        options={{
          tabBarLabel: 'Layers',
          tabBarIcon: ({ color, size }) => <Layers color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};
