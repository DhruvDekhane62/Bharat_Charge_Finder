from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime


# --- Auth Schemas ---

class RegisterBody(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "customer"
    vehicleType: Optional[str] = "EV"

class LoginBody(BaseModel):
    email: EmailStr
    password: str

class VerifyOTPBody(BaseModel):
    email: EmailStr
    otp: str

class RegisterVerifyOtpBody(BaseModel):
    otpData: VerifyOTPBody
    regData: RegisterBody

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    vehicleType: str
    role: str

    class Config:
        from_attributes = True

    @classmethod
    def from_db(cls, user):
        return cls(
            id=str(user.id),
            name=user.name,
            email=user.email,
            vehicleType=user.vehicle_type or "EV",
            role=user.role or "customer"
        )

class AuthResponse(BaseModel):
    token: str
    user: UserOut


# --- Station Schemas ---

class StationOut(BaseModel):
    id: str
    name: str
    address: str
    city: str
    lat: float
    lng: float
    chargerTypes: List[str]
    totalSlots: int
    availableSlots: int
    pricePerUnit: float
    rating: float
    operatingHours: str
    status: str

    class Config:
        from_attributes = True

    @classmethod
    def from_db(cls, station):
        return cls(
            id=str(station.id),
            name=station.name,
            address=station.address,
            city=station.city,
            lat=station.lat,
            lng=station.lng,
            chargerTypes=station.charger_types or [],
            totalSlots=station.total_slots,
            availableSlots=station.available_slots,
            pricePerUnit=station.price_per_unit,
            rating=station.rating or 0.0,
            operatingHours=station.operating_hours or "",
            status=station.status or "active"
        )


class SlotOut(BaseModel):
    id: str
    stationId: str
    slotNumber: int
    status: str
    chargerType: str
    startTime: str
    endTime: str

    class Config:
        from_attributes = True

    @classmethod
    def from_db(cls, slot):
        return cls(
            id=str(slot.id),
            stationId=str(slot.station_id),
            slotNumber=slot.slot_number,
            status=slot.status or "available",
            chargerType=slot.charger_type or "",
            startTime=slot.start_time or "",
            endTime=slot.end_time or ""
        )


class CreateReviewBody(BaseModel):
    rating: float
    comment: str

class ReviewOut(BaseModel):
    id: str
    userId: str
    userName: str
    rating: float
    comment: str
    createdAt: str

    class Config:
        from_attributes = True

    @classmethod
    def from_db(cls, review):
        return cls(
            id=str(review.id),
            userId=str(review.user_id),
            userName=review.user.name if review.user else "Unknown",
            rating=review.rating,
            comment=review.comment or "",
            createdAt=review.created_at.isoformat() if review.created_at else ""
        )


class StationDetailOut(StationOut):
    slots: Optional[List[SlotOut]] = []
    reviews: Optional[List[ReviewOut]] = []

    @classmethod
    def from_db(cls, station):
        base = StationOut.from_db(station).dict()
        slots_out = [SlotOut.from_db(s) for s in station.slots] if station.slots else []
        reviews_out = [ReviewOut.from_db(r) for r in station.reviews] if station.reviews else []
        return cls(**base, slots=slots_out, reviews=reviews_out)


# --- Booking Schemas ---

class CreateBookingBody(BaseModel):
    stationId: str
    slotId: str
    scheduledTime: str
    duration: int  # minutes

class BookingOut(BaseModel):
    id: str
    userId: str
    stationId: str
    stationName: str
    slotId: str
    scheduledTime: str
    duration: int
    status: str
    chargerType: str
    totalCost: float
    createdAt: str

    class Config:
        from_attributes = True

    @classmethod
    def from_db(cls, booking):
        return cls(
            id=str(booking.id),
            userId=str(booking.user_id),
            stationId=str(booking.station_id),
            stationName=booking.station_name or "",
            slotId=str(booking.slot_id) if booking.slot_id else "",
            scheduledTime=booking.scheduled_time or "",
            duration=booking.duration or 0,
            status=booking.status or "pending",
            chargerType=booking.charger_type or "",
            totalCost=booking.total_cost or 0.0,
            createdAt=booking.created_at.isoformat() if booking.created_at else ""
        )


# --- Admin Schemas ---

class CreateStationBody(BaseModel):
    name: str
    address: str
    city: str
    lat: float
    lng: float
    chargerTypes: List[str]
    totalSlots: int
    pricePerUnit: float
    operatingHours: str

class AnalyticsBookingsByDay(BaseModel):
    date: str
    count: int

class AnalyticsPopularStation(BaseModel):
    stationName: str
    bookingCount: int

class AnalyticsChargerBreakdown(BaseModel):
    type: str
    count: int

class Analytics(BaseModel):
    totalBookings: int
    activeStations: int
    totalRevenue: float
    avgRating: float
    bookingsByDay: List[AnalyticsBookingsByDay]
    popularStations: List[AnalyticsPopularStation]
    chargerTypeBreakdown: List[AnalyticsChargerBreakdown]

class StationsSummary(BaseModel):
    totalStations: int
    totalSlots: int
    availableNow: int
    citiesCovered: int
    totalEVsServed: int

class HealthStatus(BaseModel):
    status: str
