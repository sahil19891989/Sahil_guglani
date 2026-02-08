from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ===== AUTH MODELS =====
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TokenResponse(BaseModel):
    token: str
    user: User

# ===== MARKET DATA MODELS =====
class OptionData(BaseModel):
    strike: float
    call_oi: int
    call_change_oi: int
    call_volume: int
    call_iv: float
    call_ltp: float
    call_change: float
    put_ltp: float
    put_change: float
    put_volume: int
    put_iv: float
    put_oi: int
    put_change_oi: int

class OptionChain(BaseModel):
    symbol: str
    expiry: str
    spot_price: float
    pcr: float
    options: List[OptionData]

class Greeks(BaseModel):
    strike: float
    delta: float
    gamma: float
    theta: float
    vega: float

class MarketSnapshot(BaseModel):
    symbol: str
    ltp: float
    change: float
    change_percent: float
    volume: int
    oi: int

# ===== STRATEGY MODELS =====
class StrategyPayoff(BaseModel):
    price: float
    profit: float

class Strategy(BaseModel):
    name: str
    description: str
    legs: List[dict]
    max_profit: Optional[float]
    max_loss: Optional[float]
    breakeven: List[float]
    payoff: List[StrategyPayoff]

# ===== UTILITY FUNCTIONS =====
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

# ===== MOCK DATA GENERATORS =====
def generate_option_chain(symbol: str = "NIFTY") -> OptionChain:
    spot_price = 22500.0 if symbol == "NIFTY" else 48500.0
    strikes = [spot_price + (i * 50) for i in range(-10, 11)]
    
    options = []
    total_call_oi = 0
    total_put_oi = 0
    
    for strike in strikes:
        distance = abs(strike - spot_price)
        call_oi = random.randint(100000, 500000) if distance < 300 else random.randint(10000, 100000)
        put_oi = random.randint(100000, 500000) if distance < 300 else random.randint(10000, 100000)
        total_call_oi += call_oi
        total_put_oi += put_oi
        
        option = OptionData(
            strike=strike,
            call_oi=call_oi,
            call_change_oi=random.randint(-50000, 50000),
            call_volume=random.randint(10000, 100000),
            call_iv=round(random.uniform(12, 25), 2),
            call_ltp=max(1, round(abs(spot_price - strike) * 0.3 + random.uniform(-20, 20), 2)) if strike >= spot_price else max(1, round(random.uniform(5, 50), 2)),
            call_change=round(random.uniform(-10, 10), 2),
            put_ltp=max(1, round(abs(spot_price - strike) * 0.3 + random.uniform(-20, 20), 2)) if strike <= spot_price else max(1, round(random.uniform(5, 50), 2)),
            put_change=round(random.uniform(-10, 10), 2),
            put_volume=random.randint(10000, 100000),
            put_iv=round(random.uniform(12, 25), 2),
            put_oi=put_oi,
            put_change_oi=random.randint(-50000, 50000)
        )
        options.append(option)
    
    pcr = round(total_put_oi / total_call_oi, 2) if total_call_oi > 0 else 1.0
    
    return OptionChain(
        symbol=symbol,
        expiry="31-Jan-2026",
        spot_price=spot_price,
        pcr=pcr,
        options=options
    )

def generate_greeks(symbol: str = "NIFTY") -> List[Greeks]:
    spot_price = 22500.0 if symbol == "NIFTY" else 48500.0
    strikes = [spot_price + (i * 50) for i in range(-10, 11)]
    
    greeks_list = []
    for strike in strikes:
        greeks_list.append(Greeks(
            strike=strike,
            delta=round(random.uniform(-1, 1), 3),
            gamma=round(random.uniform(0, 0.01), 5),
            theta=round(random.uniform(-5, 0), 3),
            vega=round(random.uniform(0, 20), 2)
        ))
    
    return greeks_list

def generate_market_snapshot() -> List[MarketSnapshot]:
    return [
        MarketSnapshot(
            symbol="NIFTY",
            ltp=22500.35,
            change=145.20,
            change_percent=0.65,
            volume=45678900,
            oi=12345678
        ),
        MarketSnapshot(
            symbol="BANKNIFTY",
            ltp=48520.75,
            change=-234.50,
            change_percent=-0.48,
            volume=23456780,
            oi=8765432
        ),
        MarketSnapshot(
            symbol="SENSEX",
            ltp=74123.45,
            change=289.30,
            change_percent=0.39,
            volume=15678900,
            oi=5678901
        )
    ]

def calculate_strategy_payoff(strategy_name: str, spot_price: float = 22500) -> Strategy:
    strategies = {
        "Long Call": {
            "description": "Buy a call option - bullish strategy with limited risk",
            "legs": [{"type": "buy_call", "strike": spot_price + 100, "premium": 150}],
            "max_profit": None,
            "max_loss": 150,
            "breakeven": [spot_price + 250]
        },
        "Long Put": {
            "description": "Buy a put option - bearish strategy with limited risk",
            "legs": [{"type": "buy_put", "strike": spot_price - 100, "premium": 150}],
            "max_profit": None,
            "max_loss": 150,
            "breakeven": [spot_price - 250]
        },
        "Bull Call Spread": {
            "description": "Buy lower strike call, sell higher strike call - limited profit and loss",
            "legs": [
                {"type": "buy_call", "strike": spot_price, "premium": 200},
                {"type": "sell_call", "strike": spot_price + 200, "premium": 100}
            ],
            "max_profit": 100,
            "max_loss": 100,
            "breakeven": [spot_price + 100]
        },
        "Bear Put Spread": {
            "description": "Buy higher strike put, sell lower strike put - limited profit and loss",
            "legs": [
                {"type": "buy_put", "strike": spot_price, "premium": 200},
                {"type": "sell_put", "strike": spot_price - 200, "premium": 100}
            ],
            "max_profit": 100,
            "max_loss": 100,
            "breakeven": [spot_price - 100]
        },
        "Iron Condor": {
            "description": "Sell OTM call spread and OTM put spread - profit from low volatility",
            "legs": [
                {"type": "buy_put", "strike": spot_price - 300, "premium": 50},
                {"type": "sell_put", "strike": spot_price - 150, "premium": 100},
                {"type": "sell_call", "strike": spot_price + 150, "premium": 100},
                {"type": "buy_call", "strike": spot_price + 300, "premium": 50}
            ],
            "max_profit": 100,
            "max_loss": 50,
            "breakeven": [spot_price - 250, spot_price + 250]
        },
        "Straddle": {
            "description": "Buy call and put at same strike - profit from high volatility",
            "legs": [
                {"type": "buy_call", "strike": spot_price, "premium": 150},
                {"type": "buy_put", "strike": spot_price, "premium": 150}
            ],
            "max_profit": None,
            "max_loss": 300,
            "breakeven": [spot_price - 300, spot_price + 300]
        },
        "Strangle": {
            "description": "Buy OTM call and OTM put - profit from high volatility with lower cost",
            "legs": [
                {"type": "buy_call", "strike": spot_price + 100, "premium": 100},
                {"type": "buy_put", "strike": spot_price - 100, "premium": 100}
            ],
            "max_profit": None,
            "max_loss": 200,
            "breakeven": [spot_price - 300, spot_price + 300]
        }
    }
    
    strategy_data = strategies.get(strategy_name, strategies["Long Call"])
    
    # Generate payoff data
    payoff = []
    price_range = range(int(spot_price - 500), int(spot_price + 500), 20)
    
    for price in price_range:
        profit = 0
        for leg in strategy_data["legs"]:
            if leg["type"] == "buy_call":
                profit += max(0, price - leg["strike"]) - leg["premium"]
            elif leg["type"] == "sell_call":
                profit += leg["premium"] - max(0, price - leg["strike"])
            elif leg["type"] == "buy_put":
                profit += max(0, leg["strike"] - price) - leg["premium"]
            elif leg["type"] == "sell_put":
                profit += leg["premium"] - max(0, leg["strike"] - price)
        
        payoff.append(StrategyPayoff(price=float(price), profit=round(profit, 2)))
    
    return Strategy(
        name=strategy_name,
        description=strategy_data["description"],
        legs=strategy_data["legs"],
        max_profit=strategy_data["max_profit"],
        max_loss=strategy_data["max_loss"],
        breakeven=strategy_data["breakeven"],
        payoff=payoff
    )

# ===== AUTH ROUTES =====
@api_router.post("/auth/signup", response_model=TokenResponse)
async def signup(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name
    )
    
    user_dict = user.model_dump()
    user_dict["password"] = hash_password(user_data.password)
    user_dict["created_at"] = user_dict["created_at"].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_token(user.id, user.email)
    return TokenResponse(token=token, user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user_data = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    
    if not user_data or not verify_password(credentials.password, user_data["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = User(**user_data)
    token = create_token(user.id, user.email)
    return TokenResponse(token=token, user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ===== MARKET DATA ROUTES =====
@api_router.get("/market/snapshot", response_model=List[MarketSnapshot])
async def get_market_snapshot():
    return generate_market_snapshot()

@api_router.get("/market/option-chain/{symbol}", response_model=OptionChain)
async def get_option_chain(symbol: str):
    return generate_option_chain(symbol.upper())

@api_router.get("/market/greeks/{symbol}", response_model=List[Greeks])
async def get_greeks(symbol: str):
    return generate_greeks(symbol.upper())

# ===== STRATEGY ROUTES =====
@api_router.get("/strategies", response_model=List[str])
async def list_strategies():
    return ["Long Call", "Long Put", "Bull Call Spread", "Bear Put Spread", "Iron Condor", "Straddle", "Strangle"]

@api_router.get("/strategies/{strategy_name}", response_model=Strategy)
async def get_strategy(strategy_name: str, spot_price: float = 22500):
    return calculate_strategy_payoff(strategy_name, spot_price)

# ===== EDUCATION ROUTES =====
@api_router.get("/education/articles")
async def get_education_articles():
    return [
        {
            "id": "1",
            "title": "Options Basics",
            "description": "Understanding calls, puts, and how options work",
            "category": "Beginner",
            "content": "Options are financial derivatives that give buyers the right, but not the obligation, to buy or sell an underlying asset at an agreed-upon price and date..."
        },
        {
            "id": "2",
            "title": "Futures vs Options",
            "description": "Key differences between futures and options contracts",
            "category": "Beginner",
            "content": "While both are derivatives, futures create an obligation while options provide a right. Futures require margin, options require premium..."
        },
        {
            "id": "3",
            "title": "Understanding Greeks",
            "description": "Delta, Gamma, Theta, Vega - the risk metrics explained",
            "category": "Intermediate",
            "content": "Greeks measure different aspects of option risk. Delta measures price sensitivity, Gamma measures delta's rate of change, Theta measures time decay, and Vega measures volatility sensitivity..."
        },
        {
            "id": "4",
            "title": "Risk Management",
            "description": "Essential risk management techniques for options trading",
            "category": "Intermediate",
            "content": "Never risk more than 2% of your capital on a single trade. Use stop losses, understand position sizing, and always define your risk before entering a trade..."
        }
    ]

# ===== BASIC ROUTES =====
@api_router.get("/")
async def root():
    return {"message": "FinOption Pro API", "version": "1.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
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
