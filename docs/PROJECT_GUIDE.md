# RePlate - Professional Project Guide

## Project Overview

RePlate is a full-stack food donation platform connecting donors with NGOs using intelligent matching and delivery optimization.

**Tech Stack:**

- **Backend:** Express.js, Node.js, TypeScript, MongoDB
- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Database:** MongoDB
- **Package Manager:** pnpm (monorepo workspace)

---

## Directory Structure

```
RePlate/
├── docs/                      # Project documentation
├── lib/                       # Shared libraries
│   ├── config/               # Configuration management
│   ├── logger/               # Logging utilities
│   ├── errors/               # Error handling classes
│   ├── db/                   # MongoDB utilities
│   ├── api-client-react/     # React API client
│   ├── api-spec/             # OpenAPI specification
│   └── api-zod/              # Zod schemas
├── artifacts/
│   ├── api-server/           # Express backend
│   │   ├── src/
│   │   │   ├── config/       # Server configuration
│   │   │   ├── middleware/   # Express middleware
│   │   │   ├── routes/       # API route handlers
│   │   │   ├── services/     # Business logic
│   │   │   ├── types/        # TypeScript types
│   │   │   ├── utils/        # Utility functions
│   │   │   ├── app.ts        # Express app setup
│   │   │   └── index.ts      # Server entry point
│   │   └── docs/             # API documentation
│   ├── zero-hunger/          # React frontend
│   │   ├── src/
│   │   │   ├── components/   # React components
│   │   │   ├── pages/        # Page components
│   │   │   ├── services/     # Frontend services
│   │   │   ├── types/        # TypeScript types
│   │   │   ├── utils/        # Utility functions
│   │   │   ├── constants/    # Constants & enums
│   │   │   ├── contexts/     # React contexts
│   │   │   ├── hooks/        # Custom React hooks
│   │   │   └── App.tsx       # App root
│   │   └── docs/             # Frontend documentation
│   └── mockup-sandbox/       # UI component sandbox
└── start-replate.bat         # Windows launcher script

```

---

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB running on `localhost:27017`
- pnpm (via Corepack)

### Installation

```bash
# Install all dependencies
corepack pnpm install

# Run the launcher
.\start-replate.bat
```

The launcher will:

1. ✅ Validate prerequisites (Node, pnpm, MongoDB)
2. ✅ Build the API server
3. ✅ Start the API on `http://localhost:3001`
4. ✅ Start the frontend dev server on `http://localhost:5173`
5. ✅ Open the browser automatically

---

## Development Guide

### Environment Variables

**Create `.env` files in each artifact directory:**

**artifacts/api-server/.env:**

```
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/replate
MONGODB_DB_NAME=replate
TELEGRAM_BOT_SECRET=your-telegram-bot-secret
DEBUG=true
TOKEN_EXPIRY=24h
```

**artifacts/zero-hunger/.env:**

```
VITE_API_BASE_URL=http://localhost:3001
NODE_ENV=development
```

### Vercel Hosting Prep

This repo is now prepared for Vercel deployment with:

- `vercel.json` at the repo root
- frontend built from `artifacts/zero-hunger`
- backend served from `artifacts/api-server/api/index.ts`

Required production environment variables on Vercel:

- `MONGODB_URI` — your hosted MongoDB connection string
- `MONGODB_DB_NAME` — optional, defaults to `replate`
- `TELEGRAM_BOT_SECRET` — the secret header value used by the bot
- `VITE_API_BASE_URL` — the public URL of your Vercel deployment

For Vercel, set `VITE_API_BASE_URL=https://<your-vercel-domain>` so the frontend points to the hosted API.

The bot will then call:

- `POST https://<your-vercel-domain>/api/integrations/telegram/listings`
- header: `x-bot-secret: <TELEGRAM_BOT_SECRET>`
- body: `donorEmail` plus normal food listing fields

### Running Services Individually

**API Server:**

```bash
cd artifacts/api-server
corepack pnpm install
corepack pnpm run build
corepack pnpm run start
```

**Frontend:**

```bash
cd artifacts/zero-hunger
corepack pnpm install
corepack pnpm run dev
```

### TypeScript Checking

```bash
# Check all packages
corepack pnpm typecheck

# Check specific package
corepack pnpm --filter @workspace/api-server typecheck
```

---

## Architecture

### Backend Architecture

**Layers:**

1. **Routes** - HTTP endpoints and request handling
2. **Services** - Business logic (matching, notifications, etc.)
3. **Middleware** - Authentication, validation, error handling
4. **Database** - MongoDB collections and queries
5. **Utils** - Helper functions, logging, error classes

**Key Files:**

- `lib/config/` - Centralized configuration management
- `lib/logger/` - Structured logging
- `lib/errors/` - Custom error classes
- `artifacts/api-server/src/types/` - Shared TypeScript types

### Frontend Architecture

**Layers:**

1. **Pages** - Route-level components
2. **Components** - Reusable UI components
3. **Services** - API communication
4. **Contexts** - React state management
5. **Utils** - Helper functions and formatters
6. **Constants** - Application constants and enums

---

## Database Schema

**Collections:**

- `users` - User accounts with roles (donor, ngo_volunteer, admin)
- `food_listings` - Food donations with location and expiry
- `food_requests` - NGO food requests
- `deliveries` - Delivery tracking
- `matches` - Donor-to-NGO matches with scoring
- `counters` - Auto-increment ID sequences

---

## API Endpoints

### Authentication

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout

### Food Listings

- `GET /food-listings` - List all donations
- `POST /food-listings` - Create new donation
- `PUT /food-listings/:id` - Update donation
- `DELETE /food-listings/:id` - Delete donation

### Food Requests

- `GET /requests` - List all requests
- `POST /requests` - Create new request
- `PUT /requests/:id` - Update request
- `DELETE /requests/:id` - Delete request

### Matches & Deliveries

- `GET /matches` - List all matches
- `POST /matches` - Create match
- `GET /deliveries` - List deliveries
- `PUT /deliveries/:id` - Update delivery status

### Dashboard

- `GET /dashboard` - Get dashboard statistics

---

## Debugging & Troubleshooting

### Enable Debug Logging

```bash
set DEBUG=true
corepack pnpm run start
```

### Common Issues

**"pnpm is not recognized"**

```bash
corepack enable
```

**"MongoDB connection failed"**

- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- Verify port 27017 is accessible

**"Module not found errors"**

```bash
corepack pnpm install --force
corepack pnpm store prune
```

**"TypeScript compilation errors"**

```bash
corepack pnpm typecheck
```

---

## Logging

The project uses structured logging with levels: DEBUG, INFO, WARN, ERROR

**Usage:**

```typescript
import { logger } from "@workspace/logger";

logger.info("ModuleName", "User logged in", { userId: 123 });
logger.error("ModuleName", "Database error", { error: "Connection timeout" });
```

**Log Format:**

```
[2026-05-01T12:34:56.789Z] [INFO] [ModuleName] User logged in {"userId":123}
```

---

## Error Handling

Custom error classes for consistent error responses:

```typescript
import {
  ValidationError,
  AuthenticationError,
  NotFoundError,
  ConflictError,
  AppError,
} from "@workspace/errors";

throw new ValidationError("Invalid email format");
throw new NotFoundError("User", 123);
throw new AuthenticationError("Invalid credentials");
```

---

## Performance Tips

1. **Database Indexing** - Key fields are indexed (see `lib/db`)
2. **Pagination** - Use page/limit for large datasets (default: 10 items/page)
3. **Caching** - Implement Redis caching for frequently accessed data
4. **API Rate Limiting** - Add rate limiting middleware for public endpoints

---

## Security Checklist

- ✅ Input validation with Zod schemas
- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ MongoDB injection prevention
- ✅ CORS configuration
- ✅ Environment variables for sensitive data

---

## Contributing Guidelines

1. Follow TypeScript strict mode
2. Add JSDoc comments for functions
3. Keep components small and reusable
4. Write tests for services and utilities
5. Use consistent naming conventions
6. Run typecheck before committing

---

## Resources

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [TypeScript Docs](https://www.typescriptlang.org/)
- [Vite Docs](https://vitejs.dev/)

---

**Last Updated:** May 1, 2026
