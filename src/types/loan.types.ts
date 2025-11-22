export type LoanType = 'education' | 'personal' | 'home' | 'car';
export type LoanStatus = 'pending' | 'approved' | 'active' | 'completed' | 'rejected';

export interface Loan {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  loanType: LoanType;
  interestRate: number;
  principalAmount: number;
  totalAmount: number;
  durationMonths: number;
  dailyInstallment: number;
  totalDays: number;
  status: LoanStatus;
  requestedAt: Date;
  approvedAt?: Date;
  startDate?: Date;
  endDate?: Date;
}

export interface LoanApplicationForm {
  name: string;
  phoneNumber: string;
  loanType: LoanType;
  interestRate: number;
  amount: number;
  durationMonths: number;
}

export interface LoanCalculation {
  totalDays: number;
  interestAmount: number;
  totalAmount: number;
  dailyInstallment: number;
}

