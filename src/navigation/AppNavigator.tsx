import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useAuth } from '../hooks/useAuth';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { colors } from '../constants/colors';

// Auth Screens
import RoleSelectionScreen from '../screens/auth/RoleSelectionScreen';
import PhoneAuthScreen from '../screens/auth/PhoneAuthScreen';
import ClientRegistrationScreen from '../screens/auth/ClientRegistrationScreen';

// Navigators
import ClientNavigator from './ClientNavigator';
import AdminNavigator from './AdminNavigator';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}>
        {!isAuthenticated ? (
          // Auth Stack
          <>
            <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
            <Stack.Screen name="PhoneAuth" component={PhoneAuthScreen} />
            <Stack.Screen name="ClientRegistration" component={ClientRegistrationScreen} />
          </>
        ) : (
          // Authenticated Stack
          <>
            {user?.role === 'client' ? (
              <Stack.Screen name="ClientNavigator" component={ClientNavigator} />
            ) : (
              <Stack.Screen name="AdminNavigator" component={AdminNavigator} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

export default AppNavigator;

