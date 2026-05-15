# Bharat Charge Finder - Python Backend

The backend has been completely rewritten using **FastAPI** (a modern, fast Python framework) to replace the original Node.js/Express API. It fulfills the entire OpenAPI specification contract required by the frontend.

## Components Developed
1. **`models.py`** - SQLAlchemy ORM models matching the database schema (Users, Stations, Slots, Bookings, Reviews).
2. **`schemas.py`** - Pydantic models mapping directly to your OpenAPI specifications for strict request/response validation.
3. **`database.py`** - Handles database connections with a fallback to SQLite for local development and PostgreSQL for production.
4. **`auth_utils.py`** - Implements robust JWT-based authentication and secure password hashing using bcrypt.
5. **`main.py`** - The core FastAPI application that mounts all the endpoints (`/api/auth/*`, `/api/stations/*`, `/api/bookings/*`, `/api/admin/*`, etc.) and adds CORS middleware to connect securely with your frontend.
6. **`requirements.txt`** - Defines all Python dependencies.
7. **`render.yaml`** - Blueprint infrastructure configuration for 1-click deployment on Render.

## Running Locally

To run the backend locally on Windows:
1. Open PowerShell and navigate to the backend directory:
   ```powershell
   cd "d:\bharat charge finder\Bharat-Charge-Finder(New)\artifacts\python-backend"
   ```
2. Create and activate a virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Start the server:
   ```powershell
   uvicorn main:app --reload --port 5000
   ```
Your API will now be running on `http://localhost:5000`, perfectly aligning with the frontend's Vite proxy. 

> [!TIP]
> You can visit `http://localhost:5000/docs` to see the interactive Swagger UI and test your API endpoints directly!

## Deploying on Render

Since the `render.yaml` Blueprint is fully prepared, deploying to Render is highly automated.

1. Push your entire workspace to a GitHub repository.
2. Log in to [Render](https://dashboard.render.com).
3. Click **New +** > **Blueprint**.
4. Connect the GitHub repository containing this project.
5. Render will detect the `render.yaml` file in `artifacts/python-backend/render.yaml` (you may need to specify the root directory as `artifacts/python-backend` or adjust the paths if deploying the entire monorepo).
6. Render will automatically spin up a managed PostgreSQL database and a Web Service running your Python FastAPI app!
