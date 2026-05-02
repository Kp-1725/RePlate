# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Full-stack food redistribution platform "Zero Hunger".

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + Framer Motion
- **Maps**: react-leaflet + leaflet
- **Auth**: JWT (bcryptjs + jsonwebtoken) stored in localStorage

## App: Zero Hunger

A real-time food redistribution platform matching surplus food to NGOs.

### User Roles

- **Donor**: Restaurants/households listing surplus food
- **NGO**: Food banks creating requests
- **Volunteer**: Delivery agents
- **Admin**: Platform managers

### Demo Login Credentials (password: `password` for all)

- Donor: `donor@greenkitchen.com`
- NGO: `ngo@hopengo.org`
- Volunteer: `volunteer@example.com`
- Admin: `admin@zerohunger.org`

### Pages

- `/` — Login/Register
- `/dashboard` — Impact metrics, expiring soon alerts, recent activity
- `/map` — Interactive Leaflet map with food/request/delivery markers
- `/donate` — Donor food listing form
- `/requests` — NGO food request management
- `/deliveries` — Delivery tracking with status pipeline
- `/admin` — Admin panel, user list, smart matching engine

### Telegram Bot Ingestion

- `POST /api/integrations/telegram/listings`
- Requires header `x-bot-secret: <TELEGRAM_BOT_SECRET>`
- Set `TELEGRAM_BOT_SECRET` in `artifacts/api-server/.env`
- Body includes the normal food listing fields plus `donorEmail`
- The donor email must already exist in the app as a donor account
- The endpoint reuses the existing food-listing creation flow so bot-created listings appear everywhere else in the app

### Color Palette

- `#EFEAD4` → background (soft cream)
- `#DDE7B2` → light green sections
- `#B1C07B` → primary green (buttons, highlights)
- `#AA856B` → accent brown
- `#6C594B` → dark text / headers

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
