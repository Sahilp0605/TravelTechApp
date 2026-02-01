# JourneyHub - Travel Tech Platform

A comprehensive travel technology platform built with **Expo (React Native)** and **FastAPI** that makes travel planning, trip execution, and on-trip guidance simple, smart, and automated.

## 🌟 Features

### ✅ Implemented Features

#### 1. **QR-Based Guided Trips**
- Generate unique QR codes for trip vouchers
- Scan QR codes to instantly access complete itineraries
- Deep linking support for seamless app navigation
- Voucher-based travel experience

#### 2. **User Management**
- Separate user types: **Travelers** and **Service Providers**
- Simple email-based authentication
- Persistent session management

#### 3. **Itinerary Management**
- Complete trip schedules with multiple activities
- Activity types: Tours, Meals, Transport, Accommodation
- Date and time management
- Location information for each activity

#### 4. **AI-Powered Monument Discovery**
- **Gemini Vision AI** integration for monument identification
- Take photos or select from gallery
- Get detailed historical information
- Nearby recommendations (hotels, restaurants, attractions)

#### 5. **Trip Planning**
- Search and plan custom trips
- User interest tracking for personalized recommendations
- Trip search history

#### 6. **Mobile-First Design**
- Beautiful, intuitive UI with smooth navigation
- Touch-optimized interactions
- Responsive layouts for all screen sizes
- Safe area support for modern devices

### 🚧 Ready for Enhancement

#### Push Notifications (Infrastructure Ready)
- Time-based activity reminders for travelers
- Service alert notifications for providers
- Backend endpoints implemented
- Expo Notifications SDK integrated
- Needs: Push token registration flow in frontend

#### Quotation System (Backend Ready)
- Generate trip quotations
- Email delivery support (SendGrid configured)
- PDF generation capability
- Needs: Frontend UI for quotation requests

## 🏗️ Technical Architecture

### Frontend (Mobile App)
- **Framework**: Expo (React Native)
- **Routing**: Expo Router (file-based)
- **State Management**: Zustand
- **API Client**: Axios
- **Key Libraries**:
  - expo-camera (QR scanning, photo capture)
  - expo-image-picker (gallery access)
  - expo-barcode-scanner (QR code reading)
  - expo-notifications (push notifications)
  - date-fns (date formatting)
  - react-native-svg (QR code display)

### Backend API
- **Framework**: FastAPI (Python)
- **Database**: MongoDB (Motor async driver)
- **AI Integration**: Google Gemini Vision (via Emergent LLM)
- **QR Generation**: python-qrcode library
- **Email**: SendGrid (configured)

### Key Technologies
- **Image Recognition**: Google Gemini 2.5 Pro Vision
- **QR Codes**: Generated with Base64 encoding for easy display
- **Deep Linking**: Custom URL scheme for QR code scanning

## 📱 App Screens

### Main Screens
1. **Welcome Screen** - App introduction with quick actions
2. **Login/Register** - User authentication with type selection
3. **Home Dashboard** - Quick access to all features
4. **QR Scanner** - Scan vouchers to access trips
5. **Discover** - AI monument identification
6. **Itinerary View** - Complete trip details with activities
7. **My Trips** - View all user itineraries (ready for data)
8. **Plan Trip** - Trip planning interface (ready for enhancement)

## 🔧 Setup & Configuration

### Environment Variables

#### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
EMERGENT_LLM_KEY=sk-emergent-8Fe423f5859Fb96325
SENDGRID_API_KEY=your_sendgrid_key_here
SENDER_EMAIL=noreply@travelapp.com
```

#### Frontend (.env)
```
EXPO_PUBLIC_BACKEND_URL=https://journeyhub-49.preview.emergentagent.com
EXPO_PACKAGER_PROXY_URL=[auto-configured]
EXPO_PACKAGER_HOSTNAME=[auto-configured]
```

### Required Permissions

#### iOS (app.json)
- Camera Usage: "Scan monuments and QR codes"
- Photo Library: "Select photos to identify places"
- Location: "Show nearby attractions"

#### Android (app.json)
- CAMERA
- READ_EXTERNAL_STORAGE
- WRITE_EXTERNAL_STORAGE
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- POST_NOTIFICATIONS

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Vouchers & QR Codes
- `POST /api/vouchers/generate` - Generate voucher with QR
- `GET /api/vouchers/{code}/itinerary` - Get itinerary by voucher

### Itineraries
- `POST /api/itineraries` - Create itinerary
- `GET /api/itineraries/{id}` - Get itinerary details
- `GET /api/users/{userId}/itineraries` - Get user's itineraries

### AI Features
- `POST /api/monuments/identify` - Identify monument from photo

### Trip Planning
- `POST /api/trip-searches` - Log trip search
- `GET /api/users/{userId}/interests` - Get user interests

### Quotations
- `POST /api/quotations/generate` - Generate quotation
- `GET /api/quotations/{id}` - Get quotation details

### Demo/Testing
- `POST /api/demo/create-sample-trip` - Create sample data
- `GET /api/health` - Health check

## 🚀 Usage Flow

### QR-Based Trip Flow
1. User scans QR code from voucher
2. App extracts voucher code from QR data
3. Fetches complete itinerary from backend
4. Displays trip details with all activities
5. (Future) Sends time-based notifications for activities

### Discovery Flow
1. User takes photo of monument or selects from gallery
2. Image converted to base64
3. Sent to Gemini Vision AI for analysis
4. AI identifies monument and provides information
5. Shows nearby recommendations

### Self-Planned Trip Flow
1. User searches for destinations
2. System logs search for interest tracking
3. User builds custom itinerary
4. Requests quotation
5. Receives quotation via email and in-app

## 🎯 Use Cases

### For Travelers
- ✅ Scan QR vouchers to access pre-planned trips
- ✅ View complete trip schedules
- ✅ Discover monument information via AI
- 🔄 Receive activity reminders (ready to enable)
- 🔄 Plan custom trips
- 🔄 Get quotations

### For Service Providers
- ✅ Register as service provider
- 🔄 View upcoming service requests
- 🔄 Receive service alerts
- 🔄 Manage service schedule

## 📊 Database Collections

### Users
- id, email, name, user_type, created_at

### Itineraries
- id, voucher_id, user_id, trip_name, destination
- start_date, end_date, activities[], created_at

### Activities
- id, title, description, location
- scheduled_time, duration_minutes, activity_type

### Vouchers
- id, voucher_code, itinerary_id
- qr_code_base64, created_at

### Push Tokens
- id, user_id, expo_push_token
- platform, is_valid, created_at

### Trip Searches
- id, user_id, destination, dates
- preferences, created_at

### Quotations
- id, user_id, trip_search_id
- total_cost, breakdown, pdf_base64

## 🔮 Future Enhancements

1. **Complete Push Notifications**
   - Add frontend token registration
   - Implement notification scheduling
   - Service provider alerts

2. **Enhanced Trip Planning**
   - Destination search with filters
   - AI-powered itinerary suggestions
   - Budget estimation

3. **Quotation System UI**
   - Request quotation interface
   - View and download quotations
   - Email integration

4. **Payment Integration**
   - Book trips directly
   - Payment processing
   - Booking confirmations

5. **Social Features**
   - Share trips with friends
   - Review destinations
   - Travel community

6. **Offline Support**
   - Download itineraries
   - Offline map access
   - Cached monument data

## 📝 Testing

### Backend Testing ✅
All backend APIs tested and working:
- ✅ User registration and login
- ✅ Itinerary creation and retrieval
- ✅ Voucher generation with QR codes
- ✅ Monument identification (Gemini AI)
- ✅ MongoDB data persistence
- ✅ Error handling

### Frontend Testing
Ready for manual testing on:
- Physical devices (recommended for camera features)
- Expo Go app (limited features)
- Development builds (full features)

## 🎨 Design Highlights

- **Color Scheme**: Blue primary (#3b5998) with clean white backgrounds
- **Typography**: Bold headers, readable body text
- **Icons**: Ionicons from Expo Vector Icons
- **Spacing**: 8pt grid system (8, 16, 24, 32px)
- **Touch Targets**: Minimum 44x44 points
- **Animations**: Smooth transitions with native feel

## 🔐 Security

- Environment variables for sensitive data
- CORS configured for API access
- Input validation on all endpoints
- Error messages don't expose system details
- Image size limits for AI processing

## 📦 Dependencies

### Main Dependencies
- expo: ^54.0.32
- react-native: 0.81.5
- fastapi: 0.110.1
- motor: 3.3.2 (MongoDB async)
- emergentintegrations: 0.1.0 (Gemini AI)

See package.json and requirements.txt for complete lists.

## 🛠️ Development

### Start Backend
```bash
cd /app/backend
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### Start Frontend
```bash
cd /app/frontend
yarn start
```

### Create Demo Data
```bash
curl -X POST http://localhost:8001/api/demo/create-sample-trip
```

## 📞 Support

For issues or questions:
- Check API health: GET /api/health
- Review backend logs: /var/log/supervisor/backend.err.log
- Review frontend logs: /var/log/supervisor/expo.err.log

---

**Built with ❤️ using Expo, FastAPI, and Gemini AI**
