/**
 * Google Pay Payment Integration
 * 
 * Note: For production, you'll need to:
 * 1. Register as a Google Pay merchant
 * 2. Get Merchant ID from Google Pay Business Console
 * 3. Configure UPI VPA (Virtual Payment Address)
 * 4. Test with Google Pay app installed on device
 */

import { Linking, Platform, Alert } from 'react-native';

interface PaymentRequest {
  amount: number;
  merchantName: string;
  merchantUPI: string;
  transactionNote: string;
  transactionRef: string;
}

/**
 * Initiate UPI payment using intent (works with all UPI apps)
 * @param request - Payment request details
 * @returns Transaction ID if successful
 */
export const initiateUPIPayment = async (
  request: PaymentRequest
): Promise<string> => {
  try {
    const {
      amount,
      merchantName,
      merchantUPI,
      transactionNote,
      transactionRef,
    } = request;

    // UPI payment URL format
    const upiUrl = `upi://pay?pa=${merchantUPI}&pn=${encodeURIComponent(
      merchantName
    )}&am=${amount}&cu=INR&tn=${encodeURIComponent(
      transactionNote
    )}&tr=${transactionRef}`;

    // Check if device can handle UPI payments
    const canOpen = await Linking.canOpenURL(upiUrl);

    if (!canOpen) {
      throw new Error(
        'No UPI app found. Please install Google Pay, PhonePe, or Paytm.'
      );
    }

    // Open UPI app
    await Linking.openURL(upiUrl);

    // Note: In production, you should:
    // 1. Wait for callback from UPI app (using deep linking)
    // 2. Verify payment status with your backend
    // 3. Return actual transaction ID from payment gateway

    // For now, return transaction reference
    return transactionRef;
  } catch (error) {
    console.error('Error initiating UPI payment:', error);
    throw error;
  }
};

/**
 * Generate unique transaction reference
 * @returns Unique transaction reference
 */
export const generateTransactionRef = (): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `TXN${timestamp}${random}`;
};

/**
 * Initiate payment with Google Pay
 * @param amount - Amount to pay
 * @param loanId - Loan ID for reference
 * @param dayNumber - Day number of payment
 * @returns Transaction ID
 */
export const initiatePayment = async (
  amount: number,
  loanId: string,
  dayNumber: number
): Promise<string> => {
  try {
    const transactionRef = generateTransactionRef();

    const paymentRequest: PaymentRequest = {
      amount,
      merchantName: 'Loan Monitoring App',
      merchantUPI: 'merchant@paytm', // Replace with your actual UPI ID
      transactionNote: `Loan Payment - Day ${dayNumber}`,
      transactionRef,
    };

    // Show payment confirmation
    return new Promise((resolve, reject) => {
      Alert.alert(
        'Confirm Payment',
        `Pay ₹${amount.toFixed(2)} for Day ${dayNumber}?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => reject(new Error('Payment cancelled by user')),
          },
          {
            text: 'Pay Now',
            onPress: async () => {
              try {
                const txnId = await initiateUPIPayment(paymentRequest);
                resolve(txnId);
              } catch (error) {
                reject(error);
              }
            },
          },
        ]
      );
    });
  } catch (error) {
    console.error('Error in payment initiation:', error);
    throw error;
  }
};

/**
 * Verify payment status (to be implemented with backend)
 * @param transactionId - Transaction ID to verify
 * @returns Payment status
 */
export const verifyPaymentStatus = async (
  transactionId: string
): Promise<{ status: 'success' | 'failed' | 'pending'; message: string }> => {
  try {
    // In production, call your backend API to verify payment
    // For now, simulate success
    return {
      status: 'success',
      message: 'Payment successful',
    };
  } catch (error) {
    console.error('Error verifying payment:', error);
    return {
      status: 'failed',
      message: 'Payment verification failed',
    };
  }
};

