import { LoanCalculation } from '../types';

/**
 * Calculate loan details including interest, total amount, and daily installment
 * @param principal - Principal loan amount
 * @param interestRate - Annual interest rate (percentage)
 * @param durationMonths - Loan duration in months
 * @returns Calculated loan details
 */
export const calculateLoanDetails = (
  principal: number,
  interestRate: number,
  durationMonths: number
): LoanCalculation => {
  const totalDays = durationMonths * 30;
  const years = durationMonths / 12;
  
  // Simple Interest Calculation: I = P × R × T
  const interestAmount = principal * (interestRate / 100) * years;
  const totalAmount = principal + interestAmount;
  const dailyInstallment = totalAmount / totalDays;
  
  return {
    totalDays,
    interestAmount: Math.round(interestAmount),
    totalAmount: Math.round(totalAmount),
    dailyInstallment: Math.round(dailyInstallment * 100) / 100,
  };
};

/**
 * Format currency to Indian Rupees
 * @param amount - Amount to format
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Calculate total amount paid so far
 * @param dailyInstallment - Daily payment amount
 * @param daysPaid - Number of days paid
 * @returns Total amount paid
 */
export const calculateTotalPaid = (
  dailyInstallment: number,
  daysPaid: number
): number => {
  return Math.round(dailyInstallment * daysPaid * 100) / 100;
};

/**
 * Calculate remaining balance
 * @param totalAmount - Total loan amount
 * @param amountPaid - Amount already paid
 * @returns Remaining balance
 */
export const calculateRemainingBalance = (
  totalAmount: number,
  amountPaid: number
): number => {
  return Math.round((totalAmount - amountPaid) * 100) / 100;
};

