# Production Build Instructions

## Quick APK Build for Testing

### Step 1: Install EAS CLI
```bash
cd /app/frontend
npm install -g eas-cli
```

### Step 2: Login to Expo
```bash
eas login
# Use your Expo account or create one at expo.dev
```

### Step 3: Configure Project
```bash
eas build:configure
```

### Step 4: Build APK (Android)
```bash
# For testing - generates APK
eas build -p android --profile preview

# This will:
# 1. Upload your code to Expo servers
# 2. Build the APK
# 3. Provide download link when complete (15-20 mins)
```

### Step 5: Download & Install
- Open the provided link
- Download APK to your Android phone
- Install and test

## For iOS Build
```bash
eas build -p ios --profile preview
# Requires Apple Developer Account ($99/year)
```

## Production Builds for Store
```bash
# Android (AAB for Play Store)
eas build -p android --profile production

# iOS (for App Store)
eas build -p ios --profile production
```

## Submit to Stores
```bash
eas submit -p android
eas submit -p ios
```

---

## Alternative: Expo Go (Limited Features)

For quick testing without build:
1. Install "Expo Go" app from Play Store/App Store
2. Scan the QR code shown in terminal when running `expo start`
3. **Note**: Camera/QR features won't work in Expo Go

---

## Build Configuration (eas.json)

Already configured in `/app/frontend/eas.json`:
- **preview**: For testing (APK/IPA)
- **production**: For store submission (AAB/APP)

## Estimated Build Times
- Android APK: 15-20 minutes
- iOS IPA: 20-25 minutes
- First build takes longer (subsequent builds are faster)

## Download Link Validity
- Build download links are valid for 30 days
- You can always re-download from expo.dev dashboard
