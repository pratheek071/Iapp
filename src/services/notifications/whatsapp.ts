/**
 * WhatsApp Business API Integration
 * 
 * Setup Instructions:
 * 1. Create Meta Business account at business.facebook.com
 * 2. Apply for WhatsApp Business API access
 * 3. Get Phone Number ID and Access Token
 * 4. Add these to environment variables
 * 
 * For development, you can use WhatsApp Business Cloud API (free tier)
 */

import axios from 'axios';

// Configuration - Replace with your actual credentials
const WHATSAPP_CONFIG = {
  apiUrl: 'https://graph.facebook.com/v18.0',
  phoneNumberId: 'YOUR_PHONE_NUMBER_ID', // From Meta Business
  accessToken: 'YOUR_ACCESS_TOKEN', // From Meta Business
};

interface WhatsAppMessage {
  to: string; // Phone number in international format (e.g., +919876543210)
  message: string;
}

/**
 * Send WhatsApp notification
 * @param data - Message data
 * @returns Response from WhatsApp API
 */
export const sendWhatsAppNotification = async (
  data: WhatsAppMessage
): Promise<any> => {
  try {
    const { to, message } = data;

    // Remove + from phone number if present
    const phoneNumber = to.replace('+', '');

    const response = await axios.post(
      `${WHATSAPP_CONFIG.apiUrl}/${WHATSAPP_CONFIG.phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phoneNumber,
        type: 'text',
        text: {
          preview_url: false,
          body: message,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_CONFIG.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('WhatsApp message sent successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error sending WhatsApp message:', error.response?.data || error);
    throw error;
  }
};

/**
 * Send payment reminder notification
 * @param phoneNumber - Client phone number
 * @param clientName - Client name
 * @param amount - Payment amount due
 * @param dayNumber - Day number of payment
 * @param totalDays - Total days of loan
 * @param loanType - Type of loan
 * @returns Response from WhatsApp API
 */
export const sendPaymentReminder = async (
  phoneNumber: string,
  clientName: string,
  amount: number,
  dayNumber: number,
  totalDays: number,
  loanType: string
): Promise<any> => {
  const message = `🔔 *Payment Reminder*

Hello ${clientName},

Your daily loan payment is due today:

💰 Amount: ₹${amount.toFixed(2)}
📋 Loan Type: ${loanType.charAt(0).toUpperCase() + loanType.slice(1)}
📅 Day: ${dayNumber}/${totalDays}

Please complete your payment before end of day.

Open the app to pay now using Google Pay.

Thank you!`;

  return sendWhatsAppNotification({
    to: phoneNumber,
    message,
  });
};

/**
 * Send loan approval notification
 * @param phoneNumber - Client phone number
 * @param clientName - Client name
 * @param loanType - Type of loan
 * @param amount - Loan amount
 * @param durationMonths - Loan duration in months
 * @returns Response from WhatsApp API
 */
export const sendLoanApprovalNotification = async (
  phoneNumber: string,
  clientName: string,
  loanType: string,
  amount: number,
  durationMonths: number
): Promise<any> => {
  const message = `✅ *Loan Approved!*

Congratulations ${clientName},

Your loan application has been approved:

📋 Loan Type: ${loanType.charAt(0).toUpperCase() + loanType.slice(1)}
💰 Amount: ₹${amount.toFixed(2)}
⏱️ Duration: ${durationMonths} months

Your loan is now active. Daily payment reminders will be sent at 9:00 AM.

Open the app to view your payment schedule.

Thank you for choosing us!`;

  return sendWhatsAppNotification({
    to: phoneNumber,
    message,
  });
};

/**
 * Send payment success confirmation
 * @param phoneNumber - Client phone number
 * @param clientName - Client name
 * @param amount - Payment amount
 * @param dayNumber - Day number of payment
 * @param remainingDays - Remaining days
 * @returns Response from WhatsApp API
 */
export const sendPaymentConfirmation = async (
  phoneNumber: string,
  clientName: string,
  amount: number,
  dayNumber: number,
  remainingDays: number
): Promise<any> => {
  const message = `✅ *Payment Successful*

Hello ${clientName},

Your payment has been received:

💰 Amount Paid: ₹${amount.toFixed(2)}
📅 Day: ${dayNumber}
⏱️ Remaining Days: ${remainingDays}

Thank you for your payment!

Your next payment is due tomorrow.`;

  return sendWhatsAppNotification({
    to: phoneNumber,
    message,
  });
};

/**
 * Check if WhatsApp API is configured
 * @returns True if configured
 */
export const isWhatsAppConfigured = (): boolean => {
  return (
    WHATSAPP_CONFIG.phoneNumberId !== 'YOUR_PHONE_NUMBER_ID' &&
    WHATSAPP_CONFIG.accessToken !== 'YOUR_ACCESS_TOKEN'
  );
};

