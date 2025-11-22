export type UserRole = 'admin' | 'client';

export interface User {
  id: string;
  phoneNumber: string;
  role: UserRole;
  name: string;
  createdAt: Date;
  fcmToken?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

