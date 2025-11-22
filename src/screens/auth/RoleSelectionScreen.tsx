import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import { colors } from '../../constants/colors';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'RoleSelection'>;
};

const RoleSelectionScreen: React.FC<Props> = ({ navigation }) => {
  const handleRoleSelect = (role: 'admin' | 'client') => {
    navigation.navigate('PhoneAuth', { role });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Loan Monitoring</Text>
          <Text style={styles.subtitle}>Select your role to continue</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.roleButton, { backgroundColor: colors.client }]}
            onPress={() => handleRoleSelect('client')}
            activeOpacity={0.8}>
            <Text style={styles.roleIcon}>👤</Text>
            <Text style={styles.roleTitle}>Client</Text>
            <Text style={styles.roleDescription}>
              Apply for loans and manage payments
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, { backgroundColor: colors.admin }]}
            onPress={() => handleRoleSelect('admin')}
            activeOpacity={0.8}>
            <Text style={styles.roleIcon}>👨‍💼</Text>
            <Text style={styles.roleTitle}>Admin</Text>
            <Text style={styles.roleDescription}>
              Manage loan requests and track payments
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Choose your role to get started</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.background,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.primaryLight,
  },
  buttonContainer: {
    gap: 20,
  },
  roleButton: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  roleIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  roleTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.background,
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: colors.background,
    textAlign: 'center',
    opacity: 0.9,
  },
  footer: {
    fontSize: 14,
    color: colors.primaryLight,
    textAlign: 'center',
  },
});

export default RoleSelectionScreen;

