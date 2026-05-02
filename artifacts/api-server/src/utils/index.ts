/**
 * API Server Utilities
 */

import { DocumentId } from "../types/index.js";

export function parseIdParam(value: string | string[] | undefined): number {
  if (!value || typeof value !== "string") {
    throw new Error("Invalid ID parameter");
  }
  const id = parseInt(value, 10);
  if (isNaN(id)) {
    throw new Error("ID must be a valid number");
  }
  return id;
}

export function serializeDate(date: Date | null | undefined): string | null {
  return date ? date.toISOString() : null;
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
