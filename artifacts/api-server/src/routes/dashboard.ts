import { Router } from "express";
import { db } from "@workspace/db";
import { foodListingsTable, foodRequestsTable, deliveriesTable, usersTable } from "@workspace/db";
import { eq, and, gte, lte, count, sum } from "drizzle-orm";

const router = Router();

router.get("/stats", async (_req, res) => {
  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const todayStart = new Date(now.setHours(0, 0, 0, 0));

  const [deliveredResult] = await db.select({ total: count() }).from(deliveriesTable)
    .where(eq(deliveriesTable.status, "delivered"));

  const [deliveredQtyResult] = await db.select({ total: sum(deliveriesTable.allocatedQuantity) }).from(deliveriesTable)
    .where(eq(deliveriesTable.status, "delivered"));

  const [activeListingsResult] = await db.select({ total: count() }).from(foodListingsTable)
    .where(eq(foodListingsTable.status, "available"));

  const [openRequestsResult] = await db.select({ total: count() }).from(foodRequestsTable)
    .where(eq(foodRequestsTable.status, "open"));

  const [pendingDeliveriesResult] = await db.select({ total: count() }).from(deliveriesTable)
    .where(eq(deliveriesTable.status, "pending"));

  const [activeVolunteersResult] = await db.select({ total: count() }).from(usersTable)
    .where(eq(usersTable.role, "volunteer"));

  const [expiringResult] = await db.select({ total: count() }).from(foodListingsTable)
    .where(and(
      gte(foodListingsTable.expiryTime, now),
      lte(foodListingsTable.expiryTime, twoHoursLater),
      eq(foodListingsTable.status, "available"),
    ));

  const [todayDonationsResult] = await db.select({ total: count() }).from(foodListingsTable)
    .where(gte(foodListingsTable.createdAt, todayStart));

  const totalFoodKg = parseFloat(deliveredQtyResult.total ?? "0");
  const co2Saved = totalFoodKg * 2.5;

  res.json({
    totalMealsDelivered: deliveredResult.total,
    totalFoodSavedKg: totalFoodKg,
    co2SavedKg: co2Saved,
    activeVolunteers: activeVolunteersResult.total,
    activeFoodListings: activeListingsResult.total,
    openRequests: openRequestsResult.total,
    pendingDeliveries: pendingDeliveriesResult.total,
    todayDonations: todayDonationsResult.total,
    expiringIn2Hours: expiringResult.total,
  });
});

router.get("/recent-activity", async (_req, res) => {
  const recentListings = await db.select().from(foodListingsTable).limit(5);
  const recentRequests = await db.select().from(foodRequestsTable).limit(5);
  const recentDeliveries = await db.select().from(deliveriesTable).limit(5);

  const activities = [
    ...recentListings.map((l, i) => ({
      id: i + 1,
      type: "donation" as const,
      title: `Food Donated: ${l.foodName}`,
      description: `${l.quantity} ${l.unit} of ${l.foodType} available for pickup`,
      timestamp: l.createdAt.toISOString(),
      urgency: null as null,
    })),
    ...recentRequests.map((r, i) => ({
      id: i + 100,
      type: "request" as const,
      title: `Food Requested`,
      description: `${r.requiredQuantity} ${r.unit} needed — urgency: ${r.urgency}`,
      timestamp: r.createdAt.toISOString(),
      urgency: r.urgency as "low" | "medium" | "high",
    })),
    ...recentDeliveries.map((d, i) => ({
      id: i + 200,
      type: "delivery" as const,
      title: `Delivery ${d.status}`,
      description: `${d.allocatedQuantity}kg en route`,
      timestamp: d.createdAt.toISOString(),
      urgency: null as null,
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 15);

  res.json(activities);
});

router.get("/map-data", async (_req, res) => {
  const foodListings = await db.select().from(foodListingsTable);
  const requests = await db.select().from(foodRequestsTable);
  const deliveries = await db.select().from(deliveriesTable);

  res.json({
    foodListings: foodListings.map(l => ({
      ...l,
      expiryTime: l.expiryTime.toISOString(),
      createdAt: l.createdAt.toISOString(),
      donor: null,
    })),
    requests: requests.map(r => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      ngo: null,
    })),
    deliveries: deliveries.map(d => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
      deliveredAt: d.deliveredAt?.toISOString() ?? null,
      foodListing: null,
      request: null,
      volunteer: null,
    })),
  });
});

export default router;
