import { Router } from "express";
import { db } from "@workspace/db";
import { deliveriesTable, foodListingsTable, foodRequestsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import { CreateDeliveryBody, UpdateDeliveryStatusBody, ListDeliveriesQueryParams } from "@workspace/api-zod";

const router = Router();

function serializeDelivery(delivery: any, foodListing?: any, request?: any, volunteer?: any) {
  return {
    ...delivery,
    createdAt: delivery.createdAt instanceof Date ? delivery.createdAt.toISOString() : delivery.createdAt,
    deliveredAt: delivery.deliveredAt instanceof Date ? delivery.deliveredAt.toISOString() : delivery.deliveredAt,
    foodListing: foodListing ? {
      ...foodListing,
      expiryTime: foodListing.expiryTime instanceof Date ? foodListing.expiryTime.toISOString() : foodListing.expiryTime,
      createdAt: foodListing.createdAt instanceof Date ? foodListing.createdAt.toISOString() : foodListing.createdAt,
    } : null,
    request: request ? {
      ...request,
      createdAt: request.createdAt instanceof Date ? request.createdAt.toISOString() : request.createdAt,
    } : null,
    volunteer: volunteer ? { ...volunteer, createdAt: volunteer.createdAt instanceof Date ? volunteer.createdAt.toISOString() : volunteer.createdAt } : null,
  };
}

router.get("/", async (req, res) => {
  const parsed = ListDeliveriesQueryParams.safeParse(req.query);
  const filters = parsed.success ? parsed.data : {};

  const conditions = [];
  if (filters.status) conditions.push(eq(deliveriesTable.status, filters.status as any));
  if (filters.volunteerId) conditions.push(eq(deliveriesTable.volunteerId, filters.volunteerId));

  const deliveries = await db.select({
    delivery: deliveriesTable,
    foodListing: foodListingsTable,
    request: foodRequestsTable,
    volunteer: usersTable,
  }).from(deliveriesTable)
    .leftJoin(foodListingsTable, eq(deliveriesTable.foodListingId, foodListingsTable.id))
    .leftJoin(foodRequestsTable, eq(deliveriesTable.requestId, foodRequestsTable.id))
    .leftJoin(usersTable, eq(deliveriesTable.volunteerId, usersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(deliveries.map(({ delivery, foodListing, request, volunteer }) =>
    serializeDelivery(delivery, foodListing, request, volunteer)
  ));
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = CreateDeliveryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error });
    return;
  }

  const data = parsed.data;
  const [delivery] = await db.insert(deliveriesTable).values({
    foodListingId: data.foodListingId,
    requestId: data.requestId,
    volunteerId: data.volunteerId ?? null,
    allocatedQuantity: data.allocatedQuantity,
    notes: data.notes ?? null,
  }).returning();

  res.status(201).json(serializeDelivery(delivery));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [row] = await db.select({
    delivery: deliveriesTable,
    foodListing: foodListingsTable,
    request: foodRequestsTable,
    volunteer: usersTable,
  }).from(deliveriesTable)
    .leftJoin(foodListingsTable, eq(deliveriesTable.foodListingId, foodListingsTable.id))
    .leftJoin(foodRequestsTable, eq(deliveriesTable.requestId, foodRequestsTable.id))
    .leftJoin(usersTable, eq(deliveriesTable.volunteerId, usersTable.id))
    .where(eq(deliveriesTable.id, id));

  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeDelivery(row.delivery, row.foodListing, row.request, row.volunteer));
});

router.patch("/:id/status", authMiddleware, async (_req, res) => {
  const id = parseInt(_req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateDeliveryStatusBody.safeParse(_req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const updates: Record<string, any> = { status: parsed.data.status };
  if (parsed.data.volunteerId !== undefined) updates.volunteerId = parsed.data.volunteerId;
  if (parsed.data.status === "delivered") updates.deliveredAt = new Date();

  const [delivery] = await db.update(deliveriesTable).set(updates).where(eq(deliveriesTable.id, id)).returning();
  if (!delivery) { res.status(404).json({ error: "Not found" }); return; }

  res.json(serializeDelivery(delivery));
});

export default router;
