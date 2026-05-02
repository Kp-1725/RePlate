# Frontend (Zero Hunger) Documentation

## Overview
The Zero Hunger React app is a modern, responsive food donation platform built with Vite, TypeScript, and Tailwind CSS.

---

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (Header, Footer, Sidebar)
│   └── ui/             # UI components (Button, Card, Modal, etc.)
├── pages/              # Page-level route components
├── services/           # API client and business logic
├── types/              # TypeScript type definitions
├── utils/              # Utility functions and helpers
├── constants/          # Constants and enums
├── contexts/           # React Context providers
├── hooks/              # Custom React hooks
├── App.tsx             # Root component
└── main.tsx            # App entry point
```

---

## Key Features

- 📱 Responsive design for mobile and desktop
- 🔐 JWT-based authentication
- 🗺️ Location-based food matching
- 📊 Dashboard with statistics
- 🔄 Real-time delivery tracking
- 🎨 Modern UI with Tailwind CSS

---

## Components

### Layout Components (`src/components/layout/`)
- **Header** - Navigation and user menu
- **Sidebar** - Navigation menu for desktop
- **Footer** - Footer content

### UI Components (`src/components/ui/`)
Pre-built reusable components:
- Button
- Card
- Modal
- Input
- Alert
- Badge
- Tabs
- Accordion

**Usage:**
```tsx
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function MyComponent() {
  return (
    <Card>
      <Button onClick={() => console.log('clicked')}>
        Click me
      </Button>
    </Card>
  );
}
```

---

## Pages

Located in `src/pages/`:

- **landing.tsx** - Marketing landing page
- **login.tsx** - Login form
- **dashboard.tsx** - User dashboard
- **donate.tsx** - Food donation form
- **requests.tsx** - View food requests
- **deliveries.tsx** - Delivery tracking
- **map.tsx** - Interactive map view
- **admin.tsx** - Admin dashboard
- **not-found.tsx** - 404 page

---

## Authentication

**AuthContext** (`src/contexts/AuthContext.tsx`):
```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (name: string, email: string, password: string, role: string) => Promise<void>;
}
```

**Usage:**
```tsx
import { useAuth } from '@/contexts/AuthContext';

export function MyComponent() {
  const { user, isAuthenticated, login } = useAuth();
  
  if (!isAuthenticated) {
    return <LoginPage />;
  }
  
  return <Dashboard user={user} />;
}
```

---

## API Services

Located in `src/services/`:

**Custom API client with automatic base URL:**
```typescript
import { fetchJson } from '@workspace/api-client-react';

// Automatically uses VITE_API_BASE_URL from environment
const users = await fetchJson('/users');
const user = await fetchJson('/users/123');
```

**Using Zod for validation:**
```typescript
import { UserSchema } from '@workspace/api-zod';

const userData = UserSchema.parse(apiResponse);
```

---

## Types

Located in `src/types/`:

```typescript
export interface User {
  id: number;
  email: string;
  name: string;
  role: 'donor' | 'ngo_volunteer' | 'admin';
  phone?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
}

export interface FoodListing {
  id: number;
  donorId: number;
  name: string;
  description: string;
  quantity: number;
  category: string;
  status: 'available' | 'matched' | 'collected' | 'expired';
  expiryTime: string;
  latitude: number;
  longitude: number;
  photo?: string;
  createdAt: string;
}
```

---

## Utilities

Located in `src/utils/`:

```typescript
import { 
  formatDate, 
  formatTime, 
  calculateDistance,
  truncate,
  getInitials 
} from '@/utils';

// Date formatting
const date = formatDate('2026-05-01'); // "May 01, 2026"
const time = formatTime('2026-05-01T12:34:56Z'); // "12:34 PM"

// Distance calculation (Haversine formula)
const distance = calculateDistance(lat1, lon1, lat2, lon2); // km

// String utilities
const truncated = truncate('Long text here', 20); // "Long text her..."
const initials = getInitials('John Doe'); // "JD"
```

---

## Constants

Located in `src/constants/`:

```typescript
export const USER_ROLES = {
  DONOR: 'donor',
  NGO_VOLUNTEER: 'ngo_volunteer',
  ADMIN: 'admin',
};

export const FOOD_LISTING_STATUS = {
  AVAILABLE: 'available',
  MATCHED: 'matched',
  COLLECTED: 'collected',
  EXPIRED: 'expired',
};

export const API_ENDPOINTS = {
  AUTH: '/auth',
  USERS: '/users',
  FOOD_LISTINGS: '/food-listings',
  REQUESTS: '/requests',
  DELIVERIES: '/deliveries',
  MATCHES: '/matches',
  DASHBOARD: '/dashboard',
};
```

---

## Custom Hooks

Located in `src/hooks/`:

**use-mobile.tsx** - Detect mobile viewport
```typescript
const isMobile = useMobile();

if (isMobile) {
  return <MobileLayout />;
}
```

**use-toast.ts** - Show toast notifications
```typescript
const { toast } = useToast();

toast({
  title: "Success",
  description: "Food listing created!",
  duration: 3000,
});
```

---

## Environment Variables

Create `.env` in `artifacts/zero-hunger/`:

```bash
VITE_API_BASE_URL=http://localhost:3001
NODE_ENV=development
```

---

## Running the App

**Development:**
```bash
cd artifacts/zero-hunger
corepack pnpm install
corepack pnpm run dev
```

Open browser to `http://localhost:5173`

**Production Build:**
```bash
corepack pnpm run build
corepack pnpm run preview
```

**Type Checking:**
```bash
corepack pnpm typecheck
```

---

## Styling

The project uses **Tailwind CSS** for styling.

**Configuration:**
- `tailwind.config.js` - Tailwind configuration
- `src/index.css` - Global styles with Tailwind imports

**Usage:**
```tsx
export function Button() {
  return (
    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
      Click me
    </button>
  );
}
```

---

## Best Practices

1. ✅ Keep components small and focused
2. ✅ Use TypeScript types everywhere
3. ✅ Lift state up when needed
4. ✅ Use React Context for global state
5. ✅ Memoize expensive computations
6. ✅ Handle errors gracefully
7. ✅ Show loading states
8. ✅ Validate user input
9. ✅ Use semantic HTML
10. ✅ Test components

---

## Common Tasks

### Add a New Page
1. Create file in `src/pages/MyPage.tsx`
2. Add route in `src/App.tsx`
3. Import in router config

### Create a New Component
1. Create file in `src/components/MyComponent.tsx`
2. Export component and types
3. Write JSDoc comments

### Call API Endpoint
```typescript
import { fetchJson } from '@workspace/api-client-react';

const data = await fetchJson('/food-listings');
```

---

## Debugging

**Browser DevTools:**
- Check Network tab for API calls
- Check Console for errors
- Use React DevTools extension

**Enable Verbose Logging:**
```tsx
// In src/main.tsx
if (import.meta.env.DEV) {
  console.log('Development mode enabled');
}
```

---

## Performance Tips

1. Code-split large pages with `React.lazy()`
2. Memoize expensive components with `React.memo()`
3. Use `useCallback` for event handlers
4. Lazy-load images
5. Minimize bundle size

---

**Last Updated:** May 1, 2026
