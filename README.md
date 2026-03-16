# Matumi — Modern Analytics Frontend for Matomo

A lightweight, decoupled analytics dashboard built with **Vue 3**, **TypeScript**, and **Tailwind CSS v4**, powered by **Matomo**'s API through a **Node.js/Express** proxy.

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Vue 3 SPA  │────▶│ Express API  │────▶│    Matomo     │
│  (frontend/) │     │  (server/)   │     │   Backend    │
└──────────────┘     └──────────────┘     └──────────────┘
   Port 5173            Port 3001           Your Matomo URL
```

## Tech Stack

| Layer    | Technology                                           |
|----------|------------------------------------------------------|
| Frontend | Vue 3, TypeScript, Tailwind CSS v4, Pinia, ECharts   |
| Server   | Express 5, TypeScript, JWT, node-cache               |
| Build    | Vite 6, tsx (dev), tsup (build)                      |

## Quick Start

### Prerequisites

- Node.js 20+
- A running Matomo instance

### 1. Configure the proxy

```bash
cp server/.env server/.env.local
# Edit server/.env with your Matomo URL
```

Key settings in `server/.env`:
```
MATOMO_URL=http://localhost/matomo
PORT=3001
JWT_SECRET=change-this-in-production
FRONTEND_URL=http://localhost:5173
```

### 2. Start the API proxy

```bash
cd server
npm install
npm run dev
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (or the port Vite shows) and log in with your Matomo credentials.

### 4. Configure Matomo CORS (if needed)

Add to `matomo/config/config.ini.php`:
```ini
[General]
cors_domains[] = http://localhost:5173
cors_domains[] = http://localhost:3001
```

### Database migration (Mutami → Matumi)

If you are migrating from an existing `mutami_matomo` database:

1. Run the migration script (requires MySQL root):
   ```bash
   MYSQL_ROOT_PASSWORD='yourrootpass' ./scripts/migrate-mutami-to-matumi-db.sh
   ```
2. Create a new API bootstrap token and set it in `server/.env`:
   ```bash
   php scripts/create-matumi-bootstrap-token.php
   # Copy the printed MATOMO_BOOTSTRAP_TOKEN into server/.env
   ```

## Project Structure

```
project/
├── matomo/          # Existing Matomo installation (untouched)
├── server/          # Express API proxy
│   └── src/
│       ├── middleware/   # Auth, CORS, caching
│       ├── routes/      # REST API endpoints
│       ├── services/    # Matomo API client
│       └── types/       # TypeScript types
├── frontend/        # Vue 3 SPA
│   └── src/
│       ├── api/         # HTTP client layer
│       ├── components/  # Vue components
│       ├── composables/ # Reusable logic
│       ├── stores/      # Pinia state
│       ├── router/      # Vue Router
│       └── types/       # TypeScript types
└── README.md
```

## API Endpoints

| Method | Path                               | Description              |
|--------|-------------------------------------|--------------------------|
| POST   | `/api/auth/login`                  | Authenticate             |
| POST   | `/api/auth/logout`                 | Log out                  |
| GET    | `/api/auth/me`                     | Current user info        |
| GET    | `/api/sites`                       | List accessible sites    |
| GET    | `/api/analytics/:siteId/summary`   | Visit metrics summary    |
| GET    | `/api/analytics/:siteId/summary/series` | Time series data    |
| GET    | `/api/analytics/:siteId/pages`     | Top pages                |
| GET    | `/api/analytics/:siteId/referrers` | Traffic sources          |
| GET    | `/api/analytics/:siteId/countries` | Visitor locations        |
| GET    | `/api/analytics/:siteId/devices`   | Device breakdown         |
| GET    | `/api/analytics/:siteId/browsers`  | Browser stats            |
| GET    | `/api/analytics/:siteId/languages` | Language stats           |
| GET    | `/api/live/:siteId/counters`       | Realtime counters        |
| GET    | `/api/live/:siteId/visitors`       | Recent visitors          |

## License

MIT
