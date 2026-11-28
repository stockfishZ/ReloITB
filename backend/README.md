# ReloITB Backend API

Node.js 24 + TypeScript + Express 5 + SQLite (`node:sqlite`) + Zod + SSE backend for **ReloITB** (Final Project WI2011 Agama Islam ITB).

## Quick Start

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Default server URL: `http://localhost:4000`
- Health check: `GET http://localhost:4000/api/v1/health`
- Real-time SSE stream: `GET http://localhost:4000/api/v1/events`
- Default Presenter PIN (dev): `2011` (override via `PRESENTER_PIN` in `.env`)

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server with auto-reload (`tsx watch`) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production server (`node dist/index.js`) |
| `npm test` | Run Vitest + Supertest integration suite |
| `npm run seed` | Reset and re-seed the SQLite database |

## Environment Variables (`.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | HTTP listen port |
| `HOST` | `0.0.0.0` | Listen host |
| `DB_PATH` | `./data/reloitb.sqlite` | SQLite file path (or `:memory:`) |
| `PRESENTER_PIN` | `2011` | PIN protecting admin/reset/export endpoints |
| `GOOGLE_FORM_URL` | `https://forms.gle/CONTOH-SURVEI-RELOITB` | Pre/Post evaluation Google Form URL |
| `PUBLIC_APP_URL` | `http://localhost:5173` | Base app URL embedded in QR codes & WhatsApp shares |
| `CORS_ORIGINS` | `*` | Allowed CORS origins (comma-separated or `*`) |
| `SERVE_STATIC_DIR` | *(unset)* | Optional directory of frontend assets to serve |

## Session & Auth Model

- **Frictionless Device Session (`X-Device-Id` / `reloitb_device` cookie):** Automatically assigned if absent so field testers can claim food, log cooked recipes, and vote in Quick Polls without registration.
- **Presenter PIN (`X-Presenter-Pin` or `Authorization: Bearer <pin>`):** Timing-safe check protecting `POST /api/v1/admin/demo-reset`, `PATCH /api/v1/admin/config`, `PATCH/DELETE /api/v1/admin/surplus/:id`, and `GET /api/v1/admin/export`.

## API Endpoints (`/api/v1`)

| Method & Path | Access | Purpose |
| --- | --- | --- |
| `GET /health` | Public | Server & SQLite health + connected SSE count |
| `GET /config` | Public | App config, survey prompt, categories, 3 food-safety checklist items |
| `GET /qr` | Public | Generate QR code (`format=json\|svg\|dataurl`) |
| `GET /impact` | Public | Cumulative Impact Banner metrics (`Porsi`, `Food Waste`, `Estimasi Hemat`) |
| `GET /analytics/summary` | Public | WI2011 participation & impact summary |
| `GET /surplus` | Public | List surplus listings (`q`, `category`, `availableOnly`, `priceType`) |
| `GET /surplus/:id` | Public | Surplus detail + pickup checklist + WhatsApp share link |
| `POST /surplus` | Public | Create surplus listing (with optional photo, Google Maps pinpoint, and Event Kampus flag) |
| `POST /surplus/:id/claims` | Public | Atomically claim 1–2 portions, generate `RLO-XXXX`, update impact |
| `GET /claims` | Device / PIN | List active claims for current device (`?code=` or `?all=true` with PIN) |
| `GET /claims/:code` | Public | Lookup claim receipt by `RLO-XXXX` |
| `PATCH /claims/:code/status` | Owner / PIN | Mark `picked_up` or `cancelled` (restores `portionsLeft` on cancel) |
| `GET /ingredients` | Public | List 16 ingredients grouped into `Karbohidrat`, `Protein`, `Sayur & Buah` |
| `GET /recipes` | Public | Smart leftover recipe matcher (`ingredients`, `method`, `q`) |
| `GET /recipes/cook-logs` | Device | Recent cooked recipe logs for current device |
| `GET /recipes/:id` | Public | Recipe detail with `Isi Piringku` nutrition & WhatsApp share link |
| `POST /recipes/:id/cook` | Public | Log `"Saya Masak Ini!"` (15s anti-double-click cooldown) |
| `GET /storage-tips` | Public | Searchable storage guide with spoilage warning signs |
| `GET /islamic-values` | Public | 6 Islamic anti-*israf* & *ketahanan pangan* cards |
| `GET /polls` | Public | Quick Poll questions with live counts & percentages |
| `POST /polls/:pollId/vote` | Public | Cast or change Quick Poll vote (1 vote per device per poll) |
| `GET /events` | Public | Real-time SSE stream (`connected`, `surplus.*`, `claim.*`, `recipe.cooked`, `poll.voted`, `impact.updated`, `config.updated`, `demo.reset`) |
| `POST /admin/verify-pin` | PIN | Verify Presenter PIN |
| `POST /admin/demo-reset` | PIN | Reset DB deterministically to clean seed state |
| `PATCH /admin/config` | PIN | Update `googleFormUrl` / `publicAppUrl` |
| `PATCH /admin/surplus/:id` | PIN | Moderate or adjust portions of a surplus listing |
| `DELETE /admin/surplus/:id` | PIN | Remove a surplus listing |
| `GET /admin/export` | PIN | Export WI2011 data (`format=json\|csv`) |

## Rp 0 Deployment Notes

Deployable on any Node.js >= 22.5 host (e.g., Render free web service, Railway, Koyeb, Fly.io, or campus VPS). Run `npm run build && npm start` and mount a persistent disk for `DB_PATH` (or set `SERVE_STATIC_DIR=../dist` when the frontend is built).
