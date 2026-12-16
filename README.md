# Topexpert-CRM 0.1

Full-stack school CRM: React + Vite frontend and a Node.js/Express-style API with SQLite storage.

## Structure

- `frontend/` — React 19 + Vite + Tailwind CSS dashboard
- `backend/` — Node.js API, authentication, seed data and static assets

## Run locally

Backend (http://localhost:3000):

```bash
cd backend
npm install
node server.js
```

Frontend (http://localhost:5173):

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to `http://localhost:3000`.

Demo admin login: `admin` / `admin123` (phone: `+998 90 123-45-67`).

## Data

The backend creates a local SQLite database under `backend/data/` on first run and seeds demo data. The `data/` folder is not committed; replace it with real data when deploying.

## Build

```bash
cd frontend
npm run build
```

The backend also includes a Vercel entry point in `api/index.js`.