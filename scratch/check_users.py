import sys
import os

# Add the backend path to sys.path to import modules
backend_path = r"d:\bharat charge finder\Bharat-Charge-Finder(New)\artifacts\python-backend"
if backend_path not in sys.path:
    sys.path.append(backend_path)

from database import SessionLocal
from models import User

def check_users():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        print(f"Total users found: {len(users)}")
        for user in users:
            print(f"ID: {user.id}, Name: {user.name}, Email: {user.email}, Role: {user.role}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_users()
