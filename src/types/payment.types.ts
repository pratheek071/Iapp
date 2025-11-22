export type PaymentStatus = 'success' | 'failed' | 'pending';
export type PaymentMethod = 'gpay' | 'upi' | 'card';

export interface Payment {
  id: string;
  loanId: string;
  clientId: string;
  clientName: string;
  amount: number;
  paymentDate: Date;
  dayNumber: number;
  transactionId: string;
  status: PaymentStatus;
  method: PaymentMethod;
}

export interface PaymentSchedule {
  id: string;
  loanId: string;
  clientId: string;
  dueDate: Date;
  dayNumber: number;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  paidAt?: Date;
  notificationSent: boolean;
  whatsappSentAt?: Date;
}

export interface DailyPaymentSummary {
  date: Date;
  totalCustomersPaid: number;
  totalCustomers: number;
  totalAmountCollected: number;
  pendingPayments: number;
}

