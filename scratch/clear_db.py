from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import sys
import os

# Add backend directory to path to import models
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'artifacts', 'python-backend'))

from database import SQLALCHEMY_DATABASE_URL
from models import User, Booking, OTP, Review, Base
import models

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def clear_data():
    db = SessionLocal()
    try:
        # We also need to create tables if they don't exist yet, especially OTP and Feedback
        Base.metadata.create_all(bind=engine)
        
        db.query(Booking).delete()
        db.query(User).delete()
        try:
            db.query(OTP).delete()
        except:
            pass
        try:
            db.query(Review).delete()
        except:
            pass
            
        db.commit()
        print("Users and Bookings cleared successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error clearing data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    clear_data()
