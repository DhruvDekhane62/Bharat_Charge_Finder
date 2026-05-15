from sqlalchemy import Column, Integer, String, Float, JSON, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from database import Base
import datetime
import uuid

def gen_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="customer")  # customer, admin
    vehicle_type = Column(String)  # 2W, 4W, EV
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    bookings = relationship("Booking", back_populates="user")
    reviews = relationship("Review", back_populates="user")

class Station(Base):
    __tablename__ = "stations"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, index=True)
    address = Column(String)
    city = Column(String, index=True)
    lat = Column(Float)
    lng = Column(Float)
    charger_types = Column(JSON)  # ["AC", "DC", "Fast"]
    total_slots = Column(Integer)
    available_slots = Column(Integer)
    price_per_unit = Column(Float)
    operating_hours = Column(String)
    rating = Column(Float, default=0.0)
    status = Column(String, default="active")  # active, inactive, maintenance
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    slots = relationship("Slot", back_populates="station", cascade="all, delete-orphan")
    bookings = relationship("Booking", back_populates="station")
    reviews = relationship("Review", back_populates="station")

class Slot(Base):
    __tablename__ = "slots"

    id = Column(String, primary_key=True, default=gen_uuid)
    station_id = Column(String, ForeignKey("stations.id"))
    slot_number = Column(Integer)
    status = Column(String, default="available")  # available, occupied, booked, faulty
    charger_type = Column(String)  # AC, DC, Fast
    start_time = Column(String, nullable=True)
    end_time = Column(String, nullable=True)

    station = relationship("Station", back_populates="slots")

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    station_id = Column(String, ForeignKey("stations.id"))
    station_name = Column(String)
    slot_id = Column(String)
    scheduled_time = Column(String)
    duration = Column(Integer)  # in minutes
    status = Column(String, default="confirmed")  # pending, confirmed, completed, cancelled
    charger_type = Column(String)
    total_cost = Column(Float)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="bookings")
    station = relationship("Station", back_populates="bookings")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    station_id = Column(String, ForeignKey("stations.id"))
    rating = Column(Float)
    comment = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="reviews")
    station = relationship("Station", back_populates="reviews")

class OTP(Base):
    __tablename__ = "otps"

    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, index=True)
    otp_code = Column(String)
    attempts = Column(Integer, default=0)
    expires_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
