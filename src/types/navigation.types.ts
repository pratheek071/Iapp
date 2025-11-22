import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  RoleSelection: undefined;
  PhoneAuth: { role: 'admin' | 'client' };
  ClientRegistration: { phoneNumber: string; userId: string };
  ClientNavigator: NavigatorScreenParams<ClientStackParamList>;
  AdminNavigator: NavigatorScreenParams<AdminStackParamList>;
};

export type ClientStackParamList = {
  LoanApplication: undefined;
  LoanStatus: undefined;
  Payment: { loanId: string };
};

export type AdminStackParamList = {
  Dashboard: undefined;
  LoanRequests: undefined;
  PaymentHistory: undefined;
  LoanDetails: { loanId: string };
};

