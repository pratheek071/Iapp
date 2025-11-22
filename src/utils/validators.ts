/**
 * Validate Indian phone number
 * @param phoneNumber - Phone number to validate
 * @returns True if valid
 */
export const validatePhoneNumber = (phoneNumber: string): boolean => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phoneNumber.replace(/\s/g, ''));
};

/**
 * Validate OTP
 * @param otp - OTP to validate
 * @returns True if valid
 */
export const validateOTP = (otp: string): boolean => {
  const otpRegex = /^\d{6}$/;
  return otpRegex.test(otp);
};

/**
 * Validate loan amount
 * @param amount - Amount to validate
 * @param minAmount - Minimum allowed amount
 * @param maxAmount - Maximum allowed amount
 * @returns True if valid
 */
export const validateLoanAmount = (
  amount: number,
  minAmount: number = 10000,
  maxAmount: number = 10000000
): boolean => {
  return amount >= minAmount && amount <= maxAmount;
};

/**
 * Format phone number to +91 format
 * @param phoneNumber - Phone number to format
 * @returns Formatted phone number
 */
export const formatPhoneNumber = (phoneNumber: string): string => {
  const cleaned = phoneNumber.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return `+${cleaned}`;
  }
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }
  return phoneNumber;
};

/**
 * Validate name
 * @param name - Name to validate
 * @returns True if valid
 */
export const validateName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

