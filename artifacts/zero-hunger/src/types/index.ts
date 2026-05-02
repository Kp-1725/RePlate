/**
 * Shared TypeScript Types for Frontend
 */

export interface User {
  id: number;
  email: string;
  name: string;
  role: "donor" | "ngo_volunteer" | "admin";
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
  status: "available" | "matched" | "collected" | "expired";
  expiryTime: string;
  latitude: number;
  longitude: number;
  photo?: string;
  createdAt: string;
}

export interface FoodRequest {
  id: number;
  ngoId: number;
  description: string;
  urgency: "low" | "medium" | "high";
  peopleCount: number;
  latitude: number;
  longitude: number;
  status: "open" | "matched" | "completed" | "cancelled";
  createdAt: string;
}

export interface Match {
  id: number;
  foodListingId: number;
  requestId: number;
  score: number;
  distance: number;
  createdAt: string;
}

export interface Delivery {
  id: number;
  matchId: number;
  status: "scheduled" | "picked_up" | "in_transit" | "delivered" | "cancelled";
  scheduledTime: string;
  completedTime?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (
    name: string,
    email: string,
    password: string,
    role: string,
  ) => Promise<void>;
}
