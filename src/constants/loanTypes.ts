import { LoanType } from '../types';

export const LOAN_INTEREST_RATES: Record<LoanType, number> = {
  education: 5,
  personal: 5.5,
  home: 6,
  car: 6.5,
};

export const LOAN_TYPES = [
  { label: 'Education Loan', value: 'education' as LoanType },
  { label: 'Personal Loan', value: 'personal' as LoanType },
  { label: 'Home Loan', value: 'home' as LoanType },
  { label: 'Car Loan', value: 'car' as LoanType },
];

export const DURATION_OPTIONS = [
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '9 Months', value: 9 },
  { label: '12 Months', value: 12 },
  { label: '18 Months', value: 18 },
  { label: '24 Months', value: 24 },
  { label: '36 Months', value: 36 },
  { label: '48 Months', value: 48 },
];

