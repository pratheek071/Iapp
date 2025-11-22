import { useState, useEffect, useCallback } from 'react';
import {
  createLoanApplication,
  getClientLoans,
  getPendingLoans,
  getActiveLoans,
  getLoanById,
  updateLoanStatus,
  getPaymentSchedules,
  getLoanPayments,
} from '../services/firebase/firestore';
import { Loan, LoanApplicationForm, LoanStatus, PaymentSchedule, Payment } from '../types';

interface UseLoanReturn {
  loans: Loan[];
  selectedLoan: Loan | null;
  paymentSchedules: PaymentSchedule[];
  loanPayments: Payment[];
  isLoading: boolean;
  error: string | null;
  applyForLoan: (data: LoanApplicationForm, clientId: string) => Promise<string>;
  fetchClientLoans: (clientId: string) => Promise<void>;
  fetchPendingLoans: () => Promise<void>;
  fetchActiveLoans: () => Promise<void>;
  fetchLoanById: (loanId: string) => Promise<void>;
  approveLoan: (loanId: string) => Promise<void>;
  rejectLoan: (loanId: string) => Promise<void>;
  fetchPaymentSchedules: (loanId: string) => Promise<void>;
  fetchLoanPayments: (loanId: string) => Promise<void>;
}

export const useLoan = (): UseLoanReturn => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [paymentSchedules, setPaymentSchedules] = useState<PaymentSchedule[]>([]);
  const [loanPayments, setLoanPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyForLoan = async (
    data: LoanApplicationForm,
    clientId: string
  ): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);
      const loanId = await createLoanApplication(data, clientId);
      return loanId;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to apply for loan';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClientLoans = async (clientId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedLoans = await getClientLoans(clientId);
      setLoans(fetchedLoans);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch loans');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPendingLoans = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedLoans = await getPendingLoans();
      setLoans(fetchedLoans);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch pending loans');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchActiveLoans = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedLoans = await getActiveLoans();
      setLoans(fetchedLoans);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch active loans');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLoanById = async (loanId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const loan = await getLoanById(loanId);
      setSelectedLoan(loan);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch loan');
    } finally {
      setIsLoading(false);
    }
  };

  const approveLoan = async (loanId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await updateLoanStatus(loanId, 'approved');
    } catch (err: any) {
      setError(err.message || 'Failed to approve loan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const rejectLoan = async (loanId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await updateLoanStatus(loanId, 'rejected');
    } catch (err: any) {
      setError(err.message || 'Failed to reject loan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPaymentSchedules = async (loanId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const schedules = await getPaymentSchedules(loanId);
      setPaymentSchedules(schedules);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch payment schedules');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLoanPayments = async (loanId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const payments = await getLoanPayments(loanId);
      setLoanPayments(payments);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch loan payments');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    loans,
    selectedLoan,
    paymentSchedules,
    loanPayments,
    isLoading,
    error,
    applyForLoan,
    fetchClientLoans,
    fetchPendingLoans,
    fetchActiveLoans,
    fetchLoanById,
    approveLoan,
    rejectLoan,
    fetchPaymentSchedules,
    fetchLoanPayments,
  };
};

