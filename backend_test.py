#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class DestacaEnLineaAPITester:
    def __init__(self, base_url="https://lead-convert-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {"raw_response": response.text[:200]}
            else:
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                return False, {}

        except requests.exceptions.ConnectionError as e:
            print(f"❌ FAILED - Connection Error: {str(e)}")
            return False, {}
        except requests.exceptions.Timeout as e:
            print(f"❌ FAILED - Timeout: {str(e)}")
            return False, {}
        except Exception as e:
            print(f"❌ FAILED - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "/", 200)

    def test_create_lead(self):
        """Test creating a new lead"""
        test_lead_data = {
            "nombre": "Juan",
            "apellido": "Pérez",
            "empresa": "Test Company SL",
            "sitio_web": "https://testcompany.com",
            "interes_principal": "email-marketing",
            "presupuesto_mensual": "1000-2500",
            "mensaje": "Estoy interesado en sus servicios de email marketing para mi empresa.",
            "acepto_tratamiento": True
        }
        
        success, response = self.run_test(
            "Create Lead",
            "POST",
            "/leads",
            200,
            data=test_lead_data
        )
        
        if success and 'id' in response:
            print(f"   Lead ID: {response['id']}")
            return response.get('id')
        return None

    def test_get_leads(self):
        """Test retrieving all leads"""
        success, response = self.run_test(
            "Get All Leads",
            "GET",
            "/leads",
            200
        )
        
        if success:
            if isinstance(response, list):
                print(f"   Found {len(response)} leads")
                return True
            else:
                print(f"   Response is not a list: {type(response)}")
                return False
        return False

    def test_create_lead_missing_required_fields(self):
        """Test creating lead with missing required fields"""
        incomplete_data = {
            "nombre": "Juan",
            # Missing apellido, empresa, interes_principal, presupuesto_mensual, mensaje
            "acepto_tratamiento": True
        }
        
        success, response = self.run_test(
            "Create Lead (Missing Fields)",
            "POST",
            "/leads",
            422,  # Expecting validation error
            data=incomplete_data
        )
        return success

    def test_create_lead_without_consent(self):
        """Test creating lead without consent checkbox"""
        no_consent_data = {
            "nombre": "María",
            "apellido": "García",
            "empresa": "Test Company 2",
            "interes_principal": "google-ads",
            "presupuesto_mensual": "500-1000",
            "mensaje": "Test message",
            "acepto_tratamiento": False
        }
        
        # The API should still accept this (checkbox validation is frontend)
        success, response = self.run_test(
            "Create Lead (No Consent)",
            "POST",
            "/leads",
            200,
            data=no_consent_data
        )
        return success

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Test create status
        status_data = {"client_name": "Test Client"}
        success1, response1 = self.run_test(
            "Create Status Check",
            "POST",
            "/status",
            200,
            data=status_data
        )
        
        # Test get status
        success2, response2 = self.run_test(
            "Get Status Checks",
            "GET",
            "/status",
            200
        )
        
        return success1 and success2

def main():
    print("🚀 Starting Destaca en Línea API Tests")
    print("=" * 60)
    
    tester = DestacaEnLineaAPITester()
    
    # Test API availability
    if not tester.test_api_root()[0]:
        print("\n❌ API Root endpoint failed - Backend may be down")
        print("\nTesting Summary:")
        print(f"📊 Tests passed: {tester.tests_passed}/{tester.tests_run}")
        return 1
    
    # Test leads endpoints
    lead_id = tester.test_create_lead()
    tester.test_get_leads()
    
    # Test validation
    tester.test_create_lead_missing_required_fields()
    tester.test_create_lead_without_consent()
    
    # Test status endpoints
    tester.test_status_endpoints()
    
    # Summary
    print("\n" + "=" * 60)
    print("🎯 Testing Summary:")
    print(f"📊 Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} test(s) failed.")
        return 1

if __name__ == "__main__":
    sys.exit(main())