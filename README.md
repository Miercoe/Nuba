# NUBA — Private Access. Worldwide.

An invitation-only luxury lifestyle and private-access platform. NUBA is **not** a travel
agency — it is a discreet members' network granting access to exceptional stays, private
aviation, yachts, nightlife, restaurants, events and bespoke experiences across **Marbella,
Ibiza, Monaco, Dubai, Malta, Saint-Tropez and Mykonos**.

The experience is designed to feel like *applying to a private members' club*, not booking a hotel.

## Stack

| Layer | Tech |
| --- | --- |
| Frontend | React + TypeScript + Vite, React Router, Framer-friendly CSS animations |
| Backend | FastAPI + SQLModel (SQLite), JWT auth (pbkdf2) |
| Design | Matte black `#0D0D0D`, warm stone `#ADA295`, soft ivory `#F3F0EA`; Jost + Manrope |

## Features

- **Cinematic home** — full-screen luxury video hero, services, destinations, editorial layout.
- **Services** — Villas, Private Aviation, Yachts, Nightlife, Restaurants, Transport, Events, Lifestyle.
- **Destinations** — a premium page per destination with imagery and curated experiences.
- **Request Access** — multi-step private application (identity → journey → request) with optional
  itinerary upload, ending in *"Your application is under review."*
- **Admin dashboard** — view/search requests, full status system, VIP tiers, assignment, internal
  notes, client chat, proposals, inventory approval and an email log.
- **Customer portal** — approved clients track status, chat with NUBA, receive/confirm proposals,
  upload documents.
- **Partner portal** — partners submit inventory (villas/yachts/events), receive leads, track commissions.
- **Email automation** — branded transactional emails (received, approved, rejected, waitlist,
  proposal ready, experience confirmed); delivered via SMTP if configured, otherwise logged.
- **Waitlist + VIP tiers** — capacity-driven waitlist ("Access is currently limited") and
  Standard / VIP / Ultra VIP handling.

### Request status system
`New → Reviewing → Approved → Rejected → Waiting List → Confirmed → Completed`

## Local development

### Backend
```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```
Seeds a default admin and a demo partner on first boot (see `backend/app/config.py`).

Default accounts (override via env in production):
- **Admin** — `admin@nuba.world` / `nuba-admin`
- **Partner** — `partner@nuba.world` / `nuba-partner`
- **Client** — created automatically when an application is approved (temporary password is shown to the concierge).

### Frontend
```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```
Set `VITE_API_URL` to point at the backend (defaults to `http://localhost:8000`).

## Configuration (backend env)
`SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DATABASE_URL`, `CORS_ORIGINS`,
`REQUEST_CAPACITY`, and optional `SMTP_*` for live email delivery.
