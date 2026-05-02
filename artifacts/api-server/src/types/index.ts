/**
 * Shared TypeScript Types for API Server
 */

export type DocumentId = string | number;

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sort?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
}

export enum UserRole {
  DONOR = "donor",
  NGO_VOLUNTEER = "ngo_volunteer",
  ADMIN = "admin",
}

export enum FoodListingStatus {
  AVAILABLE = "available",
  MATCHED = "matched",
  COLLECTED = "collected",
  EXPIRED = "expired",
}

export enum DeliveryStatus {
  SCHEDULED = "scheduled",
  PICKED_UP = "picked_up",
  IN_TRANSIT = "in_transit",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
}

export enum RequestStatus {
  OPEN = "open",
  MATCHED = "matched",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}
