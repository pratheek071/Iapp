import { useState, useEffect } from 'react';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import {
  sendOTP,
  verifyOTP,
  createOrUpdateUser,
  getUserData,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from '../services/firebase/auth';
import { User, UserRole } from '../types';

interface UseAuthReturn {
  user: User | null;
  firebaseUser: FirebaseAuthTypes.User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sendOTP: (phoneNumber: string) => Promise<FirebaseAuthTypes.ConfirmationResult>;
  verifyOTP: (
    confirmation: FirebaseAuthTypes.ConfirmationResult,
    otp: string
  ) => Promise<FirebaseAuthTypes.UserCredential>;
  registerUser: (
    userId: string,
    phoneNumber: string,
    role: UserRole,
    name?: string
  ) => Promise<User>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (authUser) => {
      setFirebaseUser(authUser);
      
      if (authUser) {
        try {
          const userData = await getUserData(authUser.uid);
          setUser(userData);
        } catch (error) {
          console.error('Error fetching user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleSendOTP = async (phoneNumber: string) => {
    return sendOTP(phoneNumber);
  };

  const handleVerifyOTP = async (
    confirmation: FirebaseAuthTypes.ConfirmationResult,
    otp: string
  ) => {
    return verifyOTP(confirmation, otp);
  };

  const registerUser = async (
    userId: string,
    phoneNumber: string,
    role: UserRole,
    name?: string
  ): Promise<User> => {
    const newUser = await createOrUpdateUser(userId, phoneNumber, role, name);
    setUser(newUser);
    return newUser;
  };

  const handleSignOut = async () => {
    await firebaseSignOut();
    setUser(null);
    setFirebaseUser(null);
  };

  const refreshUser = async () => {
    if (firebaseUser) {
      const userData = await getUserData(firebaseUser.uid);
      setUser(userData);
    }
  };

  return {
    user,
    firebaseUser,
    isLoading,
    isAuthenticated: !!user && !!firebaseUser,
    sendOTP: handleSendOTP,
    verifyOTP: handleVerifyOTP,
    registerUser,
    signOut: handleSignOut,
    refreshUser,
  };
};

