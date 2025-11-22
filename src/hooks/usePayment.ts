import { useState } from 'react';
import {
  createPayment,
  getTodayPaymentSchedule,
  getPayments,
} from '../services/firebase/firestore';
import { initiatePayment } from '../services/payment/gpay';
import { sendPaymentConfirmation } from '../services/notifications/whatsapp';
import { Payment, PaymentSchedule } from '../types';

interface UsePaymentReturn {
  todaySchedule: PaymentSchedule | null;
  payments: Payment[];
  isLoading: boolean;
  error: string | null;
  makePayment: (
    loanId: string,
    clientId: string,
    clientName: string,
    clientPhone: string,
    amount: number,
    dayNumber: number,
    remainingDays: number
  ) => Promise<void>;
  fetchTodaySchedule: (loanId: string) => Promise<void>;
  fetchPayments: (date?: Date) => Promise<void>;
}

export const usePayment = (): UsePaymentReturn => {
  const [todaySchedule, setTodaySchedule] = useState<PaymentSchedule | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const makePayment = async (
    loanId: string,
    clientId: string,
    clientName: string,
    clientPhone: string,
    amount: number,
    dayNumber: number,
    remainingDays: number
  ): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      // Initiate payment via GPay/UPI
      const transactionId = await initiatePayment(amount, loanId, dayNumber);

      // Create payment record in Firestore
      await createPayment(
        loanId,
        clientId,
        clientName,
        amount,
        dayNumber,
        transactionId
      );

      // Send WhatsApp confirmation
      try {
        await sendPaymentConfirmation(
          clientPhone,
          clientName,
          amount,
          dayNumber,
          remainingDays
        );
      } catch (whatsappError) {
        console.log('WhatsApp notification failed (non-critical):', whatsappError);
        // Don't fail the payment if WhatsApp fails
      }

      setError(null);
    } catch (err: any) {
      const errorMessage = err.message || 'Payment failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTodaySchedule = async (loanId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const schedule = await getTodayPaymentSchedule(loanId);
      setTodaySchedule(schedule);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch payment schedule');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPayments = async (date?: Date) => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedPayments = await getPayments(date);
      setPayments(fetchedPayments);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch payments');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    todaySchedule,
    payments,
    isLoading,
    error,
    makePayment,
    fetchTodaySchedule,
    fetchPayments,
  };
};

