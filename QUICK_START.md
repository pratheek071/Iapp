# 🚀 Quick Start Guide

Get your Loan Monitoring App up and running in 15 minutes!

---

## ⚡ Prerequisites

- Node.js (v20 or higher) ✅ Already installed
- React Native environment set up ✅ Already set up
- Firebase account (free)
- Android Studio (for Android development)
- Xcode (for iOS development - Mac only)

---

## 📦 Step 1: Dependencies (Already Installed ✅)

All npm packages have been installed. Your `package.json` includes:
- React Navigation
- Firebase SDK
- React Native Paper
- Form validation libraries
- And more...

---

## 🔥 Step 2: Firebase Setup (15 minutes)

### 2.1 Create Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Name: `loan-monitoring-app`
4. Click "Create project"

### 2.2 Enable Phone Auth
1. **Authentication** → **Sign-in method**
2. Enable **Phone** provider
3. Add test number: `+919999999999` / OTP: `123456`

### 2.3 Create Firestore
1. **Firestore Database** → **Create database**
2. Choose **Production mode**
3. Select location: **asia-south1**
4. Copy security rules from `SETUP_INSTRUCTIONS.md`

### 2.4 Add Android App
1. **Project Settings** → **Add app** → **Android**
2. Package name: `com.iapp`
3. Download `google-services.json`
4. Place in: `android/app/google-services.json`

### 2.5 Update Config
Edit `firebase.config.ts`:
```typescript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

---

## 📱 Step 3: Run the App

### For Android:

```bash
# Start Metro bundler
npm start

# In another terminal, run Android
npm run android
```

### For iOS (Mac only):

```bash
# Install pods
cd ios && pod install && cd ..

# Run iOS
npm run ios
```

---

## 🧪 Step 4: Test the App

### Test as Client:
1. Open app → Select **"Client"**
2. Phone: `+919999999999` → OTP: `123456`
3. Enter name: "Test User"
4. Apply for loan:
   - Type: Education
   - Amount: 50000
   - Duration: 12 months
5. View loan status

### Test as Admin:
1. Open app → Select **"Admin"**
2. Phone: `+919876543210` → OTP: `123456`
3. View dashboard
4. Approve the test loan
5. Check payment history

---

## ⚙️ Step 5: Optional Configurations

### WhatsApp (Optional for now)
- Set up later using `SETUP_INSTRUCTIONS.md`
- App works without WhatsApp for testing

### Payment (Works with UPI Apps)
- Update merchant UPI ID in `src/services/payment/gpay.ts`
- Default uses UPI intent (works with all UPI apps)

### Cloud Functions (Optional initially)
- Deploy later for automated features
- App works without them for testing

---

## 🎉 You're Ready!

Your app is now running with:
- ✅ Phone authentication
- ✅ Loan application
- ✅ Loan approval system
- ✅ Payment tracking
- ✅ Admin dashboard
- ✅ Client portal

---

## 📚 Next Steps

1. Read `PROJECT_OVERVIEW.md` for complete features
2. Follow `SETUP_INSTRUCTIONS.md` for production setup
3. Configure WhatsApp Business API
4. Deploy Firebase Cloud Functions
5. Test with real phone numbers
6. Build release version for App Store/Play Store

---

## 🐛 Common Issues

### Metro bundler not starting?
```bash
npx react-native start --reset-cache
```

### Android build fails?
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### Firebase auth not working?
- Check `google-services.json` is in correct location
- Verify Phone Auth is enabled in Firebase Console
- Use test phone numbers for development

### Dependencies issues?
```bash
rm -rf node_modules
npm install
```

---

## 💡 Pro Tips

1. **Use Test Phone Numbers**: Add multiple test numbers in Firebase for easier testing
2. **Check Logs**: Use `npx react-native log-android` or `npx react-native log-ios`
3. **Debug Mode**: Enable debug log in code for detailed logs
4. **Hot Reload**: Press `r` in Metro bundler to reload, `d` for dev menu
5. **Inspect Network**: Use React Native Debugger for network requests

---

## 📞 Need Help?

- Check the error message in terminal
- Look at Firebase Console logs
- Review `SETUP_INSTRUCTIONS.md`
- Check React Native documentation

---

**Happy Coding! 🚀**

