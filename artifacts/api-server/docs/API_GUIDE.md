# API Server Documentation

## Overview
The RePlate API server is built with Express.js and TypeScript, providing RESTful endpoints for food donation management, NGO requests, and delivery coordination.

---

## Project Structure

```
src/
├── config/              # Configuration management
├── middleware/          # Express middleware
├── routes/              # API route handlers
├── services/            # Business logic layer
├── types/               # TypeScript type definitions
├── utils/               # Utility functions and helpers
├── lib/
│   ├── logger.ts        # Logging utility
│   └── matching.ts      # Matching algorithm
├── app.ts               # Express app configuration
└── index.ts             # Server entry point
```

---

## Configuration

### Environment Variables
```bash
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/replate
MONGODB_DB_NAME=replate
DEBUG=true
TOKEN_EXPIRY=24h
```

### config/index.ts
Centralized configuration loading from environment variables.

---

## Middleware

Located in `src/middleware/`:

- **auth.ts** - JWT authentication and verification
- **validation.ts** - Request payload validation with Zod
- **errorHandler.ts** - Global error handling
- **logging.ts** - Request/response logging

---

## Routes

Located in `src/routes/`:

### Authentication (`/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /logout` - User logout

### Food Listings (`/food-listings`)
- `GET /` - List all donations
- `POST /` - Create donation
- `GET /:id` - Get donation details
- `PUT /:id` - Update donation
- `DELETE /:id` - Delete donation

### Food Requests (`/requests`)
- `GET /` - List all requests
- `POST /` - Create request
- `GET /:id` - Get request details
- `PUT /:id` - Update request
- `DELETE /:id` - Delete request

### Matches (`/matches`)
- `GET /` - List all matches
- `POST /` - Create match
- `GET /:id` - Get match details

### Deliveries (`/deliveries`)
- `GET /` - List deliveries
- `PUT /:id/status` - Update delivery status

### Dashboard (`/dashboard`)
- `GET /` - Get dashboard statistics

---

## Services

Located in `src/services/`:

Services contain business logic extracted from routes.

**Example Service:**
```typescript
import { getCollections } from '@workspace/db';
import { logger } from '@workspace/logger';

export async function getUserById(id: number) {
  const { users } = await getCollections();
  const user = await users.findOne({ id });
  
  if (!user) {
    logger.warn('UserService', `User ${id} not found`);
    return null;
  }
  
  return user;
}
```

---

## Types

Located in `src/types/`:

**API Response Format:**
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string };
  timestamp: string;
}
```

**Error Response:**
```typescript
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format"
  },
  "timestamp": "2026-05-01T12:34:56.789Z"
}
```

---

## Error Handling

Centralized error handling with custom error classes:

```typescript
import { ValidationError, NotFoundError } from '@workspace/errors';

try {
  if (!email.includes('@')) {
    throw new ValidationError('Invalid email format');
  }
  
  const user = await getUserById(id);
  if (!user) {
    throw new NotFoundError('User', id);
  }
} catch (error) {
  // Error middleware handles response
}
```

---

## Logging

Use structured logging for debugging:

```typescript
import { logger } from '@workspace/logger';

logger.info('UserService', 'User created', { userId: 123, email: 'user@example.com' });
logger.error('UserService', 'Database error', { error: 'Connection timeout' });
```

---

## Database Queries

MongoDB queries via `@workspace/db`:

```typescript
import { getCollections, getNextSequence } from '@workspace/db';

const { users, foodListings } = await getCollections();

// Find operations
const user = await users.findOne({ email });
const listings = await users.find({ status: 'available' }).toArray();

// Insert operations
const id = await getNextSequence('users');
await users.insertOne({ id, email, name, ...data });

// Update operations
await foodListings.updateOne({ id }, { $set: { status: 'matched' } });

// Delete operations
await foodListings.deleteOne({ id });
```

---

## Running the Server

**Development:**
```bash
corepack pnpm run dev
```

**Production Build:**
```bash
corepack pnpm run build
corepack pnpm run start
```

**Type Checking:**
```bash
corepack pnpm typecheck
```

---

## API Testing

Use MongoDB Compass to inspect data:
1. Connect to `mongodb://127.0.0.1:27017`
2. Select `replate` database
3. Browse collections and documents

---

## Best Practices

1. ✅ Always validate input with Zod schemas
2. ✅ Use proper HTTP status codes
3. ✅ Return consistent JSON responses
4. ✅ Log important operations
5. ✅ Handle errors gracefully
6. ✅ Use transactions for multi-collection updates
7. ✅ Add JSDoc comments to functions
8. ✅ Keep routes thin, logic in services

---

## Debugging Tips

**Enable detailed logging:**
```bash
set DEBUG=true
corepack pnpm run dev
```

**Check MongoDB data:**
```bash
# Using MongoDB Compass
# Connect: mongodb://127.0.0.1:27017
# Database: replate
```

**Check types:**
```bash
corepack pnpm typecheck
```

---

**Last Updated:** May 1, 2026
