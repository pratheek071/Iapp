import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ClientStackParamList } from '../types';
import LoanApplicationScreen from '../screens/client/LoanApplicationScreen';
import LoanStatusScreen from '../screens/client/LoanStatusScreen';
import PaymentScreen from '../screens/client/PaymentScreen';
import { colors } from '../constants/colors';
import { Text } from 'react-native';

const Tab = createBottomTabNavigator<ClientStackParamList>();

const ClientNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.background,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Tab.Screen
        name="LoanApplication"
        component={LoanApplicationScreen}
        options={{
          title: 'Apply',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📝</Text>,
        }}
      />
      <Tab.Screen
        name="LoanStatus"
        component={LoanStatusScreen}
        options={{
          title: 'My Loans',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📋</Text>,
        }}
      />
      <Tab.Screen
        name="Payment"
        component={PaymentScreen}
        options={{
          title: 'Payment',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>💳</Text>,
          tabBarButton: () => null, // Hide from tab bar, only accessible via navigation
        }}
      />
    </Tab.Navigator>
  );
};

export default ClientNavigator;

