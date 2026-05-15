# Bharat Charge Finder - Project & Technical Details

This document outlines the entire technology stack, backend API details, and integration specifics for the Bharat Charge Finder application.

## 🛠️ Technology Stack

### **Frontend**
*   **Framework:** React 18 (TypeScript)
*   **Build Tool:** Vite
*   **Routing:** `wouter` (Lightweight React router)
*   **Styling:** Tailwind CSS with custom theme variables
*   **Component Library:** Radix UI (Unstyled primitives) + Shadcn UI patterns
*   **Icons:** `lucide-react`
*   **State Management & Data Fetching:** `@tanstack/react-query` (with auto-polling for real-time features)
*   **Map Integration:** `Leaflet.js` & `Leaflet.markercluster`
*   **Animations:** `framer-motion`

### **Backend**
*   **Framework:** FastAPI (Python)
*   **Database:** SQLite (managed via `app.db`)
*   **ORM:** SQLAlchemy
*   **Authentication:** JWT (JSON Web Tokens) with `passlib` (bcrypt)
*   **Schema Validation:** Pydantic (via `schemas.py`)

---

## 🔌 Backend APIs & Architecture

The backend is structured using FastAPI and follows a RESTful architecture. It uses Dependency Injection for database sessions and current user extraction.

### **Authentication (`/auth`)**
*   **`POST /auth/register`**: Hashes the password using bcrypt, stores the user in the database, and returns a JWT token.
*   **`POST /auth/login`**: Verifies the email and password, returning an access token valid for a set timeframe.
*   **`GET /users/me`**: Protected route that decodes the JWT and returns the current user profile.

### **Stations (`/stations`)**
*   **`GET /stations`**: Fetches all stations. Supports query parameters for `skip`, `limit`, `city`, and `chargerType`.
    *   *Real-time Simulator logic:* Includes a built-in randomizer that slightly fluctuates `available_slots` to simulate real-time EV charging usage on the frontend map.
*   **`GET /stations/{station_id}`**: Retrieves detailed metadata for a specific station.
*   **`GET /stations/{station_id}/slots`**: Queries the database to dynamically generate time slots. It cross-references the `bookings` table to mark slots as `"available"` or `"booked"` for a given date, strictly preventing overlapping.

### **Bookings (`/bookings`)**
*   **`POST /bookings`**: Creates a new booking. 
    *   **Conflict Prevention Logic:** Queries the database for any existing `confirmed` booking matching the same `station_id`, `slot_id`, and `scheduled_time`. If a match is found, it raises an HTTP 400 error ("This slot is already booked"), entirely eliminating double-booking vulnerabilities. It also calculates GST and platform fees.
*   **`GET /bookings`**: Returns a list of all bookings tied to the currently authenticated user (`user_id == current_user.id`).

---

## 🗺️ Map Integration & Real-Time Tracking

The interactive map is the core of the platform and is custom-built for high performance.

### **1. Library Choices**
*   Instead of a heavy wrapper like `react-leaflet`, the app instantiates native **Leaflet.js** inside a `useEffect` hook. This provides granular control over the DOM and prevents memory leaks.
*   **Tiles:** Uses CARTO's Dark Matter tiles (`basemaps.cartocdn.com/dark_all`) to give the map a modern, premium aesthetic.

### **2. Real-Time Location & Marker Rendering**
*   **Clustering:** Uses `leaflet.markercluster` to group nearby stations together when zoomed out. This prevents the browser from lagging if thousands of stations are loaded.
*   **Real-time Updates:** The frontend uses React Query's `refetchInterval: 5000` to automatically poll the `/stations` API every 5 seconds. 
*   **Visual Status:** Custom HTML markers are injected into Leaflet using `L.divIcon`. The CSS applies an `animate-pulse` class if the station is active and has available slots, giving the map a "live" feel.

### **3. Geolocation (Locate Me)**
*   The map uses the native browser `navigator.geolocation.getCurrentPosition` API. When clicked, it captures the user's exact coordinates, smoothly animates the map center (`leafletMap.current.setView`), and zooms in.

### **4. Navigation & Google Maps Handoff**
*   **Routing Logic:** Rather than building a turn-by-turn navigation engine from scratch, the platform leverages the **Google Maps Directions API** via deep links.
*   When a user selects a station and clicks the Navigation (compass) button, the frontend constructs a Universal Link:
    ```javascript
    const url = `https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`;
    window.open(url, '_blank');
    ```
*   This instantly opens the native Google Maps app (on mobile) or a new tab (on desktop) pre-configured with the driver's current location as the starting point and the EV station as the exact destination.
