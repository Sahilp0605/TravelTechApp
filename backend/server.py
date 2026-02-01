from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import qrcode
from io import BytesIO
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Travel Tech API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Get LLM key
EMERGENT_LLM_KEY = os.getenv('EMERGENT_LLM_KEY', '')

# =======================
# DATA MODELS
# =======================

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    user_type: str  # "traveler" or "service_provider"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    user_type: str

class LoginRequest(BaseModel):
    email: EmailStr

class Activity(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    location: str
    scheduled_time: datetime
    duration_minutes: int
    activity_type: str  # "tour", "meal", "transport", "accommodation"

class Itinerary(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    voucher_id: str
    user_id: str
    trip_name: str
    destination: str
    start_date: datetime
    end_date: datetime
    activities: List[Activity]
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ItineraryCreate(BaseModel):
    user_id: str
    trip_name: str
    destination: str
    start_date: datetime
    end_date: datetime
    activities: List[Activity]

class Voucher(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    voucher_code: str
    itinerary_id: str
    qr_code_base64: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PushToken(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    expo_push_token: str
    platform: str  # "ios" or "android"
    is_valid: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PushTokenCreate(BaseModel):
    user_id: str
    expo_push_token: str
    platform: str

class MonumentIdentificationRequest(BaseModel):
    image_base64: str
    user_id: Optional[str] = None

class MonumentInfo(BaseModel):
    monument_name: str
    description: str
    historical_info: str
    location: str
    nearby_hotels: List[str]
    nearby_restaurants: List[str]
    nearby_attractions: List[str]

class TripSearch(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    destination: str
    start_date: datetime
    end_date: datetime
    preferences: dict
    created_at: datetime = Field(default_factory=datetime.utcnow)

class TripSearchCreate(BaseModel):
    user_id: str
    destination: str
    start_date: datetime
    end_date: datetime
    preferences: dict

class Quotation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    trip_search_id: str
    total_cost: float
    breakdown: dict
    pdf_base64: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# =======================
# AUTH ENDPOINTS
# =======================

@api_router.post("/auth/register", response_model=User)
async def register_user(user_data: UserCreate):
    """Register a new user (traveler or service provider)"""
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(**user_data.dict())
    await db.users.insert_one(user.dict())
    return user

@api_router.post("/auth/login")
async def login_user(login_data: LoginRequest):
    """Simple login - returns user info"""
    user = await db.users.find_one({"email": login_data.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return User(**user)

# =======================
# VOUCHER & QR CODE ENDPOINTS
# =======================

@api_router.post("/vouchers/generate")
async def generate_voucher(itinerary_id: str):
    """Generate a voucher with QR code for an itinerary"""
    # Check if itinerary exists
    itinerary = await db.itineraries.find_one({"id": itinerary_id})
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")
    
    # Generate unique voucher code
    voucher_code = f"TRV-{uuid.uuid4().hex[:8].upper()}"
    
    # Create QR code
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(f"travelapp://voucher/{voucher_code}")
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    qr_code_base64 = base64.b64encode(buffer.getvalue()).decode()
    
    voucher = Voucher(
        voucher_code=voucher_code,
        itinerary_id=itinerary_id,
        qr_code_base64=qr_code_base64
    )
    
    await db.vouchers.insert_one(voucher.dict())
    return voucher

@api_router.get("/vouchers/{voucher_code}/itinerary")
async def get_itinerary_by_voucher(voucher_code: str):
    """Fetch itinerary using voucher code (from QR scan)"""
    voucher = await db.vouchers.find_one({"voucher_code": voucher_code})
    if not voucher:
        raise HTTPException(status_code=404, detail="Voucher not found")
    
    itinerary = await db.itineraries.find_one({"id": voucher["itinerary_id"]})
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")
    
    return Itinerary(**itinerary)

# =======================
# ITINERARY ENDPOINTS
# =======================

@api_router.post("/itineraries", response_model=Itinerary)
async def create_itinerary(itinerary_data: ItineraryCreate):
    """Create a new trip itinerary"""
    itinerary = Itinerary(
        voucher_id="",  # Will be set when voucher is generated
        **itinerary_data.dict()
    )
    await db.itineraries.insert_one(itinerary.dict())
    return itinerary

@api_router.get("/itineraries/{itinerary_id}", response_model=Itinerary)
async def get_itinerary(itinerary_id: str):
    """Get itinerary details"""
    itinerary = await db.itineraries.find_one({"id": itinerary_id})
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")
    
    return Itinerary(**itinerary)

@api_router.get("/users/{user_id}/itineraries", response_model=List[Itinerary])
async def get_user_itineraries(user_id: str):
    """Get all itineraries for a user"""
    itineraries = await db.itineraries.find({"user_id": user_id}).to_list(100)
    return [Itinerary(**it) for it in itineraries]

# =======================
# PUSH NOTIFICATION ENDPOINTS
# =======================

@api_router.post("/push-tokens")
async def register_push_token(token_data: PushTokenCreate):
    """Register a push notification token"""
    # Remove old tokens for this user
    await db.push_tokens.delete_many({"user_id": token_data.user_id})
    
    token = PushToken(**token_data.dict())
    await db.push_tokens.insert_one(token.dict())
    return {"status": "success", "message": "Token registered"}

# =======================
# IMAGE RECOGNITION ENDPOINTS
# =======================

@api_router.post("/monuments/identify")
async def identify_monument(request: MonumentIdentificationRequest):
    """Identify a monument from a photo using Gemini Vision"""
    try:
        # Initialize Gemini chat
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"monument-{uuid.uuid4().hex[:8]}",
            system_message="You are a travel guide expert. Identify monuments and provide detailed information."
        ).with_model("gemini", "gemini-2.5-pro")
        
        # Create image content
        image_content = ImageContent(image_base64=request.image_base64)
        
        # Create message
        message = UserMessage(
            text="""Analyze this image and identify if it's a famous monument, tourist attraction, or landmark. 
            If identified, provide:
            1. Name of the monument/place
            2. Brief description (2-3 sentences)
            3. Historical information
            4. Location (city, country)
            5. 3 nearby hotel recommendations
            6. 3 nearby restaurant recommendations
            7. 3 nearby tourist attractions
            
            If not a recognizable tourist attraction, respond with: "NOT_RECOGNIZED"
            
            Format your response as JSON with keys: monument_name, description, historical_info, location, nearby_hotels (array), nearby_restaurants (array), nearby_attractions (array)""",
            file_contents=[image_content]
        )
        
        # Get response
        response = await chat.send_message(message)
        
        if "NOT_RECOGNIZED" in response:
            raise HTTPException(status_code=404, detail="No history found - this doesn't appear to be a recognized monument or tourist attraction")
        
        # Parse response (simplified - in production, use proper JSON parsing)
        return {"status": "success", "data": response}
        
    except Exception as e:
        logger.error(f"Error identifying monument: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to identify monument: {str(e)}")

# =======================
# TRIP PLANNING ENDPOINTS
# =======================

@api_router.post("/trip-searches", response_model=TripSearch)
async def create_trip_search(search_data: TripSearchCreate):
    """Log a user's trip search for interest tracking"""
    search = TripSearch(**search_data.dict())
    await db.trip_searches.insert_one(search.dict())
    return search

@api_router.get("/users/{user_id}/interests")
async def get_user_interests(user_id: str):
    """Get user's search history for personalized recommendations"""
    searches = await db.trip_searches.find({"user_id": user_id}).to_list(50)
    
    # Analyze interests
    destinations = {}
    for search in searches:
        dest = search.get("destination", "")
        destinations[dest] = destinations.get(dest, 0) + 1
    
    return {
        "top_destinations": sorted(destinations.items(), key=lambda x: x[1], reverse=True)[:5],
        "total_searches": len(searches)
    }

# =======================
# QUOTATION ENDPOINTS
# =======================

@api_router.post("/quotations/generate")
async def generate_quotation(user_id: str, trip_search_id: str):
    """Generate a quotation for a trip plan"""
    search = await db.trip_searches.find_one({"id": trip_search_id})
    if not search:
        raise HTTPException(status_code=404, detail="Trip search not found")
    
    # Calculate mock pricing (in production, calculate based on actual data)
    days = (search["end_date"] - search["start_date"]).days
    base_cost = days * 150  # $150 per day
    
    breakdown = {
        "accommodation": days * 80,
        "meals": days * 40,
        "activities": days * 30,
        "total": base_cost
    }
    
    # Generate simple PDF content as base64 (simplified)
    pdf_content = f"""
    TRAVEL QUOTATION
    ================
    Destination: {search['destination']}
    Duration: {days} days
    
    Breakdown:
    - Accommodation: ${breakdown['accommodation']}
    - Meals: ${breakdown['meals']}
    - Activities: ${breakdown['activities']}
    
    TOTAL: ${breakdown['total']}
    """
    
    pdf_base64 = base64.b64encode(pdf_content.encode()).decode()
    
    quotation = Quotation(
        user_id=user_id,
        trip_search_id=trip_search_id,
        total_cost=breakdown['total'],
        breakdown=breakdown,
        pdf_base64=pdf_base64
    )
    
    await db.quotations.insert_one(quotation.dict())
    return quotation

@api_router.get("/quotations/{quotation_id}")
async def get_quotation(quotation_id: str):
    """Get quotation details"""
    quotation = await db.quotations.find_one({"id": quotation_id})
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
    
    return Quotation(**quotation)

# =======================
# GENERAL ENDPOINTS
# =======================

@api_router.get("/")
async def root():
    return {"message": "Travel Tech API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

@api_router.post("/demo/create-sample-trip")
async def create_sample_trip():
    """Create a sample trip with voucher for demo purposes"""
    # Create demo user
    demo_user = User(
        email="demo@journeyhub.com",
        name="Demo Traveler",
        user_type="traveler"
    )
    await db.users.delete_many({"email": demo_user.email})
    await db.users.insert_one(demo_user.dict())
    
    # Create sample itinerary
    start_date = datetime.utcnow() + timedelta(days=7)
    activities = [
        Activity(
            title="City Tour",
            description="Explore the historic city center with a local guide",
            location="Downtown",
            scheduled_time=start_date + timedelta(hours=9),
            duration_minutes=180,
            activity_type="tour"
        ),
        Activity(
            title="Traditional Lunch",
            description="Enjoy authentic local cuisine at a renowned restaurant",
            location="Old Quarter",
            scheduled_time=start_date + timedelta(hours=12, minutes=30),
            duration_minutes=90,
            activity_type="meal"
        ),
        Activity(
            title="Museum Visit",
            description="Discover ancient artifacts and cultural history",
            location="National Museum",
            scheduled_time=start_date + timedelta(hours=15),
            duration_minutes=120,
            activity_type="tour"
        )
    ]
    
    itinerary = Itinerary(
        voucher_id="",
        user_id=demo_user.id,
        trip_name="Paris Adventure",
        destination="Paris, France",
        start_date=start_date,
        end_date=start_date + timedelta(days=3),
        activities=activities
    )
    await db.itineraries.insert_one(itinerary.dict())
    
    # Generate voucher with QR code
    voucher_code = f"TRV-{uuid.uuid4().hex[:8].upper()}"
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(f"travelapp://voucher/{voucher_code}")
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    qr_code_base64 = base64.b64encode(buffer.getvalue()).decode()
    
    voucher = Voucher(
        voucher_code=voucher_code,
        itinerary_id=itinerary.id,
        qr_code_base64=qr_code_base64
    )
    await db.vouchers.insert_one(voucher.dict())
    
    return {
        "status": "success",
        "message": "Sample trip created successfully",
        "data": {
            "user": demo_user.dict(),
            "itinerary": itinerary.dict(),
            "voucher_code": voucher_code,
            "qr_code_base64": qr_code_base64
        }
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
