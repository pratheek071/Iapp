import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { firestore } from './index';
import { User, UserRole } from '../../types';

/**
 * Send OTP to phone number
 * @param phoneNumber - Phone number in +91XXXXXXXXXX format
 * @returns Confirmation result for OTP verification
 */
export const sendOTP = async (
  phoneNumber: string
): Promise<FirebaseAuthTypes.ConfirmationResult> => {
  try {
    const confirmation = await auth().signInWithPhoneNumber(phoneNumber);
    return confirmation;
  } catch (error) {
    console.error('Error sending OTP:', error);
    throw error;
  }
};

/**
 * Verify OTP and sign in user
 * @param confirmation - Confirmation result from sendOTP
 * @param otp - 6-digit OTP
 * @returns User credential
 */
export const verifyOTP = async (
  confirmation: FirebaseAuthTypes.ConfirmationResult,
  otp: string
): Promise<FirebaseAuthTypes.UserCredential> => {
  try {
    const credential = await confirmation.confirm(otp);
    return credential;
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};

/**
 * Create or update user in Firestore
 * @param userId - Firebase Auth user ID
 * @param phoneNumber - User's phone number
 * @param role - User role (admin or client)
 * @param name - User's name (optional for admin)
 * @returns Created/updated user
 */
export const createOrUpdateUser = async (
  userId: string,
  phoneNumber: string,
  role: UserRole,
  name?: string
): Promise<User> => {
  try {
    const userRef = firestore().collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
      // User exists, return existing data
      const userData = userDoc.data();
      return {
        id: userId,
        phoneNumber: userData?.phoneNumber || phoneNumber,
        role: userData?.role || role,
        name: userData?.name || name || '',
        createdAt: userData?.createdAt?.toDate() || new Date(),
      };
    } else {
      // Create new user
      const newUser: Omit<User, 'id'> = {
        phoneNumber,
        role,
        name: name || '',
        createdAt: new Date(),
      };

      await userRef.set({
        ...newUser,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      return {
        id: userId,
        ...newUser,
      };
    }
  } catch (error) {
    console.error('Error creating/updating user:', error);
    throw error;
  }
};

/**
 * Get user data from Firestore
 * @param userId - Firebase Auth user ID
 * @returns User data or null
 */
export const getUserData = async (userId: string): Promise<User | null> => {
  try {
    const userDoc = await firestore().collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return null;
    }

    const userData = userDoc.data();
    return {
      id: userId,
      phoneNumber: userData?.phoneNumber || '',
      role: userData?.role || 'client',
      name: userData?.name || '',
      createdAt: userData?.createdAt?.toDate() || new Date(),
    };
  } catch (error) {
    console.error('Error getting user data:', error);
    throw error;
  }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
  try {
    await auth().signOut();
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

/**
 * Get current auth user
 */
export const getCurrentUser = (): FirebaseAuthTypes.User | null => {
  return auth().currentUser;
};

/**
 * Listen to auth state changes
 * @param callback - Callback function
 * @returns Unsubscribe function
 */
export const onAuthStateChanged = (
  callback: (user: FirebaseAuthTypes.User | null) => void
): (() => void) => {
  return auth().onAuthStateChanged(callback);
};

