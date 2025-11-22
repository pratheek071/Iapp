import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ClientStackParamList, Loan } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useLoan } from '../../hooks/useLoan';
import { formatCurrency } from '../../utils/loanCalculations';
import { formatDate } from '../../utils/dateHelpers';
import { colors } from '../../constants/colors';

type Props = {
  navigation: StackNavigationProp<ClientStackParamList, 'LoanStatus'>;
};

const LoanStatusScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { loans, isLoading, fetchClientLoans } = useLoan();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    if (user) {
      fetchClientLoans(user.id);
    }
  }, [user]);

  const onRefresh = async () => {
    if (user) {
      setRefreshing(true);
      await fetchClientLoans(user.id);
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: Loan['status']) => {
    switch (status) {
      case 'pending':
        return colors.warning;
      case 'approved':
      case 'active':
        return colors.success;
      case 'completed':
        return colors.active;
      case 'rejected':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusText = (status: Loan['status']) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const renderLoanCard = ({ item }: { item: Loan }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        if (item.status === 'active') {
          navigation.navigate('Payment', { loanId: item.id });
        }
      }}
      disabled={item.status !== 'active'}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>
          {item.loanType.charAt(0).toUpperCase() + item.loanType.slice(1)} Loan
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + '20' },
          ]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status)}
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
          <Text style={styles.infoLabel}>Daily Payment:</Text>
          <Text style={styles.infoValue}>{formatCurrency(item.dailyInstallment)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Duration:</Text>
          <Text style={styles.infoValue}>
            {item.durationMonths} months ({item.totalDays} days)
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Interest Rate:</Text>
          <Text style={styles.infoValue}>{item.interestRate}% p.a.</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Requested:</Text>
          <Text style={styles.infoValue}>{formatDate(item.requestedAt)}</Text>
        </View>

        {item.startDate && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Start Date:</Text>
            <Text style={styles.infoValue}>{formatDate(item.startDate)}</Text>
          </View>
        )}
      </View>

      {item.status === 'active' && (
        <View style={styles.cardFooter}>
          <Text style={styles.actionText}>Tap to make payment →</Text>
        </View>
      )}
    </TouchableOpacity>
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
        <Text style={styles.title}>My Loans</Text>
        <Text style={styles.subtitle}>View all your loan applications</Text>
      </View>

      {loans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyText}>No loans found</Text>
          <Text style={styles.emptySubtext}>Apply for a new loan to get started</Text>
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
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardContent: {
    gap: 8,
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
  cardFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    textAlign: 'center',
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

export default LoanStatusScreen;

