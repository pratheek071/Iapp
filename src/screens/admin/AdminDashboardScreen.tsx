import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AdminStackParamList } from '../../types';
import { useLoan } from '../../hooks/useLoan';
import { usePayment } from '../../hooks/usePayment';
import { formatCurrency } from '../../utils/loanCalculations';
import { colors } from '../../constants/colors';

type Props = {
  navigation: StackNavigationProp<AdminStackParamList, 'Dashboard'>;
};

const AdminDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { loans, fetchPendingLoans, fetchActiveLoans, isLoading: loansLoading } = useLoan();
  const { payments, fetchPayments, isLoading: paymentsLoading } = usePayment();
  const [refreshing, setRefreshing] = useState(false);
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [pendingLoans, setPendingLoans] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const today = new Date();
    await Promise.all([
      fetchPendingLoans(),
      fetchActiveLoans(),
      fetchPayments(today),
    ]);
  };

  useEffect(() => {
    // Separate pending and active loans
    const pending = loans.filter(l => l.status === 'pending');
    const active = loans.filter(l => l.status === 'active');
    setPendingLoans(pending);
    setActiveLoans(active);
  }, [loans]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const todayCollections = payments.reduce((sum, p) => sum + p.amount, 0);
  const todayCustomersPaid = new Set(payments.map(p => p.clientId)).size;

  const totalOutstanding = activeLoans.reduce((sum, loan) => {
    return sum + loan.totalAmount;
  }, 0);

  if (loansLoading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.subtitle}>Manage loans and track payments</Text>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.warning + '20' }]}>
            <Text style={styles.statValue}>{pendingLoans.length}</Text>
            <Text style={styles.statLabel}>Pending Requests</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.active + '20' }]}>
            <Text style={styles.statValue}>{activeLoans.length}</Text>
            <Text style={styles.statLabel}>Active Loans</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.success + '20' }]}>
            <Text style={styles.statValue}>{formatCurrency(todayCollections)}</Text>
            <Text style={styles.statLabel}>Today's Collections</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.primary + '20' }]}>
            <Text style={styles.statValue}>{formatCurrency(totalOutstanding)}</Text>
            <Text style={styles.statLabel}>Total Outstanding</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.warning }]}
            onPress={() => navigation.navigate('LoanRequests')}>
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>📋</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Loan Requests</Text>
              <Text style={styles.actionSubtitle}>
                {pendingLoans.length} pending approval
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.success }]}
            onPress={() => navigation.navigate('PaymentHistory')}>
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>💰</Text>
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Payment History</Text>
              <Text style={styles.actionSubtitle}>
                {todayCustomersPaid} customers paid today
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Loan Requests</Text>
          {pendingLoans.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No pending requests</Text>
            </View>
          ) : (
            pendingLoans.slice(0, 3).map((loan) => (
              <View key={loan.id} style={styles.loanCard}>
                <View style={styles.loanInfo}>
                  <Text style={styles.loanName}>{loan.clientName}</Text>
                  <Text style={styles.loanType}>
                    {loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan
                  </Text>
                </View>
                <View style={styles.loanAmount}>
                  <Text style={styles.loanAmountText}>{formatCurrency(loan.principalAmount)}</Text>
                  <Text style={styles.loanDuration}>{loan.durationMonths} months</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionIconText: {
    fontSize: 24,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.background,
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  actionArrow: {
    fontSize: 24,
    color: colors.background,
  },
  loanCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loanInfo: {
    flex: 1,
  },
  loanName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  loanType: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  loanAmount: {
    alignItems: 'flex-end',
  },
  loanAmountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 2,
  },
  loanDuration: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default AdminDashboardScreen;

