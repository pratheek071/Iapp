# 📱 Loan Monitoring App - Complete Setup Instructions

This guide will help you set up Firebase, WhatsApp Business API, and Google Pay for your Loan Monitoring Mobile App.

---

## 📋 Table of Contents
1. [Firebase Setup](#1-firebase-setup)
2. [Firebase Cloud Functions Setup](#2-firebase-cloud-functions-setup)
3. [WhatsApp Business API Setup](#3-whatsapp-business-api-setup)
4. [Google Pay / UPI Setup](#4-google-pay--upi-setup)
5. [Android Setup](#5-android-setup)
6. [iOS Setup](#6-ios-setup)
7. [Running the App](#7-running-the-app)
8. [Testing](#8-testing)

---

## 1. Firebase Setup

### Step 1.1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name: `loan-monitoring-app` (or your choice)
4. Disable Google Analytics (optional)
5. Click **"Create project"**

### Step 1.2: Enable Phone Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Click **"Phone"** provider
3. Click **"Enable"** toggle
4. For testing, add test phone numbers (optional):
   - Example: `+919999999999` with OTP `123456`
5. Click **"Save"**

### Step 1.3: Create Firestore Database

1. Go to **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in production mode"** (we'll set rules later)
4. Select a location (e.g., `asia-south1` for India)
5. Click **"Enable"**

### Step 1.4: Set Firestore Security Rules

Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Helper function to check if user is the owner
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isOwner(userId);
      allow delete: if false;
    }
    
    // Loans collection
    match /loans/{loanId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAdmin();
      allow delete: if false;
    }
    
    // Payments collection
    match /payments/{paymentId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAdmin();
      allow delete: if false;
    }
    
    // Payment schedule collection
    match /paymentSchedule/{scheduleId} {
      allow read: if isAuthenticated();
      allow create: if isAdmin();
      allow update: if isAdmin();
      allow delete: if false;
    }
  }
}
```

### Step 1.5: Add Android App to Firebase

1. In Firebase Console, click **"Add app"** → **Android**
2. **Android package name**: `com.iapp` (from your `app/build.gradle`)
3. **App nickname**: `Loan App Android` (optional)
4. Click **"Register app"**
5. **Download** `google-services.json`
6. Place it in: `android/app/google-services.json`
7. Click **"Next"** → **"Continue to console"**

### Step 1.6: Add iOS App to Firebase (for iOS support)

1. In Firebase Console, click **"Add app"** → **iOS**
2. **iOS bundle ID**: `org.reactjs.native.example.Iapp` (from your `Info.plist`)
3. Click **"Register app"**
4. **Download** `GoogleService-Info.plist`
5. Place it in: `ios/Iapp/GoogleService-Info.plist`
6. Click **"Next"** → **"Continue to console"**

### Step 1.7: Update Firebase Configuration

Edit `firebase.config.ts`:

```typescript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",              // From google-services.json: current_key
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",        // From google-services.json: project_id
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID", // From google-services.json: project_number
  appId: "YOUR_APP_ID",                // From google-services.json: mobilesdk_app_id
};
```

---

## 2. Firebase Cloud Functions Setup

Cloud Functions will automatically generate payment schedules and send daily WhatsApp reminders.

### Step 2.1: Install Firebase CLI

```bash
npm install -g firebase-tools
```

### Step 2.2: Login to Firebase

```bash
firebase login
```

### Step 2.3: Initialize Functions

```bash
firebase init functions
```

- Select your Firebase project
- Choose **TypeScript**
- Install dependencies: **Yes**

### Step 2.4: Install Additional Dependencies

```bash
cd functions
npm install axios
cd ..
```

### Step 2.5: Create Cloud Functions

Create `functions/src/index.ts`:

```typescript
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import axios from 'axios';

admin.initializeApp();

// WhatsApp Configuration
const WHATSAPP_CONFIG = {
  apiUrl: 'https://graph.facebook.com/v18.0',
  phoneNumberId: 'YOUR_PHONE_NUMBER_ID',
  accessToken: 'YOUR_ACCESS_TOKEN',
};

// Send WhatsApp Message
async function sendWhatsAppMessage(to: string, message: string) {
  try {
    const phoneNumber = to.replace('+', '');
    await axios.post(
      `${WHATSAPP_CONFIG.apiUrl}/${WHATSAPP_CONFIG.phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phoneNumber,
        type: 'text',
        text: { body: message },
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_CONFIG.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('WhatsApp error:', error);
  }
}

// Generate Payment Schedule when Loan is Approved
export const generatePaymentSchedule = functions.firestore
  .document('loans/{loanId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    
    if (before.status === 'pending' && after.status === 'active') {
      const { loanId } = context.params;
      const { totalDays, dailyInstallment, startDate, clientId } = after;
      
      const batch = admin.firestore().batch();
      const scheduleRef = admin.firestore().collection('paymentSchedule');
      
      for (let day = 1; day <= totalDays; day++) {
        const dueDate = new Date(startDate.toDate());
        dueDate.setDate(dueDate.getDate() + day - 1);
        
        const scheduleDoc = scheduleRef.doc();
        batch.set(scheduleDoc, {
          loanId,
          clientId,
          dueDate: admin.firestore.Timestamp.fromDate(dueDate),
          dayNumber: day,
          amount: dailyInstallment,
          status: 'pending',
          notificationSent: false,
        });
      }
      
      await batch.commit();
      console.log(`Generated ${totalDays} schedules for loan ${loanId}`);
    }
  });

// Send Daily Payment Reminders at 9:00 AM IST
export const sendDailyReminders = functions.pubsub
  .schedule('0 9 * * *')
  .timeZone('Asia/Kolkata')
  .onRun(async (context) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const schedules = await admin.firestore()
      .collection('paymentSchedule')
      .where('status', '==', 'pending')
      .where('dueDate', '>=', admin.firestore.Timestamp.fromDate(today))
      .where('dueDate', '<', admin.firestore.Timestamp.fromDate(tomorrow))
      .get();

    const promises = schedules.docs.map(async (doc) => {
      const schedule = doc.data();
      
      const loanDoc = await admin.firestore()
        .collection('loans')
        .doc(schedule.loanId)
        .get();
      const loan = loanDoc.data();

      if (loan) {
        const message = `🔔 Payment Reminder\n\nHello ${loan.clientName},\n\nYour daily loan payment is due today:\n\n💰 Amount: ₹${schedule.amount}\n📋 Loan Type: ${loan.loanType}\n📅 Day: ${schedule.dayNumber}/${loan.totalDays}\n\nPlease complete your payment before end of day.\n\nThank you!`;
        
        await sendWhatsAppMessage(loan.clientPhone, message);
        
        await doc.ref.update({
          notificationSent: true,
          whatsappSentAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    });

    await Promise.all(promises);
    console.log(`Sent ${promises.length} reminders`);
  });

// Update Payment Schedule when Payment is Made
export const updatePaymentStatus = functions.firestore
  .document('payments/{paymentId}')
  .onCreate(async (snap, context) => {
    const payment = snap.data();
    
    const schedules = await admin.firestore()
      .collection('paymentSchedule')
      .where('loanId', '==', payment.loanId)
      .where('dayNumber', '==', payment.dayNumber)
      .where('status', '==', 'pending')
      .limit(1)
      .get();
    
    if (!schedules.empty) {
      await schedules.docs[0].ref.update({
        status: 'paid',
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    
    // Check if all payments completed
    const allSchedules = await admin.firestore()
      .collection('paymentSchedule')
      .where('loanId', '==', payment.loanId)
      .get();
    
    const allPaid = allSchedules.docs.every(doc => doc.data().status === 'paid');
    
    if (allPaid) {
      await admin.firestore()
        .collection('loans')
        .doc(payment.loanId)
        .update({ status: 'completed' });
    }
  });
```

### Step 2.6: Deploy Functions

```bash
firebase deploy --only functions
```

---

## 3. WhatsApp Business API Setup

### Step 3.1: Create Meta Business Account

1. Go to [Meta Business Suite](https://business.facebook.com/)
2. Click **"Create account"**
3. Follow the setup wizard

### Step 3.2: Apply for WhatsApp Business API

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new app → **"Business"** type
3. Add **"WhatsApp"** product
4. Follow verification steps

### Step 3.3: Get Credentials

1. In WhatsApp settings, note:
   - **Phone Number ID**
   - **Business Account ID**
2. Generate **Access Token**:
   - Go to **System Users** → Create system user
   - Generate token with `whatsapp_business_messaging` permission

### Step 3.4: Update Configuration

Update `src/services/notifications/whatsapp.ts`:

```typescript
const WHATSAPP_CONFIG = {
  apiUrl: 'https://graph.facebook.com/v18.0',
  phoneNumberId: 'YOUR_PHONE_NUMBER_ID', // From step 3.3
  accessToken: 'YOUR_ACCESS_TOKEN',       // From step 3.3
};
```

Also update in `functions/src/index.ts` for Cloud Functions.

### Step 3.5: Verify Webhook (Optional for production)

For receiving message status updates, set up webhook in Meta Developer Console.

---

## 4. Google Pay / UPI Setup

### Step 4.1: For Development (UPI Intent)

The app uses UPI deep linking which works with any UPI app (Google Pay, PhonePe, Paytm).

Update `src/services/payment/gpay.ts`:

```typescript
const paymentRequest: PaymentRequest = {
  amount,
  merchantName: 'Your Business Name',
  merchantUPI: 'yourbusiness@paytm', // Your UPI ID
  transactionNote: `Loan Payment - Day ${dayNumber}`,
  transactionRef,
};
```

### Step 4.2: For Production (Google Pay API)

1. Register at [Google Pay Business Console](https://pay.google.com/business/console/)
2. Get Merchant ID
3. Integrate Google Pay SDK
4. Update payment configuration

---

## 5. Android Setup

### Step 5.1: Update Android Build Files

Edit `android/build.gradle`:

```gradle
buildscript {
  dependencies {
    classpath 'com.google.gms:google-services:4.4.0' // Add this
  }
}
```

Edit `android/app/build.gradle`:

```gradle
apply plugin: 'com.google.gms.google-services' // Add at bottom
```

### Step 5.2: Enable SHA Certificate Fingerprints

```bash
cd android
./gradlew signingReport
```

Copy the SHA-1 and SHA-256 fingerprints to Firebase Console:
- **Project Settings** → **Your apps** → **Android** → **SHA certificate fingerprints**

### Step 5.3: Add Permissions

Edit `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

---

## 6. iOS Setup

### Step 6.1: Install CocoaPods Dependencies

```bash
cd ios
pod install
cd ..
```

### Step 6.2: Update Info.plist

Add these keys to `ios/Iapp/Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>com.googleusercontent.apps.YOUR-CLIENT-ID</string>
    </array>
  </dict>
</array>
```

---

## 7. Running the App

### Step 7.1: Start Metro Bundler

```bash
npm start
```

### Step 7.2: Run on Android

```bash
npm run android
```

### Step 7.3: Run on iOS (Mac only)

```bash
npm run ios
```

---

## 8. Testing

### Test Phone Numbers for Development

Add test phone numbers in Firebase Console:
- **Authentication** → **Sign-in method** → **Phone** → **Phone numbers for testing**

Example:
- Phone: `+919876543210`
- OTP: `123456`

### Test Loan Flow

1. **Client Side:**
   - Open app → Select "Client"
   - Enter test phone number
   - Enter OTP
   - Fill name and submit
   - Apply for a loan
   - Make payment

2. **Admin Side:**
   - Open app → Select "Admin"
   - Enter admin phone number
   - View loan requests
   - Approve loan
   - View payment history

---

## 📝 Important Notes

1. **Firebase Billing**: Enable Blaze (Pay as you go) plan for Cloud Functions
2. **WhatsApp Costs**: Check WhatsApp Business API pricing
3. **Security**: Never commit credentials to Git
4. **Production**: Use environment variables for sensitive data

---

## 🆘 Troubleshooting

### Firebase Authentication Issues
- Check if Phone Auth is enabled
- Verify SHA certificates are added
- Test with test phone numbers first

### WhatsApp Not Sending
- Verify Phone Number ID and Access Token
- Check if business is verified
- Test with registered phone numbers

### Payment Not Working
- Ensure UPI apps are installed
- Test with small amounts first
- Check transaction logs

---

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Firebase](https://rnfirebase.io/)
- [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Google Pay Integration](https://developers.google.com/pay)

---

## ✅ Checklist

Before going live:

- [ ] Firebase project created and configured
- [ ] Phone authentication enabled
- [ ] Firestore database created with security rules
- [ ] Cloud Functions deployed
- [ ] WhatsApp Business API configured
- [ ] Payment method set up
- [ ] Android app built and tested
- [ ] iOS app built and tested (if applicable)
- [ ] Test with multiple scenarios
- [ ] Security rules reviewed
- [ ] Backup and monitoring set up

---

**Need Help?** Contact your development team or refer to the official documentation.

