import os
import sys
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
import models
from seed_data import SEED_STATIONS, SEED_USERS
from auth_utils import get_password_hash

def seed_database():
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Check if demo users already exist
        for user_data in SEED_USERS:
            existing_user = db.query(models.User).filter(models.User.email == user_data["email"]).first()
            if not existing_user:
                print(f"Seeding user {user_data['email']}...")
                hashed_pw = get_password_hash(user_data["password"])
                user = models.User(
                    name=user_data["name"],
                    email=user_data["email"],
                    hashed_password=hashed_pw,
                    role=user_data["role"],
                    vehicle_type=user_data.get("vehicleType", "EV")
                )
                db.add(user)
        db.commit()

        # Check if stations already exist
        existing_stations_count = db.query(models.Station).count()
        if existing_stations_count == 0:
            print(f"Seeding {len(SEED_STATIONS)} stations...")
            for station_data in SEED_STATIONS:
                station = models.Station(
                    name=station_data["name"],
                    address=station_data["address"],
                    city=station_data["city"],
                    lat=station_data["lat"],
                    lng=station_data["lng"],
                    charger_types=station_data["chargerTypes"],
                    total_slots=station_data["totalSlots"],
                    available_slots=station_data["totalSlots"], # All available initially
                    price_per_unit=station_data["pricePerUnit"],
                    operating_hours=station_data["operatingHours"],
                    rating=station_data["rating"],
                    status="active"
                )
                db.add(station)
            db.commit()
            print("Stations seeded successfully.")
        else:
            print("Stations already exist in database. Skipping station seeding.")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
