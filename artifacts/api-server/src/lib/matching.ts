import { db } from "@workspace/db";
import { foodListingsTable, foodRequestsTable, matchesTable, deliveriesTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function expiryUrgencyScore(expiryTime: Date): number {
  const hoursUntilExpiry = (expiryTime.getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntilExpiry <= 0) return 0;
  if (hoursUntilExpiry <= 1) return 1.0;
  if (hoursUntilExpiry <= 3) return 0.85;
  if (hoursUntilExpiry <= 6) return 0.65;
  if (hoursUntilExpiry <= 12) return 0.45;
  if (hoursUntilExpiry <= 24) return 0.25;
  return 0.1;
}

function urgencyScore(urgency: string): number {
  if (urgency === "high") return 1.0;
  if (urgency === "medium") return 0.6;
  return 0.3;
}

export async function runSmartMatching() {
  const availableListings = await db.select().from(foodListingsTable)
    .where(inArray(foodListingsTable.status, ["available", "partially_allocated"]));

  const openRequests = await db.select().from(foodRequestsTable)
    .where(inArray(foodRequestsTable.status, ["open", "partially_filled"]));

  const newMatches = [];

  for (const listing of availableListings) {
    if (listing.expiryTime <= new Date()) continue;
    const availableQty = listing.quantity - listing.allocatedQuantity;
    if (availableQty <= 0) continue;

    let remainingQty = availableQty;

    const scoredRequests = openRequests
      .filter(r => r.requiredQuantity - r.filledQuantity > 0)
      .map(request => {
        const distance = haversineDistance(listing.pickupLat, listing.pickupLng, request.lat, request.lng);
        const urgency = urgencyScore(request.urgency);
        const expiry = expiryUrgencyScore(listing.expiryTime);
        const distanceScore = Math.max(0, 1 - distance / 50);
        const score = expiry * 0.45 + urgency * 0.35 + distanceScore * 0.20;
        return { request, distance, urgency, expiry, score };
      })
      .sort((a, b) => b.score - a.score);

    for (const { request, distance, expiry, score } of scoredRequests) {
      if (remainingQty <= 0) break;
      const neededQty = request.requiredQuantity - request.filledQuantity;
      const allocate = Math.min(remainingQty, neededQty);

      const [match] = await db.insert(matchesTable).values({
        foodListingId: listing.id,
        requestId: request.id,
        score,
        distance,
        expiryUrgency: expiry,
        allocatedQuantity: allocate,
      }).returning();

      await db.insert(deliveriesTable).values({
        foodListingId: listing.id,
        requestId: request.id,
        allocatedQuantity: allocate,
        estimatedDistance: distance,
      });

      await db.update(foodListingsTable).set({
        allocatedQuantity: listing.allocatedQuantity + (availableQty - remainingQty) + allocate,
        status: remainingQty - allocate <= 0 ? "fully_allocated" : "partially_allocated",
      }).where(eq(foodListingsTable.id, listing.id));

      await db.update(foodRequestsTable).set({
        filledQuantity: request.filledQuantity + allocate,
        status: request.filledQuantity + allocate >= request.requiredQuantity ? "fulfilled" : "partially_filled",
      }).where(eq(foodRequestsTable.id, request.id));

      newMatches.push(match);
      remainingQty -= allocate;
    }
  }

  return newMatches;
}
