import requests
import sys
import json
from datetime import datetime

class FinOptionProAPITester:
    def __init__(self, base_url="https://tradesimple.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            details = ""
            
            if not success:
                details = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'No error details')}"
                except:
                    details += f" - Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"status": "success"}
            else:
                return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_signup(self):
        """Test user signup"""
        timestamp = datetime.now().strftime('%H%M%S')
        signup_data = {
            "name": f"Test User {timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        response = self.run_test(
            "User Signup",
            "POST",
            "auth/signup",
            200,
            data=signup_data
        )
        
        if response and 'token' in response:
            self.token = response['token']
            self.user_data = response['user']
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_login(self):
        """Test user login with created credentials"""
        if not self.user_data:
            print("❌ Cannot test login - no user data from signup")
            return False
            
        login_data = {
            "email": self.user_data['email'],
            "password": "TestPass123!"
        }
        
        response = self.run_test(
            "User Login",
            "POST", 
            "auth/login",
            200,
            data=login_data
        )
        
        if response and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_get_me(self):
        """Test get current user endpoint"""
        response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return response is not None

    def test_market_snapshot(self):
        """Test market snapshot endpoint"""
        response = self.run_test(
            "Market Snapshot",
            "GET",
            "market/snapshot",
            200
        )
        
        if response:
            # Validate response structure
            if isinstance(response, list) and len(response) >= 3:
                required_fields = ['symbol', 'ltp', 'change', 'change_percent', 'volume', 'oi']
                for market in response:
                    if all(field in market for field in required_fields):
                        print(f"   ✓ Valid market data for {market['symbol']}")
                    else:
                        print(f"   ⚠ Missing fields in {market.get('symbol', 'unknown')} data")
                return True
        return False

    def test_option_chain(self):
        """Test option chain endpoints for different symbols"""
        symbols = ['NIFTY', 'BANKNIFTY', 'SENSEX']
        
        for symbol in symbols:
            response = self.run_test(
                f"Option Chain - {symbol}",
                "GET",
                f"market/option-chain/{symbol}",
                200
            )
            
            if response:
                required_fields = ['symbol', 'expiry', 'spot_price', 'pcr', 'options']
                if all(field in response for field in required_fields):
                    print(f"   ✓ Valid option chain structure for {symbol}")
                    print(f"   ✓ Spot price: {response['spot_price']}, PCR: {response['pcr']}")
                    print(f"   ✓ Options count: {len(response['options'])}")
                else:
                    print(f"   ⚠ Missing required fields in {symbol} option chain")

    def test_greeks(self):
        """Test Greeks endpoints for different symbols"""
        symbols = ['NIFTY', 'BANKNIFTY', 'SENSEX']
        
        for symbol in symbols:
            response = self.run_test(
                f"Greeks - {symbol}",
                "GET",
                f"market/greeks/{symbol}",
                200
            )
            
            if response and isinstance(response, list):
                if len(response) > 0:
                    required_fields = ['strike', 'delta', 'gamma', 'theta', 'vega']
                    if all(field in response[0] for field in required_fields):
                        print(f"   ✓ Valid Greeks structure for {symbol}")
                        print(f"   ✓ Greeks count: {len(response)}")
                    else:
                        print(f"   ⚠ Missing required fields in {symbol} Greeks")

    def test_strategies(self):
        """Test strategy endpoints"""
        # Test list strategies
        response = self.run_test(
            "List Strategies",
            "GET",
            "strategies",
            200
        )
        
        if response and isinstance(response, list):
            print(f"   ✓ Found {len(response)} strategies")
            
            # Test individual strategy endpoints
            expected_strategies = ["Long Call", "Long Put", "Bull Call Spread", "Bear Put Spread", "Iron Condor", "Straddle", "Strangle"]
            
            for strategy in expected_strategies:
                strategy_response = self.run_test(
                    f"Strategy - {strategy}",
                    "GET",
                    f"strategies/{strategy}",
                    200
                )
                
                if strategy_response:
                    required_fields = ['name', 'description', 'legs', 'payoff']
                    if all(field in strategy_response for field in required_fields):
                        print(f"   ✓ Valid strategy structure for {strategy}")
                        print(f"   ✓ Legs count: {len(strategy_response['legs'])}")
                        print(f"   ✓ Payoff points: {len(strategy_response['payoff'])}")
                    else:
                        print(f"   ⚠ Missing required fields in {strategy}")

    def test_education_articles(self):
        """Test education articles endpoint"""
        response = self.run_test(
            "Education Articles",
            "GET",
            "education/articles",
            200
        )
        
        if response and isinstance(response, list):
            print(f"   ✓ Found {len(response)} articles")
            
            for article in response:
                required_fields = ['id', 'title', 'description', 'category', 'content']
                if all(field in article for field in required_fields):
                    print(f"   ✓ Valid article: {article['title']} ({article['category']})")
                else:
                    print(f"   ⚠ Missing fields in article {article.get('id', 'unknown')}")
            return True
        return False

    def test_root_endpoint(self):
        """Test root API endpoint"""
        response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return response is not None

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🚀 Starting FinOption Pro API Test Suite")
        print("=" * 60)
        
        # Test basic endpoints (no auth required)
        self.test_root_endpoint()
        self.test_market_snapshot()
        self.test_option_chain()
        self.test_greeks()
        self.test_strategies()
        self.test_education_articles()
        
        # Test authentication flow
        if self.test_signup():
            self.test_get_me()
            # Test login with different credentials
            self.test_login()
            self.test_get_me()
        
        # Print final results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check details above.")
            return 1

def main():
    tester = FinOptionProAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())