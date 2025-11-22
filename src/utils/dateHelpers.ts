import { format, addDays, differenceInDays, isToday, isPast } from 'date-fns';

/**
 * Format date to readable string
 * @param date - Date to format
 * @param formatString - Format pattern (default: 'dd MMM yyyy')
 * @returns Formatted date string
 */
export const formatDate = (date: Date, formatString: string = 'dd MMM yyyy'): string => {
  return format(date, formatString);
};

/**
 * Format date and time
 * @param date - Date to format
 * @returns Formatted date and time string
 */
export const formatDateTime = (date: Date): string => {
  return format(date, 'dd MMM yyyy, hh:mm a');
};

/**
 * Get number of days between two dates
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Number of days
 */
export const getDaysBetween = (startDate: Date, endDate: Date): number => {
  return differenceInDays(endDate, startDate);
};

/**
 * Add days to a date
 * @param date - Base date
 * @param days - Number of days to add
 * @returns New date
 */
export const addDaysToDate = (date: Date, days: number): Date => {
  return addDays(date, days);
};

/**
 * Check if date is today
 * @param date - Date to check
 * @returns True if date is today
 */
export const isDateToday = (date: Date): boolean => {
  return isToday(date);
};

/**
 * Check if date is in the past
 * @param date - Date to check
 * @returns True if date is in the past
 */
export const isDatePast = (date: Date): boolean => {
  return isPast(date);
};

/**
 * Get time ago string (e.g., "2 hours ago")
 * @param date - Date to compare
 * @returns Time ago string
 */
export const getTimeAgo = (date: Date): string => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return formatDate(date);
};

