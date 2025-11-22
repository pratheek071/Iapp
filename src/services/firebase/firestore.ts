import { firestore } from './index';
import { 
  Loan, 
  LoanApplicationForm, 
  Payment, 
  PaymentSchedule,
  LoanStatus 
} from '../../types';
import { calculateLoanDetails } from '../../utils/loanCalculations';

/**
 * Create a loan application
 * @param data - Loan application form data
 * @param clientId - Client user ID
 * @returns Created loan ID
 */
export const createLoanApplication = async (
  data: LoanApplicationForm,
  clientId: string
): Promise<string> => {
  try {
    const calculations = calculateLoanDetails(
      data.amount,
      data.interestRate,
      data.durationMonths
    );

    const loanData: Omit<Loan, 'id'> = {
      clientId,
      clientName: data.name,
      clientPhone: data.phoneNumber,
      loanType: data.loanType,
      interestRate: data.interestRate,
      principalAmount: data.amount,
      totalAmount: calculations.totalAmount,
      durationMonths: data.durationMonths,
      dailyInstallment: calculations.dailyInstallment,
      totalDays: calculations.totalDays,
      status: 'pending',
      requestedAt: new Date(),
    };

    const docRef = await firestore().collection('loans').add({
      ...loanData,
      requestedAt: firestore.FieldValue.serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating loan application:', error);
    throw error;
  }
};

/**
 * Get all loans for a client
 * @param clientId - Client user ID
 * @returns Array of loans
 */
export const getClientLoans = async (clientId: string): Promise<Loan[]> => {
  try {
    const snapshot = await firestore()
      .collection('loans')
      .where('clientId', '==', clientId)
      .orderBy('requestedAt', 'desc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate() || new Date(),
      approvedAt: doc.data().approvedAt?.toDate(),
      startDate: doc.data().startDate?.toDate(),
      endDate: doc.data().endDate?.toDate(),
    } as Loan));
  } catch (error) {
    console.error('Error getting client loans:', error);
    throw error;
  }
};

/**
 * Get all pending loan requests (for admin)
 * @returns Array of pending loans
 */
export const getPendingLoans = async (): Promise<Loan[]> => {
  try {
    const snapshot = await firestore()
      .collection('loans')
      .where('status', '==', 'pending')
      .orderBy('requestedAt', 'desc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate() || new Date(),
      approvedAt: doc.data().approvedAt?.toDate(),
      startDate: doc.data().startDate?.toDate(),
      endDate: doc.data().endDate?.toDate(),
    } as Loan));
  } catch (error) {
    console.error('Error getting pending loans:', error);
    throw error;
  }
};

/**
 * Get all active loans (for admin)
 * @returns Array of active loans
 */
export const getActiveLoans = async (): Promise<Loan[]> => {
  try {
    const snapshot = await firestore()
      .collection('loans')
      .where('status', '==', 'active')
      .orderBy('startDate', 'desc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate() || new Date(),
      approvedAt: doc.data().approvedAt?.toDate(),
      startDate: doc.data().startDate?.toDate(),
      endDate: doc.data().endDate?.toDate(),
    } as Loan));
  } catch (error) {
    console.error('Error getting active loans:', error);
    throw error;
  }
};

/**
 * Get loan by ID
 * @param loanId - Loan ID
 * @returns Loan data or null
 */
export const getLoanById = async (loanId: string): Promise<Loan | null> => {
  try {
    const doc = await firestore().collection('loans').doc(loanId).get();
    
    if (!doc.exists) {
      return null;
    }

    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      requestedAt: data?.requestedAt?.toDate() || new Date(),
      approvedAt: data?.approvedAt?.toDate(),
      startDate: data?.startDate?.toDate(),
      endDate: data?.endDate?.toDate(),
    } as Loan;
  } catch (error) {
    console.error('Error getting loan by ID:', error);
    throw error;
  }
};

/**
 * Approve or reject a loan (admin only)
 * @param loanId - Loan ID
 * @param status - New status ('approved' or 'rejected')
 * @returns Updated status
 */
export const updateLoanStatus = async (
  loanId: string,
  status: LoanStatus
): Promise<void> => {
  try {
    const updateData: any = {
      status,
    };

    if (status === 'approved') {
      const startDate = new Date();
      const loan = await getLoanById(loanId);
      
      if (loan) {
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + loan.totalDays);

        updateData.approvedAt = firestore.FieldValue.serverTimestamp();
        updateData.startDate = firestore.Timestamp.fromDate(startDate);
        updateData.endDate = firestore.Timestamp.fromDate(endDate);
        updateData.status = 'active'; // Change to active immediately
      }
    }

    await firestore().collection('loans').doc(loanId).update(updateData);
  } catch (error) {
    console.error('Error updating loan status:', error);
    throw error;
  }
};

/**
 * Create a payment record
 * @param loanId - Loan ID
 * @param clientId - Client user ID
 * @param clientName - Client name
 * @param amount - Payment amount
 * @param dayNumber - Day number of payment
 * @param transactionId - Transaction ID from payment gateway
 * @returns Created payment ID
 */
export const createPayment = async (
  loanId: string,
  clientId: string,
  clientName: string,
  amount: number,
  dayNumber: number,
  transactionId: string
): Promise<string> => {
  try {
    const paymentData: Omit<Payment, 'id'> = {
      loanId,
      clientId,
      clientName,
      amount,
      paymentDate: new Date(),
      dayNumber,
      transactionId,
      status: 'success',
      method: 'gpay',
    };

    const docRef = await firestore().collection('payments').add({
      ...paymentData,
      paymentDate: firestore.FieldValue.serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating payment:', error);
    throw error;
  }
};

/**
 * Get today's payment schedule for a loan
 * @param loanId - Loan ID
 * @returns Today's payment schedule or null
 */
export const getTodayPaymentSchedule = async (
  loanId: string
): Promise<PaymentSchedule | null> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const snapshot = await firestore()
      .collection('paymentSchedule')
      .where('loanId', '==', loanId)
      .where('dueDate', '>=', firestore.Timestamp.fromDate(today))
      .where('dueDate', '<', firestore.Timestamp.fromDate(tomorrow))
      .where('status', '==', 'pending')
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    const data = doc.data();

    return {
      id: doc.id,
      ...data,
      dueDate: data.dueDate?.toDate() || new Date(),
      paidAt: data.paidAt?.toDate(),
      whatsappSentAt: data.whatsappSentAt?.toDate(),
    } as PaymentSchedule;
  } catch (error) {
    console.error('Error getting today payment schedule:', error);
    throw error;
  }
};

/**
 * Get all payment schedules for a loan
 * @param loanId - Loan ID
 * @returns Array of payment schedules
 */
export const getPaymentSchedules = async (
  loanId: string
): Promise<PaymentSchedule[]> => {
  try {
    const snapshot = await firestore()
      .collection('paymentSchedule')
      .where('loanId', '==', loanId)
      .orderBy('dayNumber', 'asc')
      .get();

    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        dueDate: data.dueDate?.toDate() || new Date(),
        paidAt: data.paidAt?.toDate(),
        whatsappSentAt: data.whatsappSentAt?.toDate(),
      } as PaymentSchedule;
    });
  } catch (error) {
    console.error('Error getting payment schedules:', error);
    throw error;
  }
};

/**
 * Get all payments for admin dashboard
 * @param date - Optional date filter
 * @returns Array of payments
 */
export const getPayments = async (date?: Date): Promise<Payment[]> => {
  try {
    let query = firestore().collection('payments').orderBy('paymentDate', 'desc');

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query
        .where('paymentDate', '>=', firestore.Timestamp.fromDate(startOfDay))
        .where('paymentDate', '<=', firestore.Timestamp.fromDate(endOfDay)) as any;
    }

    const snapshot = await query.get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      paymentDate: doc.data().paymentDate?.toDate() || new Date(),
    } as Payment));
  } catch (error) {
    console.error('Error getting payments:', error);
    throw error;
  }
};

/**
 * Get payments for a specific loan
 * @param loanId - Loan ID
 * @returns Array of payments
 */
export const getLoanPayments = async (loanId: string): Promise<Payment[]> => {
  try {
    const snapshot = await firestore()
      .collection('payments')
      .where('loanId', '==', loanId)
      .orderBy('dayNumber', 'asc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      paymentDate: doc.data().paymentDate?.toDate() || new Date(),
    } as Payment));
  } catch (error) {
    console.error('Error getting loan payments:', error);
    throw error;
  }
};

