# 📱 BUILD APK & IPA - Complete Guide

## Your Devices:
- 🍎 **iPhone 17 Pro** (iOS)
- 📱 **Samsung** (Android)

---

## ⚡ QUICK START (5 Minutes)

### Step 1: Download Project Code
```bash
# Download all code from this environment
# You can use git or download as ZIP
```

### Step 2: Install Requirements (One-time)
```bash
# Install Node.js (if not installed)
# Download from: https://nodejs.org/ (use LTS version)

# Install EAS CLI globally
npm install -g eas-cli

# Verify installation
eas --version
```

### Step 3: Navigate to Project
```bash
cd /path/to/your/project/frontend
```

### Step 4: Login to Expo
```bash
eas login
```
- Create account at https://expo.dev if you don't have one
- It's FREE for building!

---

## 🤖 BUILD FOR ANDROID (Samsung)

### Quick Build Command:
```bash
cd frontend
eas build -p android --profile preview
```

### What Happens:
1. ✅ EAS uploads your code to Expo servers
2. ✅ Builds APK on their servers (takes 15-20 mins)
3. ✅ Gives you download link
4. ✅ APK is valid for 30 days

### Installation:
1. Open download link on your Samsung
2. Download APK file
3. Allow "Install from unknown sources" if prompted
4. Install and test!

---

## 🍎 BUILD FOR iOS (iPhone 17 Pro)

### Requirements:
- Apple Developer Account ($99/year)
- Sign up at: https://developer.apple.com

### Build Command:
```bash
cd frontend
eas build -p ios --profile preview
```

### What Happens:
1. ✅ EAS asks for Apple ID
2. ✅ Automatically handles certificates
3. ✅ Builds IPA file (20-25 mins)
4. ✅ Provides TestFlight link OR direct download

### Installation Options:

**Option A: TestFlight (Recommended)**
1. Install TestFlight app from App Store
2. Open link provided by EAS
3. Install app through TestFlight

**Option B: Direct Install**
1. Register your iPhone UDID with Apple
2. EAS will guide you through this
3. Download and install IPA

---

## 🚀 ALTERNATIVE: Build Both at Once

```bash
# Build for both platforms simultaneously
eas build --platform all --profile preview
```

This creates:
- APK for Android
- IPA for iOS

---

## 📦 WHAT YOU'LL GET

### Android APK:
- File size: ~50-80 MB
- Works on ANY Android device
- Can share with others
- No Play Store needed for testing

### iOS IPA:
- File size: ~60-90 MB
- Works on registered devices
- TestFlight makes it easy
- No App Store needed for testing

---

## ⏱️ BUILD TIME ESTIMATES

| Platform | First Build | Subsequent Builds |
|----------|-------------|-------------------|
| Android  | 15-20 mins  | 10-15 mins       |
| iOS      | 20-25 mins  | 15-20 mins       |

You can check build status at: https://expo.dev

---

## 🎯 STEP-BY-STEP FOR YOU

### For Android (Samsung):

1. **Open Terminal/Command Prompt**

2. **Run these commands:**
```bash
cd frontend
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

3. **Wait for build** (15-20 mins)
   - You'll see progress in terminal
   - Can also check on expo.dev

4. **Download APK**
   - Link will be shown in terminal
   - Or go to https://expo.dev → Your builds
   
5. **Install on Samsung:**
   - Open link on phone
   - Download APK
   - Install

### For iOS (iPhone 17 Pro):

1. **Get Apple Developer Account**
   - Go to https://developer.apple.com
   - Sign up ($99/year)

2. **Run build command:**
```bash
eas build -p ios --profile preview
```

3. **Follow prompts:**
   - Enter Apple ID when asked
   - EAS handles certificates automatically

4. **Install via TestFlight:**
   - Download TestFlight from App Store
   - Open provided link
   - Install app

---

## 🔧 TROUBLESHOOTING

### "eas: command not found"
```bash
npm install -g eas-cli
```

### "Not logged in to Expo"
```bash
eas login
```

### iOS Build Fails
- Make sure you have Apple Developer Account
- Check that your account is active
- Try: `eas build -p ios --clear-cache`

### Android Build Fails
- Check internet connection
- Try: `eas build -p android --clear-cache`

---

## 💡 PRO TIPS

1. **Build both platforms at once:**
   ```bash
   eas build --platform all --profile preview
   ```

2. **Monitor build in browser:**
   - Go to https://expo.dev
   - Click "Builds" to see progress

3. **Share with testers:**
   - Android: Just share APK download link
   - iOS: Add testers' emails in TestFlight

4. **Faster builds:**
   - Subsequent builds are faster
   - Use `--profile preview` for testing
   - Use `--profile production` for store submission

---

## 📱 AFTER BUILDING

### Test Everything:
- ✅ User registration & login
- ✅ QR code scanning
- ✅ Camera for monuments
- ✅ Gallery selection
- ✅ Trip planning
- ✅ Quotation generation
- ✅ Push notifications (will work on physical device!)

### Known Limitations:
- Camera features don't work in web preview
- Push notifications only work on physical devices
- Some features need production backend (currently using local)

---

## 🎊 READY TO SUBMIT TO STORES?

### For Production Builds:

**Android (Google Play):**
```bash
eas build -p android --profile production
eas submit -p android
```

**iOS (App Store):**
```bash
eas build -p ios --profile production
eas submit -p ios
```

Review times:
- Android: 1-3 days
- iOS: 2-7 days

---

## 🆘 NEED HELP?

Common issues and solutions:

1. **Build stuck?**
   - Check https://expo.dev for status
   - Can take up to 30 minutes on first build

2. **Can't install APK?**
   - Enable "Unknown sources" in Android settings
   - Settings → Security → Unknown sources

3. **iOS build failed?**
   - Verify Apple Developer Account is active
   - Check payment status
   - Make sure you're using correct Apple ID

4. **Want to rebuild?**
   ```bash
   eas build -p android --profile preview --clear-cache
   ```

---

## 📞 SUPPORT RESOURCES

- **EAS Documentation**: https://docs.expo.dev/build/introduction/
- **Expo Forum**: https://forums.expo.dev/
- **Apple Developer**: https://developer.apple.com/support/
- **This Project Docs**: Check DEPLOYMENT_GUIDE.md

---

## ✅ SUMMARY

**To get your app on both devices:**

1. Install EAS CLI: `npm install -g eas-cli`
2. Build Android: `eas build -p android --profile preview`
3. Build iOS: `eas build -p ios --profile preview`
4. Wait 15-25 minutes
5. Download and install!

**That's it!** 🎉

The builds happen on Expo's servers, so you don't need any special setup on your machine. Just run the commands and wait for the download links!
