from fastapi import FastAPI, Depends, HTTPException, status, Body, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List, Optional
import models, schemas, database
from database import engine, get_db, settings
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
import uuid

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Bharat Charge Finder API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

async def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/auth/login")
async def login_user_request_otp(body: schemas.LoginBody, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == body.email).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Generate OTP
    import random
    otp_code = f"{random.randint(100000, 999999)}"
    
    # Invalidate previous OTPs for this email
    db.query(models.OTP).filter(models.OTP.email == body.email).delete()
    
    # Save new OTP
    expires_at = datetime.utcnow() + timedelta(minutes=5)
    db_otp = models.OTP(
        id=str(uuid.uuid4()),
        email=body.email,
        otp_code=otp_code,
        attempts=0,
        expires_at=expires_at
    )
    db.add(db_otp)
    db.commit()
    
    # Simulate sending email
    print(f"\n{'='*50}\n[EMAIL SIMULATION] To: {body.email} | Subject: Your Login OTP\nYour OTP is: {otp_code}\n{'='*50}\n")
    
    return {"message": "OTP sent to email. Please verify."}

@app.post("/auth/verify-otp", response_model=schemas.AuthResponse)
async def verify_otp(body: schemas.VerifyOTPBody, db: Session = Depends(get_db)):
    # Check OTP record by email only first
    otp_record = db.query(models.OTP).filter(
        models.OTP.email == body.email
    ).first()
    
    if not otp_record or otp_record.expires_at < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired OTP",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check attempts
    if otp_record.attempts >= 7:
        db.delete(otp_record)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Too many failed attempts. Please request a new OTP.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if OTP code matches
    if otp_record.otp_code != body.otp:
        otp_record.attempts += 1
        db.commit()
        remaining = 7 - otp_record.attempts
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid OTP. {remaining} attempts remaining.",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    user = db.query(models.User).filter(models.User.email == body.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Delete OTP after successful verification
    db.delete(otp_record)
    db.commit()

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {
        "token": access_token,
        "user": schemas.UserOut.from_db(user)
    }

@app.post("/auth/register-request-otp")
async def register_request_otp(body: schemas.RegisterBody, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == body.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Generate OTP
    import random
    otp_code = f"{random.randint(100000, 999999)}"
    
    # Invalidate previous OTPs for this email
    db.query(models.OTP).filter(models.OTP.email == body.email).delete()
    
    # Save new OTP
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    db_otp = models.OTP(
        id=str(uuid.uuid4()),
        email=body.email,
        otp_code=otp_code,
        attempts=0,
        expires_at=expires_at
    )
    db.add(db_otp)
    db.commit()
    
    # Simulate sending email
    print(f"\n{'='*50}\n[REGISTRATION OTP SIMULATION] To: {body.email} | Subject: Verify Your Email\nYour Registration OTP is: {otp_code}\n{'='*50}\n")
    
    return {"message": "OTP sent to email. Please verify to complete registration."}

@app.post("/auth/register-verify-otp", response_model=schemas.AuthResponse)
async def register_verify_otp(body: schemas.RegisterVerifyOtpBody, db: Session = Depends(get_db)):
    # Check OTP record by email
    otp_record = db.query(models.OTP).filter(
        models.OTP.email == body.otpData.email
    ).first()
    
    if not otp_record or otp_record.expires_at < datetime.utcnow():
        raise HTTPException(status_code=401, detail="Invalid or expired OTP")
    
    # Check attempts
    if otp_record.attempts >= 7:
        db.delete(otp_record)
        db.commit()
        raise HTTPException(status_code=401, detail="Too many failed attempts. Please request a new OTP.")
    
    # Check if OTP code matches
    if otp_record.otp_code != body.otpData.otp:
        otp_record.attempts += 1
        db.commit()
        remaining = 7 - otp_record.attempts
        raise HTTPException(status_code=401, detail=f"Invalid OTP. {remaining} attempts remaining.")
        
    # Check if user already registered in the meantime
    db_user = db.query(models.User).filter(models.User.email == body.otpData.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="User already exists")

    # Create user
    hashed_password = get_password_hash(body.regData.password)
    db_user = models.User(
        id=str(uuid.uuid4()),
        email=body.regData.email,
        name=body.regData.name,
        hashed_password=hashed_password,
        role=body.regData.role,
        vehicle_type=body.regData.vehicleType
    )
    db.add(db_user)
    
    # Delete OTP
    db.delete(otp_record)
    db.commit()
    db.refresh(db_user)
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user.email}, expires_delta=access_token_expires
    )
    return {
        "token": access_token,
        "user": schemas.UserOut.from_db(db_user)
    }

@app.post("/auth/register", response_model=schemas.AuthResponse)
def register_user(body: schemas.RegisterBody, db: Session = Depends(get_db)):
    # Legacy direct registration (for testing or if OTP is disabled)
    db_user = db.query(models.User).filter(models.User.email == body.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(body.password)
    db_user = models.User(
        id=str(uuid.uuid4()),
        email=body.email,
        name=body.name,
        hashed_password=hashed_password,
        role=body.role,
        vehicle_type=body.vehicleType
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user.email}, expires_delta=access_token_expires
    )
    return {
        "token": access_token,
        "user": schemas.UserOut.from_db(db_user)
    }

@app.get("/users/me", response_model=schemas.UserOut)
async def read_users_me(current_user: models.User = Depends(get_current_user)):
    return schemas.UserOut.from_db(current_user)

@app.get("/stations", response_model=List[schemas.StationOut])
def read_stations(
    skip: int = 0, 
    limit: int = 100, 
    city: Optional[str] = None, 
    chargerType: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Station)
    if city:
        query = query.filter(models.Station.city.ilike(f"%{city}%"))
    
    # Sort stations by rating descending
    query = query.order_by(models.Station.rating.desc())
    
    stations = query.offset(skip).limit(limit).all()
    
    # Client-side filtering for chargerType because it's a JSON column
    if chargerType:
        stations = [s for s in stations if chargerType in (s.charger_types or [])]
    
    # Simulate real-time availability changes for demo purposes
    import random
    for s in stations:
        if random.random() < 0.2: # 20% chance to see a change
            change = random.choice([-1, 1])
            s.available_slots = max(0, min(s.total_slots, s.available_slots + change))
            
    return [schemas.StationOut.from_db(s) for s in stations]

@app.get("/stations/rankings", response_model=List[schemas.StationOut])
def get_station_rankings(db: Session = Depends(get_db)):
    # Top 10 stations by rating
    stations = db.query(models.Station).order_by(models.Station.rating.desc()).limit(10).all()
    return [schemas.StationOut.from_db(s) for s in stations]

@app.post("/route/plan", response_model=List[schemas.StationOut])
def plan_route(start_lat: float, start_lng: float, end_lat: float, end_lng: float, db: Session = Depends(get_db)):
    # Simple route planner: finds stations between start and end points
    # For simulation, we'll find stations in the bounding box + some buffer
    buffer = 0.5 # approx 50km
    min_lat = min(start_lat, end_lat) - buffer
    max_lat = max(start_lat, end_lat) + buffer
    min_lng = min(start_lng, end_lng) - buffer
    max_lng = max(start_lng, end_lng) + buffer
    
    stations = db.query(models.Station).filter(
        models.Station.lat >= min_lat,
        models.Station.lat <= max_lat,
        models.Station.lng >= min_lng,
        models.Station.lng <= max_lng
    ).all()
    
    return [schemas.StationOut.from_db(s) for s in stations]

@app.post("/stations/{station_id}/reviews", response_model=schemas.ReviewOut)
def create_review(station_id: str, body: schemas.CreateReviewBody, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    station = db.query(models.Station).filter(models.Station.id == station_id).first()
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
        
    db_review = models.Review(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        station_id=station.id,
        rating=body.rating,
        comment=body.comment
    )
    db.add(db_review)
    
    # Update station average rating
    all_reviews = db.query(models.Review).filter(models.Review.station_id == station.id).all()
    total_rating = sum(r.rating for r in all_reviews) + body.rating
    new_avg = total_rating / (len(all_reviews) + 1)
    station.rating = round(new_avg, 1)
    
    db.commit()
    db.refresh(db_review)
    return schemas.ReviewOut.from_db(db_review)

@app.get("/stations/{station_id}", response_model=schemas.StationDetailOut)
def read_station(station_id: str, db: Session = Depends(get_db)):
    db_station = db.query(models.Station).filter(models.Station.id == station_id).first()
    if db_station is None:
        raise HTTPException(status_code=404, detail="Station not found")
    return schemas.StationDetailOut.from_db(db_station)

@app.get("/stations/{station_id}/slots", response_model=List[schemas.SlotOut])
def read_station_slots(station_id: str, date: Optional[str] = None, db: Session = Depends(get_db)):
    db_station = db.query(models.Station).filter(models.Station.id == station_id).first()
    if db_station is None:
        raise HTTPException(status_code=404, detail="Station not found")
    
    slots = db.query(models.Slot).filter(models.Slot.station_id == station_id).all()
    
    # Check if slots are booked for the given date
    if date:
        bookings = db.query(models.Booking).filter(
            models.Booking.station_id == station_id,
            models.Booking.scheduled_time.like(f"{date}%"),
            models.Booking.status == "confirmed"
        ).all()
        
        # Keep track of booked (slot_id, start_time) tuples
        booked_slots_set = set()
        for b in bookings:
            time_str = b.scheduled_time.split('T')[1][:5] if 'T' in b.scheduled_time else b.scheduled_time
            booked_slots_set.add((str(b.slot_id), time_str))
        
        # We need to generate time slots if the database slots don't have start_time/end_time
        # For simplicity, if a slot in DB has no time, we'll assign it one based on its slot_number
        time_slots = [
            {"start": "06:00", "end": "09:00"},
            {"start": "09:00", "end": "12:00"},
            {"start": "12:00", "end": "15:00"},
            {"start": "15:00", "end": "18:00"},
            {"start": "18:00", "end": "21:00"},
            {"start": "21:00", "end": "00:00"},
        ]
        
        for idx, slot in enumerate(slots):
            if not slot.start_time:
                ts = time_slots[idx % len(time_slots)]
                slot.start_time = ts["start"]
                slot.end_time = ts["end"]
            
            # If this specific slot ID is booked at this start time, mark it as booked
            if (str(slot.id), slot.start_time) in booked_slots_set:
                slot.status = "booked"
            else:
                slot.status = "available"
                
    return [schemas.SlotOut.from_db(s) for s in slots]

@app.post("/bookings", response_model=schemas.BookingOut)
def create_booking(body: schemas.CreateBookingBody, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    station = db.query(models.Station).filter(models.Station.id == body.stationId).first()
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
    
    # Check if this specific slot is already booked at the requested time
    existing_booking = db.query(models.Booking).filter(
        models.Booking.station_id == body.stationId,
        models.Booking.slot_id == body.slotId,
        models.Booking.scheduled_time == body.scheduledTime,
        models.Booking.status == "confirmed"
    ).first()
    
    if existing_booking:
        raise HTTPException(status_code=400, detail="This slot is already booked for the selected time. Please choose another slot.")
    
    if station.available_slots <= 0:
        raise HTTPException(status_code=400, detail="No slots available at this station")
    
    # Calculate price
    base_price = (body.duration / 60) * station.price_per_unit * 10  # Assuming 10 units per hour
    platform_fee = 5.0
    gst = base_price * 0.18
    total_cost = base_price + platform_fee + gst
    
    db_booking = models.Booking(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        station_id=station.id,
        station_name=station.name,
        slot_id=body.slotId,
        scheduled_time=body.scheduledTime,
        duration=body.duration,
        status="confirmed",
        charger_type=station.charger_types[0] if station.charger_types else "AC",
        total_cost=total_cost
    )
    
    # Update slots
    station.available_slots -= 1
    
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return schemas.BookingOut.from_db(db_booking)

@app.get("/bookings", response_model=List[schemas.BookingOut])
def read_my_bookings(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    bookings = db.query(models.Booking).filter(models.Booking.user_id == current_user.id).all()
    return [schemas.BookingOut.from_db(b) for b in bookings]

@app.get("/stations/seed/all")
def seed_stations(db: Session = Depends(get_db)):
    # Clear existing stations to avoid duplicates during development
    db.query(models.Station).delete()
    db.query(models.Slot).delete()
    db.commit()

    from seed_data import SEED_STATIONS
    seed_data = SEED_STATIONS

    for data in seed_data:
        station = models.Station(
            id=str(uuid.uuid4()),
            name=data.get("name"),
            address=data.get("address"),
            city=data.get("city"),
            lat=data.get("lat"),
            lng=data.get("lng"),
            charger_types=data.get("chargerTypes", ["AC"]),
            total_slots=data.get("totalSlots", 4),
            available_slots=data.get("totalSlots", 4),
            price_per_unit=data.get("pricePerUnit", 8.0),
            operating_hours=data.get("operatingHours", "24/7"),
            rating=data.get("rating", 4.0),
            status="active"
        )
        db.add(station)
        db.commit()
        db.refresh(station)
        
        # Add dummy slots
        for i in range(station.total_slots):
            slot = models.Slot(
                id=str(uuid.uuid4()),
                station_id=station.id,
                slot_number=i+1,
                status="available" if i < station.available_slots else "occupied",
                charger_type=station.charger_types[0] if station.charger_types else "AC"
            )
            db.add(slot)
    
    db.commit()
    return {"message": f"Successfully seeded {len(seed_data)} stations"}

@app.get("/")
def read_root():
    return {"message": "Welcome to Bharat Charge Finder API", "status": "online"}
