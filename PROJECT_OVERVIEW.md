# 🏦 Loan Monitoring Mobile App - Project Overview

A complete React Native mobile application for managing loans with automated payment reminders via WhatsApp and Google Pay integration.

---

## 📱 Features

### Client Features
- ✅ Phone OTP Authentication
- ✅ User Registration
- ✅ Loan Application with Auto-calculated EMI
- ✅ Multiple Loan Types (Education, Personal, Home, Car)
- ✅ Interest Rate Auto-selection
- ✅ Loan Status Tracking
- ✅ Daily Payment with Google Pay/UPI
- ✅ Payment History
- ✅ WhatsApp Payment Reminders (9 AM daily)

### Admin Features
- ✅ Phone OTP Authentication
- ✅ Dashboard with Statistics
- ✅ Loan Request Management (Approve/Reject)
- ✅ Active Loans Monitoring
- ✅ Daily Payment Tracking
- ✅ Payment History with Date Filters
- ✅ Total Collections Summary

---

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React Native 0.82.1 + TypeScript
- **Navigation**: React Navigation (Stack + Bottom Tabs)
- **Backend**: Firebase (Auth, Firestore, Functions)
- **State Management**: Custom Hooks + React State
- **Payment**: Google Pay / UPI Intent
- **Notifications**: WhatsApp Business API
- **UI Components**: React Native Paper

### Project Structure
```
Iapp/
├── src/
│   ├── screens/          # All screen components
│   │   ├── auth/         # Authentication screens
│   │   ├── client/       # Client-specific screens
│   │   └── admin/        # Admin-specific screens
│   ├── navigation/       # Navigation configuration
│   ├── services/         # External services integration
│   │   ├── firebase/     # Firebase services
│   │   ├── payment/      # Payment integration
│   │   └── notifications/# WhatsApp integration
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Utility functions
│   ├── types/            # TypeScript types
│   ├── constants/        # Constants and configs
│   └── components/       # Reusable components
├── android/              # Android native code
├── ios/                  # iOS native code
├── firebase.config.ts    # Firebase configuration
├── App.tsx              # Main app component
└── package.json         # Dependencies
```

---

## 🔄 User Flow

### Client Flow
```
1. Open App → Select "Client"
2. Enter Phone Number → Receive OTP → Verify
3. Complete Registration (Name)
4. Navigate to Dashboard
5. Apply for Loan:
   - Select Loan Type (Education/Personal/Home/Car)
   - Interest Rate Auto-displays (5%, 5.5%, 6%, 6.5%)
   - Enter Amount
   - Select Duration (3-48 months)
   - View Calculation (Daily EMI, Total Amount)
   - Submit Request
6. Wait for Admin Approval
7. After Approval:
   - Receive WhatsApp notification
   - Daily WhatsApp reminder at 9 AM
   - Open app → Go to Payment
   - Pay daily amount via Google Pay
   - View payment history
```

### Admin Flow
```
1. Open App → Select "Admin"
2. Enter Phone Number → Receive OTP → Verify
3. Navigate to Dashboard:
   - View Statistics:
     * Pending Requests
     * Active Loans
     * Today's Collections
     * Total Outstanding
4. Manage Loan Requests:
   - View all pending applications
   - Review loan details
   - Approve or Reject
5. Track Payments:
   - View daily payments
   - See customer payment status
   - Filter by date
   - Export reports (future feature)
```

---

## 💾 Database Schema

### Firebase Firestore Collections

#### 1. users
```typescript
{
  id: string,
  phoneNumber: string,
  role: 'admin' | 'client',
  name: string,
  createdAt: timestamp,
  fcmToken?: string
}
```

#### 2. loans
```typescript
{
  id: string,
  clientId: string,
  clientName: string,
  clientPhone: string,
  loanType: 'education' | 'personal' | 'home' | 'car',
  interestRate: number,
  principalAmount: number,
  totalAmount: number,
  durationMonths: number,
  dailyInstallment: number,
  totalDays: number,
  status: 'pending' | 'approved' | 'active' | 'completed' | 'rejected',
  requestedAt: timestamp,
  approvedAt?: timestamp,
  startDate?: timestamp,
  endDate?: timestamp
}
```

#### 3. payments
```typescript
{
  id: string,
  loanId: string,
  clientId: string,
  clientName: string,
  amount: number,
  paymentDate: timestamp,
  dayNumber: number,
  transactionId: string,
  status: 'success' | 'failed' | 'pending',
  method: 'gpay'
}
```

#### 4. paymentSchedule
```typescript
{
  id: string,
  loanId: string,
  clientId: string,
  dueDate: timestamp,
  dayNumber: number,
  amount: number,
  status: 'pending' | 'paid' | 'overdue',
  paidAt?: timestamp,
  notificationSent: boolean,
  whatsappSentAt?: timestamp
}
```

---

## 🔐 Security

### Firebase Security Rules
- Users can only read their own data
- Admins have elevated permissions
- Loan updates restricted to admins
- Payment creation requires authentication
- All operations logged

### Authentication
- Phone OTP via Firebase Auth
- Secure session management
- Role-based access control

---

## 📊 Loan Calculations

### Interest Rates
- Education Loan: 5% p.a.
- Personal Loan: 5.5% p.a.
- Home Loan: 6% p.a.
- Car Loan: 6.5% p.a.

### Formula
```
Total Days = Duration (months) × 30
Interest Amount = Principal × (Rate/100) × (Duration/12)
Total Amount = Principal + Interest Amount
Daily Installment = Total Amount / Total Days
```

### Example
```
Loan Type: Education
Principal: ₹1,00,000
Interest Rate: 5%
Duration: 12 months

Calculation:
Total Days = 12 × 30 = 360 days
Interest = 100000 × (5/100) × (12/12) = ₹5,000
Total Amount = 100000 + 5000 = ₹1,05,000
Daily Installment = 105000 / 360 = ₹291.67
```

---

## 📲 Notifications

### WhatsApp Integration
- **Daily Reminders**: Sent at 9:00 AM IST
- **Loan Approval**: Sent when admin approves
- **Payment Confirmation**: Sent after successful payment

### Message Templates
```
🔔 Payment Reminder
Hello [Name],
Your daily loan payment is due today:
💰 Amount: ₹[Amount]
📋 Loan Type: [Type]
📅 Day: [X]/[Total]
Please complete your payment before end of day.

✅ Loan Approved!
Congratulations [Name],
Your [Type] loan for ₹[Amount] has been approved!
Duration: [X] months
Daily payments start tomorrow.

✅ Payment Successful
Hello [Name],
Your payment of ₹[Amount] has been received.
Day: [X]
Remaining Days: [Y]
Thank you!
```

---

## 🎨 UI/UX Design

### Color Scheme
- Primary: #6200EE (Purple)
- Secondary: #03DAC6 (Teal)
- Success: #4CAF50 (Green)
- Error: #B00020 (Red)
- Warning: #FFA500 (Orange)
- Admin: #FF6B6B (Red)
- Client: #4ECDC4 (Cyan)

### Screen Layouts
- **Role Selection**: Two large cards with icons
- **Auth Screens**: Clean, minimal with OTP input
- **Client Dashboard**: Tabbed navigation (Apply, Loans, Payment)
- **Admin Dashboard**: Statistics cards + Quick actions
- **Forms**: Dropdown pickers, auto-calculations
- **Lists**: Card-based with status badges

---

## 🚀 Deployment

### Android
1. Generate signed APK
2. Upload to Google Play Console
3. Configure app details
4. Submit for review

### iOS
1. Archive in Xcode
2. Upload to App Store Connect
3. Configure app metadata
4. Submit for review

---

## 📈 Future Enhancements

### Phase 2 Features
- [ ] Push Notifications (Firebase Cloud Messaging)
- [ ] Loan Calculator Preview
- [ ] EMI Payment Schedule Display
- [ ] Overdue Payment Alerts
- [ ] Late Payment Penalties
- [ ] PDF Statement Generation
- [ ] Multi-language Support
- [ ] Dark Mode
- [ ] Biometric Authentication
- [ ] Credit Score Integration

### Phase 3 Features
- [ ] Analytics Dashboard
- [ ] Export to Excel
- [ ] Automated Tax Calculations
- [ ] Loan Refinancing
- [ ] Multiple Payment Methods (Cards, Net Banking)
- [ ] Chat Support
- [ ] Document Upload (KYC)
- [ ] E-Signature Integration

---

## 🧪 Testing Scenarios

### Manual Testing Checklist
- [ ] Client registration flow
- [ ] Loan application with all types
- [ ] Admin approval process
- [ ] Payment processing
- [ ] WhatsApp notifications
- [ ] Error handling (network issues)
- [ ] Session management
- [ ] Data persistence
- [ ] Edge cases (invalid inputs)

---

## 📞 Support

For technical support or questions:
- Check `SETUP_INSTRUCTIONS.md` for setup help
- Review Firebase Console logs
- Check WhatsApp Business API status
- Review payment gateway logs

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 👥 Development Team

- **Project Manager**: [Name]
- **Lead Developer**: [Name]
- **UI/UX Designer**: [Name]
- **QA Engineer**: [Name]

---

## 📅 Version History

### v1.0.0 (Current)
- Initial release
- Complete loan management system
- WhatsApp notifications
- Google Pay integration
- Admin dashboard
- Client portal

---

**Built with ❤️ using React Native**

