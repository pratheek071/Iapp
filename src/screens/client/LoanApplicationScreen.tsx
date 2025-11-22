import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import DropDownPicker from 'react-native-dropdown-picker';
import { ClientStackParamList, LoanType } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useLoan } from '../../hooks/useLoan';
import { LOAN_INTEREST_RATES, LOAN_TYPES, DURATION_OPTIONS } from '../../constants/loanTypes';
import { calculateLoanDetails, formatCurrency } from '../../utils/loanCalculations';
import { colors } from '../../constants/colors';

type Props = {
  navigation: StackNavigationProp<ClientStackParamList, 'LoanApplication'>;
};

const LoanApplicationScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { applyForLoan, isLoading } = useLoan();

  const [loanType, setLoanType] = useState<LoanType | null>(null);
  const [loanTypeOpen, setLoanTypeOpen] = useState(false);
  
  const [duration, setDuration] = useState<number | null>(null);
  const [durationOpen, setDurationOpen] = useState(false);
  
  const [amount, setAmount] = useState('');
  const [calculation, setCalculation] = useState<ReturnType<typeof calculateLoanDetails> | null>(null);

  // Calculate loan details when inputs change
  useEffect(() => {
    if (loanType && duration && amount) {
      const parsedAmount = parseFloat(amount);
      if (!isNaN(parsedAmount) && parsedAmount > 0) {
        const interestRate = LOAN_INTEREST_RATES[loanType];
        const calc = calculateLoanDetails(parsedAmount, interestRate, duration);
        setCalculation(calc);
      } else {
        setCalculation(null);
      }
    } else {
      setCalculation(null);
    }
  }, [loanType, duration, amount]);

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'User not authenticated');
      return;
    }

    if (!loanType || !duration || !amount) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 10000) {
      Alert.alert('Error', 'Please enter a valid amount (minimum ₹10,000)');
      return;
    }

    try {
      const interestRate = LOAN_INTEREST_RATES[loanType];
      
      await applyForLoan(
        {
          name: user.name,
          phoneNumber: user.phoneNumber,
          loanType,
          interestRate,
          amount: parsedAmount,
          durationMonths: duration,
        },
        user.id
      );

      Alert.alert(
        'Success',
        'Your loan application has been submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('LoanStatus'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit application');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Apply for Loan</Text>
          <Text style={styles.subtitle}>Fill in the details to apply</Text>
        </View>

        <View style={styles.form}>
          {/* Name Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={user?.name || ''}
              editable={false}
            />
          </View>

          {/* Phone Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={user?.phoneNumber || ''}
              editable={false}
            />
          </View>

          {/* Loan Type Dropdown */}
          <View style={[styles.inputGroup, { zIndex: 3000 }]}>
            <Text style={styles.label}>Loan Type</Text>
            <DropDownPicker
              open={loanTypeOpen}
              value={loanType}
              items={LOAN_TYPES}
              setOpen={setLoanTypeOpen}
              setValue={setLoanType}
              placeholder="Select loan type"
              style={styles.dropdown}
              dropDownContainerStyle={styles.dropdownContainer}
              textStyle={styles.dropdownText}
            />
          </View>

          {/* Interest Rate (Auto-displayed) */}
          {loanType && (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Interest Rate</Text>
              <Text style={styles.infoValue}>{LOAN_INTEREST_RATES[loanType]}% per annum</Text>
            </View>
          )}

          {/* Amount Field */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Loan Amount (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>

          {/* Duration Dropdown */}
          <View style={[styles.inputGroup, { zIndex: 2000 }]}>
            <Text style={styles.label}>Duration</Text>
            <DropDownPicker
              open={durationOpen}
              value={duration}
              items={DURATION_OPTIONS}
              setOpen={setDurationOpen}
              setValue={setDuration}
              placeholder="Select duration"
              style={styles.dropdown}
              dropDownContainerStyle={styles.dropdownContainer}
              textStyle={styles.dropdownText}
            />
          </View>

          {/* Calculation Results */}
          {calculation && (
            <View style={styles.calculationBox}>
              <Text style={styles.calculationTitle}>Loan Summary</Text>
              
              <View style={styles.calculationRow}>
                <Text style={styles.calculationLabel}>Total Days:</Text>
                <Text style={styles.calculationValue}>{calculation.totalDays} days</Text>
              </View>
              
              <View style={styles.calculationRow}>
                <Text style={styles.calculationLabel}>Interest Amount:</Text>
                <Text style={styles.calculationValue}>{formatCurrency(calculation.interestAmount)}</Text>
              </View>
              
              <View style={styles.calculationRow}>
                <Text style={styles.calculationLabel}>Daily Installment:</Text>
                <Text style={styles.calculationValueHighlight}>{formatCurrency(calculation.dailyInstallment)}</Text>
              </View>
              
              <View style={styles.divider} />
              
              <View style={styles.calculationRow}>
                <Text style={styles.calculationLabelBold}>Total Amount to Pay:</Text>
                <Text style={styles.calculationValueBold}>{formatCurrency(calculation.totalAmount)}</Text>
              </View>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading || !calculation}>
            {isLoading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.buttonText}>Request Loan</Text>
            )}
          </TouchableOpacity>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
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
  form: {
    gap: 16,
  },
  inputGroup: {
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputDisabled: {
    backgroundColor: '#f0f0f0',
    color: colors.textSecondary,
  },
  dropdown: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dropdownContainer: {
    borderColor: colors.border,
  },
  dropdownText: {
    fontSize: 16,
    color: colors.text,
  },
  infoBox: {
    backgroundColor: colors.primaryLight + '20',
    padding: 16,
    borderRadius: 8,
    marginVertical: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  calculationBox: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calculationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  calculationLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  calculationLabelBold: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  calculationValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  calculationValueHighlight: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
  },
  calculationValueBold: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LoanApplicationScreen;

