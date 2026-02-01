#!/usr/bin/env python3
"""
Travel Tech API Backend Testing Suite
Tests all backend endpoints and complete user flow
"""

import requests
import json
from datetime import datetime, timedelta
import base64
import sys
import os

# Get backend URL from frontend .env
BACKEND_URL = "https://journeyhub-49.preview.emergentagent.com/api"

class TravelTechAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_user = None
        self.test_itinerary = None
        self.test_voucher = None
        
    def log(self, message, level="INFO"):
        """Log test messages"""
        print(f"[{level}] {message}")
        
    def test_health_check(self):
        """Test health endpoint"""
        self.log("Testing health check endpoint...")
        try:
            response = self.session.get(f"{self.base_url}/health")
            if response.status_code == 200:
                data = response.json()
                self.log(f"✅ Health check passed: {data}")
                return True
            else:
                self.log(f"❌ Health check failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Health check error: {str(e)}", "ERROR")
            return False
    
    def test_register_user(self):
        """Test user registration"""
        self.log("Testing user registration...")
        
        user_data = {
            "email": "sarah.explorer@traveltech.com",
            "name": "Sarah Explorer",
            "user_type": "traveler"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=user_data)
            if response.status_code == 200:
                self.test_user = response.json()
                self.log(f"✅ User registration successful: {self.test_user['name']} ({self.test_user['id']})")
                
                # Verify user data
                if (self.test_user['email'] == user_data['email'] and 
                    self.test_user['name'] == user_data['name'] and
                    self.test_user['user_type'] == user_data['user_type']):
                    self.log("✅ User data validation passed")
                    return True
                else:
                    self.log("❌ User data validation failed", "ERROR")
                    return False
            else:
                self.log(f"❌ User registration failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ User registration error: {str(e)}", "ERROR")
            return False
    
    def test_duplicate_registration(self):
        """Test duplicate user registration (should fail)"""
        self.log("Testing duplicate user registration...")
        
        user_data = {
            "email": "sarah.explorer@traveltech.com",  # Same email as before
            "name": "Sarah Explorer Duplicate",
            "user_type": "traveler"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=user_data)
            if response.status_code == 400:
                self.log("✅ Duplicate registration correctly rejected")
                return True
            else:
                self.log(f"❌ Duplicate registration should have failed but got: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Duplicate registration test error: {str(e)}", "ERROR")
            return False
    
    def test_login_user(self):
        """Test user login"""
        self.log("Testing user login...")
        
        if not self.test_user:
            self.log("❌ No test user available for login test", "ERROR")
            return False
            
        login_data = {
            "email": self.test_user['email']
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/login", json=login_data)
            if response.status_code == 200:
                user_data = response.json()
                self.log(f"✅ User login successful: {user_data['name']}")
                
                # Verify login returns same user
                if user_data['id'] == self.test_user['id']:
                    self.log("✅ Login user data validation passed")
                    return True
                else:
                    self.log("❌ Login returned different user", "ERROR")
                    return False
            else:
                self.log(f"❌ User login failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ User login error: {str(e)}", "ERROR")
            return False
    
    def test_login_nonexistent_user(self):
        """Test login with non-existent user (should fail)"""
        self.log("Testing login with non-existent user...")
        
        login_data = {
            "email": "nonexistent@example.com"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/login", json=login_data)
            if response.status_code == 404:
                self.log("✅ Non-existent user login correctly rejected")
                return True
            else:
                self.log(f"❌ Non-existent user login should have failed but got: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Non-existent user login test error: {str(e)}", "ERROR")
            return False
    
    def test_create_itinerary(self):
        """Test itinerary creation"""
        self.log("Testing itinerary creation...")
        
        if not self.test_user:
            self.log("❌ No test user available for itinerary creation", "ERROR")
            return False
        
        # Create sample activities for next week
        start_date = datetime.now() + timedelta(days=7)
        end_date = start_date + timedelta(days=3)
        
        activities = [
            {
                "title": "City Walking Tour",
                "description": "Explore the historic downtown area with a local guide",
                "location": "Downtown Historic District",
                "scheduled_time": (start_date + timedelta(hours=10)).isoformat(),
                "duration_minutes": 180,
                "activity_type": "tour"
            },
            {
                "title": "Traditional Lunch",
                "description": "Authentic local cuisine at a family-owned restaurant",
                "location": "Casa Bella Restaurant",
                "scheduled_time": (start_date + timedelta(hours=13)).isoformat(),
                "duration_minutes": 90,
                "activity_type": "meal"
            },
            {
                "title": "Airport Transfer",
                "description": "Private transfer from hotel to airport",
                "location": "International Airport",
                "scheduled_time": (end_date + timedelta(hours=8)).isoformat(),
                "duration_minutes": 45,
                "activity_type": "transport"
            }
        ]
        
        itinerary_data = {
            "user_id": self.test_user['id'],
            "trip_name": "European Adventure",
            "destination": "Barcelona, Spain",
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "activities": activities
        }
        
        try:
            response = self.session.post(f"{self.base_url}/itineraries", json=itinerary_data)
            if response.status_code == 200:
                self.test_itinerary = response.json()
                self.log(f"✅ Itinerary creation successful: {self.test_itinerary['trip_name']} ({self.test_itinerary['id']})")
                
                # Verify itinerary data
                if (self.test_itinerary['user_id'] == self.test_user['id'] and
                    self.test_itinerary['trip_name'] == itinerary_data['trip_name'] and
                    len(self.test_itinerary['activities']) == len(activities)):
                    self.log("✅ Itinerary data validation passed")
                    return True
                else:
                    self.log("❌ Itinerary data validation failed", "ERROR")
                    return False
            else:
                self.log(f"❌ Itinerary creation failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Itinerary creation error: {str(e)}", "ERROR")
            return False
    
    def test_get_itinerary(self):
        """Test getting itinerary by ID"""
        self.log("Testing get itinerary by ID...")
        
        if not self.test_itinerary:
            self.log("❌ No test itinerary available", "ERROR")
            return False
        
        try:
            response = self.session.get(f"{self.base_url}/itineraries/{self.test_itinerary['id']}")
            if response.status_code == 200:
                itinerary_data = response.json()
                self.log(f"✅ Get itinerary successful: {itinerary_data['trip_name']}")
                
                # Verify data matches
                if itinerary_data['id'] == self.test_itinerary['id']:
                    self.log("✅ Itinerary retrieval data validation passed")
                    return True
                else:
                    self.log("❌ Itinerary retrieval data validation failed", "ERROR")
                    return False
            else:
                self.log(f"❌ Get itinerary failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Get itinerary error: {str(e)}", "ERROR")
            return False
    
    def test_get_nonexistent_itinerary(self):
        """Test getting non-existent itinerary (should fail)"""
        self.log("Testing get non-existent itinerary...")
        
        fake_id = "nonexistent-itinerary-id"
        
        try:
            response = self.session.get(f"{self.base_url}/itineraries/{fake_id}")
            if response.status_code == 404:
                self.log("✅ Non-existent itinerary correctly rejected")
                return True
            else:
                self.log(f"❌ Non-existent itinerary should have failed but got: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Non-existent itinerary test error: {str(e)}", "ERROR")
            return False
    
    def test_generate_voucher(self):
        """Test voucher generation with QR code"""
        self.log("Testing voucher generation...")
        
        if not self.test_itinerary:
            self.log("❌ No test itinerary available for voucher generation", "ERROR")
            return False
        
        try:
            response = self.session.post(f"{self.base_url}/vouchers/generate?itinerary_id={self.test_itinerary['id']}")
            if response.status_code == 200:
                self.test_voucher = response.json()
                self.log(f"✅ Voucher generation successful: {self.test_voucher['voucher_code']}")
                
                # Verify voucher data
                if (self.test_voucher['itinerary_id'] == self.test_itinerary['id'] and
                    self.test_voucher['voucher_code'].startswith('TRV-') and
                    self.test_voucher['qr_code_base64']):
                    self.log("✅ Voucher data validation passed")
                    
                    # Verify QR code is valid base64
                    try:
                        base64.b64decode(self.test_voucher['qr_code_base64'])
                        self.log("✅ QR code base64 validation passed")
                        return True
                    except Exception:
                        self.log("❌ QR code base64 validation failed", "ERROR")
                        return False
                else:
                    self.log("❌ Voucher data validation failed", "ERROR")
                    return False
            else:
                self.log(f"❌ Voucher generation failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Voucher generation error: {str(e)}", "ERROR")
            return False
    
    def test_generate_voucher_invalid_itinerary(self):
        """Test voucher generation with invalid itinerary ID (should fail)"""
        self.log("Testing voucher generation with invalid itinerary...")
        
        fake_id = "invalid-itinerary-id"
        
        try:
            response = self.session.post(f"{self.base_url}/vouchers/generate?itinerary_id={fake_id}")
            if response.status_code == 404:
                self.log("✅ Invalid itinerary voucher generation correctly rejected")
                return True
            else:
                self.log(f"❌ Invalid itinerary voucher generation should have failed but got: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Invalid itinerary voucher generation test error: {str(e)}", "ERROR")
            return False
    
    def test_get_itinerary_by_voucher(self):
        """Test getting itinerary using voucher code"""
        self.log("Testing get itinerary by voucher code...")
        
        if not self.test_voucher:
            self.log("❌ No test voucher available", "ERROR")
            return False
        
        try:
            response = self.session.get(f"{self.base_url}/vouchers/{self.test_voucher['voucher_code']}/itinerary")
            if response.status_code == 200:
                itinerary_data = response.json()
                self.log(f"✅ Get itinerary by voucher successful: {itinerary_data['trip_name']}")
                
                # Verify it's the same itinerary
                if itinerary_data['id'] == self.test_itinerary['id']:
                    self.log("✅ Voucher itinerary retrieval validation passed")
                    return True
                else:
                    self.log("❌ Voucher itinerary retrieval validation failed", "ERROR")
                    return False
            else:
                self.log(f"❌ Get itinerary by voucher failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Get itinerary by voucher error: {str(e)}", "ERROR")
            return False
    
    def test_get_itinerary_by_invalid_voucher(self):
        """Test getting itinerary with invalid voucher code (should fail)"""
        self.log("Testing get itinerary by invalid voucher...")
        
        fake_voucher = "INVALID-VOUCHER-CODE"
        
        try:
            response = self.session.get(f"{self.base_url}/vouchers/{fake_voucher}/itinerary")
            if response.status_code == 404:
                self.log("✅ Invalid voucher correctly rejected")
                return True
            else:
                self.log(f"❌ Invalid voucher should have failed but got: {response.status_code}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Invalid voucher test error: {str(e)}", "ERROR")
            return False
    
    def test_complete_flow(self):
        """Test the complete user flow"""
        self.log("\n" + "="*60)
        self.log("TESTING COMPLETE TRAVEL TECH API FLOW")
        self.log("="*60)
        
        results = []
        
        # Test each step
        results.append(("Health Check", self.test_health_check()))
        results.append(("User Registration", self.test_register_user()))
        results.append(("Duplicate Registration (Error Case)", self.test_duplicate_registration()))
        results.append(("User Login", self.test_login_user()))
        results.append(("Login Non-existent User (Error Case)", self.test_login_nonexistent_user()))
        results.append(("Create Itinerary", self.test_create_itinerary()))
        results.append(("Get Itinerary", self.test_get_itinerary()))
        results.append(("Get Non-existent Itinerary (Error Case)", self.test_get_nonexistent_itinerary()))
        results.append(("Generate Voucher with QR", self.test_generate_voucher()))
        results.append(("Generate Voucher Invalid ID (Error Case)", self.test_generate_voucher_invalid_itinerary()))
        results.append(("Get Itinerary by Voucher", self.test_get_itinerary_by_voucher()))
        results.append(("Get Itinerary Invalid Voucher (Error Case)", self.test_get_itinerary_by_invalid_voucher()))
        
        # Summary
        self.log("\n" + "="*60)
        self.log("TEST RESULTS SUMMARY")
        self.log("="*60)
        
        passed = 0
        failed = 0
        
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            self.log(f"{test_name}: {status}")
            if result:
                passed += 1
            else:
                failed += 1
        
        self.log(f"\nTotal Tests: {len(results)}")
        self.log(f"Passed: {passed}")
        self.log(f"Failed: {failed}")
        
        if failed == 0:
            self.log("\n🎉 ALL TESTS PASSED! Travel Tech API is working correctly.")
            return True
        else:
            self.log(f"\n⚠️  {failed} tests failed. Please check the issues above.")
            return False

def main():
    """Run the complete test suite"""
    print("Travel Tech API Backend Testing Suite")
    print(f"Testing backend at: {BACKEND_URL}")
    print("-" * 60)
    
    tester = TravelTechAPITester()
    success = tester.test_complete_flow()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()