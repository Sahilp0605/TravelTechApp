# JourneyHub - Deployment Guide

This guide covers deploying your JourneyHub travel tech platform to production environments.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Deployment](#backend-deployment)
3. [Mobile App Deployment](#mobile-app-deployment)
4. [Database Setup](#database-setup)
5. [Environment Configuration](#environment-configuration)
6. [Testing Before Deploy](#testing-before-deploy)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

### Required Accounts & Keys
1. **MongoDB Atlas** (free tier available) - https://www.mongodb.com/cloud/atlas
2. **Expo Account** - https://expo.dev
3. **Google Cloud** (for Gemini AI) - OR use Emergent LLM Key
4. **SendGrid** (optional, for email) - https://sendgrid.com
5. **Apple Developer Account** ($99/year) - for iOS deployment
6. **Google Play Console** ($25 one-time) - for Android deployment

### Development Tools
- Node.js 18+ 
- Python 3.10+
- Expo CLI: `npm install -g expo-cli eas-cli`
- Git

---

## Backend Deployment

### Option 1: Deploy to Railway.app (Recommended - Free Tier)

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Deploy Backend**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# From your backend directory
cd /app/backend

# Initialize project
railway init

# Add environment variables
railway variables set MONGO_URL="your_mongodb_atlas_url"
railway variables set DB_NAME="journeyhub_prod"
railway variables set EMERGENT_LLM_KEY="your_key"
railway variables set SENDGRID_API_KEY="your_key"
railway variables set SENDER_EMAIL="noreply@yourdom

ain.com"

# Deploy
railway up
```

3. **Get Your Backend URL**
```bash
railway domain
# Example: journeyhub-backend-production.up.railway.app
```

### Option 2: Deploy to Render.com

1. **Create Render Account** - https://render.com

2. **Create New Web Service**
   - Connect your GitHub repo
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn server:app --host 0.0.0.0 --port $PORT`
   - Add environment variables in dashboard

### Option 3: Deploy to AWS/Google Cloud

See detailed cloud deployment guides in `/docs/cloud-deployment.md`

---

## Mobile App Deployment

### Step 1: Configure app.json

Update `/app/frontend/app.json`:

```json
{
  "expo": {
    "name": "JourneyHub",
    "slug": "journeyhub",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "journeyhub",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/images/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#3b5998"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.journeyhub",
      "buildNumber": "1.0.0",
      "infoPlist": {
        "NSCameraUsageDescription": "Scan monuments and QR codes",
        "NSPhotoLibraryUsageDescription": "Select photos to identify places",
        "NSLocationWhenInUseUsageDescription": "Show nearby attractions"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#3b5998"
      },
      "package": "com.yourcompany.journeyhub",
      "versionCode": 1,
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "POST_NOTIFICATIONS"
      ]
    },
    "extra": {
      "eas": {
        "projectId": "your-expo-project-id"
      }
    },
    "plugins": [
      "expo-router",
      "expo-camera",
      "expo-image-picker",
      "expo-barcode-scanner",
      "expo-notifications"
    ]
  }
}
```

### Step 2: Create EAS Build Configuration

Create `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      },
      "ios": {
        "simulator": false
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./google-play-service-account.json",
        "track": "internal"
      },
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "your-app-store-connect-id",
        "appleTeamId": "your-team-id"
      }
    }
  }
}
```

### Step 3: Update Environment Variables

Update `/app/frontend/.env`:

```bash
EXPO_PUBLIC_BACKEND_URL=https://your-backend-url.com
```

### Step 4: Build for Android

```bash
cd /app/frontend

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build APK for testing
eas build --platform android --profile preview

# Build for Play Store
eas build --platform android --profile production
```

### Step 5: Build for iOS

```bash
# Build for App Store
eas build --platform ios --profile production
```

### Step 6: Submit to App Stores

**Google Play Store:**
```bash
eas submit --platform android
```

**Apple App Store:**
```bash
eas submit --platform ios
```

---

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create a free M0 cluster
   - Choose a region close to your backend

2. **Setup Database User**
   - Database Access → Add New Database User
   - Create username/password
   - Grant read/write access

3. **Configure Network Access**
   - Network Access → Add IP Address
   - Allow access from anywhere: `0.0.0.0/0` (or restrict to your backend IPs)

4. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your password

Example connection string:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/journeyhub?retryWrites=true&w=majority
```

5. **Create Database Collections**
   Collections will be created automatically when first accessed:
   - users
   - itineraries
   - vouchers
   - push_tokens
   - trip_searches
   - quotations

---

## Environment Configuration

### Backend Environment Variables (.env)

```bash
# MongoDB
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/
DB_NAME=journeyhub_prod

# AI Integration
EMERGENT_LLM_KEY=sk-emergent-xxxxxxxxxxxx

# Email (Optional)
SENDGRID_API_KEY=SG.xxxxxxxxxxxx
SENDER_EMAIL=noreply@yourapp.com

# Security (Add these for production)
SECRET_KEY=your-secret-key-here-change-this
ALLOWED_ORIGINS=https://yourapp.com,https://www.yourapp.com
```

### Frontend Environment Variables (.env)

```bash
EXPO_PUBLIC_BACKEND_URL=https://your-backend-api.com
```

---

## Testing Before Deploy

### 1. Backend Testing

```bash
# Test all API endpoints
curl https://your-backend-url.com/api/health

# Test authentication
curl -X POST https://your-backend-url.com/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"email":"test@test.com","name":"Test","user_type":"traveler"}'

# Test monument identification
curl -X POST https://your-backend-url.com/api/monuments/identify \\
  -H "Content-Type: application/json" \\
  -d '{"image_base64":"base64_data_here","user_id":"user_id"}'
```

### 2. Mobile App Testing

1. **Internal Testing Build**
```bash
eas build --platform android --profile preview
# Download APK and test on physical device
```

2. **TestFlight (iOS)**
```bash
eas build --platform ios --profile preview
eas submit --platform ios --latest
# Add testers in App Store Connect
```

3. **Google Play Internal Testing**
```bash
eas build --platform android --profile production
eas submit --platform android
# Create internal testing track in Play Console
```

### 3. End-to-End Testing Checklist

- [ ] User registration works
- [ ] Login/logout functions correctly
- [ ] QR code scanning opens correct itinerary
- [ ] Monument discovery identifies landmarks
- [ ] Trip planning saves correctly
- [ ] Quotations generate properly
- [ ] Push notifications register (on physical device)
- [ ] All screens navigate correctly
- [ ] Images load properly
- [ ] Error messages display appropriately

---

## Monitoring & Maintenance

### Backend Monitoring

1. **Set Up Logging**
   - Use Railway/Render built-in logs
   - Or integrate: Sentry, LogRocket, or Datadog

2. **Monitor API Performance**
```python
# Add to server.py
from fastapi.middleware.cors import CORSMiddleware
import time

@app.middleware("http")
async def add_process_time_header(request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

3. **Database Monitoring**
   - MongoDB Atlas provides built-in monitoring
   - Set up alerts for high CPU/memory usage

### Mobile App Monitoring

1. **Expo Updates** (for instant fixes)
```bash
eas update --branch production --message "Bug fix"
```

2. **Crash Reporting**
   - Add Sentry: `expo install sentry-expo`
   - Configure in app.json

3. **Analytics**
   - Add Expo Analytics or Google Analytics
   - Track user flows and feature usage

### Regular Maintenance Tasks

**Weekly:**
- Check error logs
- Monitor API response times
- Review user feedback

**Monthly:**
- Update dependencies
- Review database performance
- Check for security updates
- Analyze user engagement metrics

**Quarterly:**
- Performance optimization
- Feature additions based on user feedback
- Security audit

---

## Cost Estimates

### Free Tier (Getting Started)
- MongoDB Atlas: Free (M0 tier - 512MB)
- Railway Backend: Free ($5 credit/month)
- Expo Builds: Free (limited builds)
- **Total: $0/month**

### Production Tier (Growing)
- MongoDB Atlas: $9/month (M2 tier - 2GB)
- Railway Backend: $20/month
- Expo EAS: $29/month (unlimited builds)
- Apple Developer: $99/year
- Google Play: $25 one-time
- **Total: ~$65/month + $99/year**

### Scale Tier (Thousands of Users)
- MongoDB Atlas: $57/month (M10 tier)
- AWS/GCP Backend: $50-100/month
- SendGrid: $15/month (40k emails)
- Expo EAS Production: $99/month
- **Total: ~$221/month**

---

## Security Best Practices

1. **API Keys**
   - Never commit keys to Git
   - Use environment variables
   - Rotate keys regularly

2. **Authentication**
   - Implement JWT tokens for production
   - Add rate limiting
   - Enable HTTPS only

3. **Database**
   - Use strong passwords
   - Enable MongoDB Atlas IP whitelisting
   - Regular backups

4. **Mobile App**
   - Code obfuscation for production builds
   - Certificate pinning for API calls
   - Secure storage for sensitive data

---

## Rollback Strategy

### Backend Rollback
```bash
# Railway
railway rollback

# Render  
# Use dashboard to rollback to previous deployment
```

### Mobile App Rollback
```bash
# Push previous version as update
eas update --branch production --message "Rollback to v1.0.0"
```

---

## Support & Resources

- **Expo Documentation**: https://docs.expo.dev
- **FastAPI Documentation**: https://fastapi.tiangolo.com
- **MongoDB Atlas Docs**: https://docs.atlas.mongodb.com
- **EAS Build Docs**: https://docs.expo.dev/build/introduction/

---

## Quick Deploy Checklist

- [ ] MongoDB Atlas cluster created & connection string obtained
- [ ] Backend deployed to Railway/Render
- [ ] Backend environment variables configured
- [ ] Backend API tested and working
- [ ] Frontend environment variables updated with backend URL
- [ ] app.json configured with correct bundle IDs
- [ ] Icons and splash screens added
- [ ] EAS project configured
- [ ] Android APK built and tested
- [ ] iOS build created and tested
- [ ] Push notifications tested on physical device
- [ ] All features tested end-to-end
- [ ] Monitoring and error tracking set up
- [ ] App submitted to stores

---

**Ready to deploy!** Follow the steps above and your JourneyHub app will be live! 🚀
