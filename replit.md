# ChargePoint India

India's unified EV Charging Station Locator & Slot Booking platform — built for Bharat.

## Architecture

### Monorepo (pnpm workspaces)
- `artifacts/chargepoint-india` — React + Vite frontend (served at `/`)
- `artifacts/api-server` — Express API server (served at `/api`)
- `lib/db` — Drizzle ORM + PostgreSQL schema & migrations
- `lib/api-spec` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react` — Generated TanStack Query hooks (from OpenAPI)
- `lib/api-zod` — Generated Zod schemas (from OpenAPI)
- `scripts` — Utility scripts (seed, etc.)

### Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS v4, shadcn/ui, wouter (routing), TanStack Query
- **Charts:** Recharts (Admin analytics dashboard)
- **Backend:** Express, Drizzle ORM, node-postgres
- **Database:** PostgreSQL (Replit native)
- **Auth:** Simple SHA-256 token auth (SESSION_SECRET env var)
- **Codegen:** Orval (OpenAPI → hooks + Zod schemas)

## Pages
| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Hero, live stats, features, how-it-works, multilingual showcase |
| `/map` | MapLocator | Interactive map with OSM iframe + station list panel |
| `/stations` | Stations | Browse all stations with search & filter |
| `/stations/:id` | StationDetail | Station info, slot selection, booking form |
| `/dashboard` | Dashboard | User booking history, cancel bookings, stats |
| `/admin` | Admin | KPI cards, analytics charts, add station form |
| `/login` | Login | Email + password login |
| `/register` | Register | Create account with vehicle type |

## Database Schema
- `users` — id, name, email, password_hash, vehicle_type
- `stations` — id, name, address, city, lat, lng, charger_types (jsonb), total_slots, price_per_unit, operating_hours, rating, status
- `slots` — id, station_id, slot_number, status, charger_type, start_time, end_time
- `bookings` — id, user_id, station_id, station_name, slot_id, scheduled_time, duration, status, charger_type, total_cost

## Features
- Multilingual support (English / Hindi toggle) via LanguageContext
- Real-time slot availability per station
- Instant slot booking with cost estimation
- Booking cancellation from dashboard
- Admin analytics: bookings over time, charger type breakdown, popular stations
- Add new stations from admin panel
- Electric green + navy theme (light & dark CSS variables)

## API Endpoints
- `GET /api/healthz` — health check
- `GET /api/stations` — list stations (filter: city, chargerType)
- `GET /api/stations/summary` — platform stats
- `GET /api/stations/nearby` — nearby stations (lat, lng, radius)
- `GET /api/stations/:id` — station detail + slots + reviews
- `GET /api/stations/:id/slots` — slots for a station
- `POST /api/stations` — create station (admin)
- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login user
- `GET /api/bookings` — list user bookings (demo: user ID 1)
- `POST /api/bookings` — create booking
- `PATCH /api/bookings/:id/cancel` — cancel booking
- `GET /api/admin/analytics` — admin analytics

## Seed Data
12 stations across Mumbai, Delhi, Bangalore, Hyderabad, Pune, Chennai, Ahmedabad, Noida.
Demo user: `demo@chargepoint.in` / `demo123`

Run seed: `pnpm --filter @workspace/scripts run seed`

## Workflows
- `artifacts/chargepoint-india: web` — Vite dev server on $PORT
- `artifacts/api-server: API Server` — Express API on port 8080

## Codegen
```
pnpm --filter @workspace/api-spec run codegen
```

## DB Schema Push
```
pnpm --filter @workspace/db run push
```
