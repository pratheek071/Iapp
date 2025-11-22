import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { ClientStackParamList } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useLoan } from '../../hooks/useLoan';
import { usePayment } from '../../hooks/usePayment';
import { formatCurrency, calculateTotalPaid, calculateRemainingBalance } from '../../utils/loanCalculations';
import { formatDate } from '../../utils/dateHelpers';
import { colors } from '../../constants/colors';

type Props = {
  navigation: StackNavigationProp<ClientStackParamList, 'Payment'>;
  route: RouteProp<ClientStackParamList, 'Payment'>;
};

const PaymentScreen: React.FC<Props> = ({ navigation, route }) => {
  const { loanId } = route.params;
  const { user } = useAuth();
  const { selectedLoan, fetchLoanById, loanPayments, fetchLoanPayments } = useLoan();
  const { todaySchedule, fetchTodaySchedule, makePayment, isLoading: paymentLoading } = usePayment();
  
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [loanId]);

  const loadData = async () => {
    setIsLoading(true);
    await Promise.all([
      fetchLoanById(loanId),
      fetchTodaySchedule(loanId),
      fetchLoanPayments(loanId),
    ]);
    setIsLoading(false);
  };

  const handlePayment = async () => {
    if (!selectedLoan || !user || !todaySchedule) {
      Alert.alert('Error', 'Missing required data');
      return;
    }

    Alert.alert(
      'Confirm Payment',
      `Pay ${formatCurrency(todaySchedule.amount)} for Day ${todaySchedule.dayNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Pay Now',
          onPress: async () => {
            try {
              const remainingDays = selectedLoan.totalDays - todaySchedule.dayNumber;
              
              await makePayment(
                loanId,
                user.id,
                user.name,
                user.phoneNumber,
                todaySchedule.amount,
                todaySchedule.dayNumber,
                remainingDays
              );

              Alert.alert(
                'Success',
                'Payment completed successfully!',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      loadData(); // Refresh data
                    },
                  },
                ]
              );
            } catch (error: any) {
              // Error alert already shown by payment hook
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!selectedLoan) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Loan not found</Text>
      </View>
    );
  }

  const totalPaid = calculateTotalPaid(selectedLoan.dailyInstallment, loanPayments.length);
  const remainingBalance = calculateRemainingBalance(selectedLoan.totalAmount, totalPaid);
  const remainingDays = selectedLoan.totalDays - loanPayments.length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Payment</Text>
          <Text style={styles.subtitle}>
            {selectedLoan.loanType.charAt(0).toUpperCase() + selectedLoan.loanType.slice(1)} Loan
          </Text>
        </View>

        {/* Today's Payment */}
        {todaySchedule && todaySchedule.status === 'pending' ? (
          <View style={styles.paymentCard}>
            <View style={styles.paymentHeader}>
              <Text style={styles.paymentTitle}>Today's Payment Due</Text>
              <Text style={styles.paymentDate}>{formatDate(todaySchedule.dueDate)}</Text>
            </View>

            <View style={styles.amountContainer}>
              <Text style={styles.amountLabel}>Amount to Pay</Text>
              <Text style={styles.amountValue}>{formatCurrency(todaySchedule.amount)}</Text>
            </View>

            <View style={styles.dayInfo}>
              <Text style={styles.dayText}>
                Day {todaySchedule.dayNumber} of {selectedLoan.totalDays}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.payButton, paymentLoading && styles.payButtonDisabled]}
              onPress={handlePayment}
              disabled={paymentLoading}>
              {paymentLoading ? (
                <ActivityIndicator color={colors.background} />
              ) : (
                <>
                  <Text style={styles.payButtonText}>Pay with Google Pay</Text>
                  <Text style={styles.payButtonIcon}>💳</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.paidCard}>
            <Text style={styles.paidIcon}>✅</Text>
            <Text style={styles.paidTitle}>Payment Completed</Text>
            <Text style={styles.paidText}>Today's payment has been received</Text>
          </View>
        )}

        {/* Loan Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Loan Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Loan Amount:</Text>
            <Text style={styles.summaryValue}>{formatCurrency(selectedLoan.totalAmount)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Daily Installment:</Text>
            <Text style={styles.summaryValue}>{formatCurrency(selectedLoan.dailyInstallment)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Days Paid:</Text>
            <Text style={styles.summaryValueSuccess}>{loanPayments.length} / {selectedLoan.totalDays}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Paid:</Text>
            <Text style={styles.summaryValueSuccess}>{formatCurrency(totalPaid)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Remaining Days:</Text>
            <Text style={styles.summaryValueWarning}>{remainingDays} days</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabelBold}>Balance Due:</Text>
            <Text style={styles.summaryValueBold}>{formatCurrency(remainingBalance)}</Text>
          </View>
        </View>

        {/* Payment History */}
        <View style={styles.historyCard}>
          <Text style={styles.historyTitle}>Recent Payments</Text>
          {loanPayments.length === 0 ? (
            <Text style={styles.historyEmpty}>No payments yet</Text>
          ) : (
            loanPayments.slice(-5).reverse().map((payment) => (
              <View key={payment.id} style={styles.historyItem}>
                <View>
                  <Text style={styles.historyDay}>Day {payment.dayNumber}</Text>
                  <Text style={styles.historyDate}>{formatDate(payment.paymentDate)}</Text>
                </View>
                <Text style={styles.historyAmount}>{formatCurrency(payment.amount)}</Text>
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
    marginBottom: 20,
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
  errorText: {
    fontSize: 16,
    color: colors.error,
  },
  paymentCard: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  paymentHeader: {
    marginBottom: 20,
  },
  paymentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.background,
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 14,
    color: colors.primaryLight,
  },
  amountContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  amountLabel: {
    fontSize: 14,
    color: colors.primaryLight,
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 40,
    fontWeight: 'bold',
    color: colors.background,
  },
  dayInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  dayText: {
    fontSize: 14,
    color: colors.primaryLight,
  },
  payButton: {
    backgroundColor: colors.background,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  payButtonIcon: {
    fontSize: 20,
  },
  paidCard: {
    backgroundColor: colors.success + '20',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.success,
  },
  paidIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  paidTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.success,
    marginBottom: 4,
  },
  paidText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  summaryLabelBold: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  summaryValueSuccess: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.success,
  },
  summaryValueWarning: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.warning,
  },
  summaryValueBold: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  historyEmpty: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 16,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyDay: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  historyDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  historyAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.success,
  },
});

export default PaymentScreen;

