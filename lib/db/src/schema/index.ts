export type UserRole = "donor" | "ngo" | "volunteer" | "admin";
export type FoodListingStatus =
  | "available"
  | "partially_allocated"
  | "fully_allocated"
  | "expired";
export type FoodRequestStatus =
  | "open"
  | "partially_filled"
  | "fulfilled"
  | "cancelled";
export type DeliveryStatus =
  | "pending"
  | "assigned"
  | "picked"
  | "in_transit"
  | "delivered";
export type MatchStatus = "suggested" | "accepted" | "rejected";

export interface UserDocument {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  organizationName?: string | null;
  lat?: number | null;
  lng?: number | null;
  createdAt: Date;
}

export interface FoodListingDocument {
  id: number;
  donorId: number;
  foodName: string;
  foodType: string;
  quantity: number;
  unit: string;
  expiryTime: Date;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string | null;
  imageUrl?: string | null;
  status: FoodListingStatus;
  allocatedQuantity: number;
  notes?: string | null;
  createdAt: Date;
}

export interface FoodRequestDocument {
  id: number;
  ngoId: number;
  requiredQuantity: number;
  unit: string;
  urgency: "low" | "medium" | "high";
  lat: number;
  lng: number;
  address?: string | null;
  status: FoodRequestStatus;
  filledQuantity: number;
  notes?: string | null;
  createdAt: Date;
}

export interface DeliveryDocument {
  id: number;
  foodListingId: number;
  requestId: number;
  volunteerId?: number | null;
  allocatedQuantity: number;
  status: DeliveryStatus;
  estimatedDistance?: number | null;
  notes?: string | null;
  createdAt: Date;
  deliveredAt?: Date | null;
}

export interface RouteDocument {
  id: number;
  volunteerId: number;
  deliveryId: number;
  startLat: number;
  startLng: number;
  pickupLat: number;
  pickupLng: number;
  status: "active" | "completed" | "planned";
  createdAt: Date;
}

export interface MatchDocument {
  id: number;
  foodListingId: number;
  requestId: number;
  donorId?: number;
  ngoId?: number;
  score?: number;
  matchScore?: number;
  distance: number;
  urgencyScore?: number;
  expiryUrgency: number;
  allocatedQuantity: number;
  status: MatchStatus;
  createdAt: Date;
}

export interface RouteAssignmentDocument {
  id: number;
  volunteerId: number;
  route: string[];
  nodes: unknown[];
  totalDistance: number;
  totalTimeMinutes: number;
  status: "assigned" | "completed";
  createdAt: Date;
  completedAt: Date | null;
}

export interface CounterDocument {
  _id: string;
  seq: number;
}
