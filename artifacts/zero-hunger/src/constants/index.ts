/**
 * Frontend Constants
 */

export const USER_ROLES = {
  DONOR: "donor",
  NGO_VOLUNTEER: "ngo_volunteer",
  ADMIN: "admin",
} as const;

export const FOOD_LISTING_STATUS = {
  AVAILABLE: "available",
  MATCHED: "matched",
  COLLECTED: "collected",
  EXPIRED: "expired",
} as const;

export const REQUEST_STATUS = {
  OPEN: "open",
  MATCHED: "matched",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export const DELIVERY_STATUS = {
  SCHEDULED: "scheduled",
  PICKED_UP: "picked_up",
  IN_TRANSIT: "in_transit",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
} as const;

export const URGENCY_LEVELS = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;

export const API_ENDPOINTS = {
  AUTH: "/auth",
  USERS: "/users",
  FOOD_LISTINGS: "/food-listings",
  REQUESTS: "/requests",
  DELIVERIES: "/deliveries",
  MATCHES: "/matches",
  DASHBOARD: "/dashboard",
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;
