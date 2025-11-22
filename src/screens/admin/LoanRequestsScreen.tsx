import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AdminStackParamList, Loan } from '../../types';
import { useLoan } from '../../hooks/useLoan';
import { formatCurrency } from '../../utils/loanCalculations';
import { formatDate } from '../../utils/dateHelpers';
import { sendLoanApprovalNotification } from '../../services/notifications/whatsapp';
import { colors } from '../../constants/colors';

type Props = {
  navigation: StackNavigationProp<AdminStackParamList, 'LoanRequests'>;
};

const LoanRequestsScreen: React.FC<Props> = ({ navigation }) => {
  const { loans, fetchPendingLoans, approveLoan, rejectLoan, isLoading } = useLoan();
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingLoans();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPendingLoans();
    setRefreshing(false);
  };

  const handleApprove = async (loan: Loan) => {
    Alert.alert(
      'Approve Loan',
      `Approve ${loan.clientName}'s ${loan.loanType} loan for ${formatCurrency(loan.principalAmount)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              setProcessingId(loan.id);
              await approveLoan(loan.id);

              // Send WhatsApp notification
              try {
                await sendLoanApprovalNotification(
                  loan.clientPhone,
                  loan.clientName,
                  loan.loanType,
                  loan.totalAmount,
                  loan.durationMonths
                );
              } catch (whatsappError) {
                console.log('WhatsApp notification failed (non-critical):', whatsappError);
              }

              Alert.alert('Success', 'Loan approved successfully');
              fetchPendingLoans(); // Refresh list
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to approve loan');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleReject = async (loan: Loan) => {
    Alert.alert(
      'Reject Loan',
      `Reject ${loan.clientName}'s loan application?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessingId(loan.id);
              await rejectLoan(loan.id);
              Alert.alert('Success', 'Loan rejected');
              fetchPendingLoans(); // Refresh list
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to reject loan');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const renderLoanCard = ({ item }: { item: Loan }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.clientName}>{item.clientName}</Text>
          <Text style={styles.clientPhone}>{item.clientPhone}</Text>
        </View>
        <View style={styles.loanTypeBadge}>
          <Text style={styles.loanTypeText}>
            {item.loanType.charAt(0).toUpperCase() + item.loanType.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Loan Amount:</Text>
          <Text style={styles.infoValue}>{formatCurrency(item.principalAmount)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Total Amount:</Text>
          <Text style={styles.infoValueBold}>{formatCurrency(item.totalAmount)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Interest Rate:</Text>
          <Text style={styles.infoValue}>{item.interestRate}% p.a.</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Duration:</Text>
          <Text style={styles.infoValue}>{item.durationMonths} months</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Daily Payment:</Text>
          <Text style={styles.infoValue}>{formatCurrency(item.dailyInstallment)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Requested On:</Text>
          <Text style={styles.infoValue}>{formatDate(item.requestedAt)}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.rejectButton]}
          onPress={() => handleReject(item)}
          disabled={processingId === item.id}>
          {processingId === item.id ? (
            <ActivityIndicator size="small" color={colors.background} />
          ) : (
            <Text style={styles.rejectButtonText}>Reject</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.approveButton]}
          onPress={() => handleApprove(item)}
          disabled={processingId === item.id}>
          {processingId === item.id ? (
            <ActivityIndicator size="small" color={colors.background} />
          ) : (
            <Text style={styles.approveButtonText}>Approve</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Loan Requests</Text>
        <Text style={styles.subtitle}>{loans.length} pending approval</Text>
      </View>

      {loans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No pending requests</Text>
          <Text style={styles.emptySubtext}>All loan requests have been processed</Text>
        </View>
      ) : (
        <FlatList
          data={loans}
          renderItem={renderLoanCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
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
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  clientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  clientPhone: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  loanTypeBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  loanTypeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
  },
  cardContent: {
    gap: 8,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  infoValueBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: colors.success,
  },
  approveButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  rejectButton: {
    backgroundColor: colors.error,
  },
  rejectButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default LoanRequestsScreen;

