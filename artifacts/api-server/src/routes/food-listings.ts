import { Router } from "express";
import { db } from "@workspace/db";
import { foodListingsTable, usersTable } from "@workspace/db";
import { eq, and, gte, lte } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import { CreateFoodListingBody, UpdateFoodListingBody, ListFoodListingsQueryParams } from "@workspace/api-zod";

const router = Router();

function serializeListing(listing: any, donor?: any) {
  return {
    ...listing,
    expiryTime: listing.expiryTime instanceof Date ? listing.expiryTime.toISOString() : listing.expiryTime,
    createdAt: listing.createdAt instanceof Date ? listing.createdAt.toISOString() : listing.createdAt,
    donor: donor ? { ...donor, createdAt: donor.createdAt instanceof Date ? donor.createdAt.toISOString() : donor.createdAt } : null,
  };
}

router.get("/", async (req, res) => {
  const parsed = ListFoodListingsQueryParams.safeParse(req.query);
  const filters = parsed.success ? parsed.data : {};

  const conditions = [];
  if (filters.status) conditions.push(eq(foodListingsTable.status, filters.status as any));

  const listings = await db.select({
    listing: foodListingsTable,
    donor: usersTable,
  }).from(foodListingsTable)
    .leftJoin(usersTable, eq(foodListingsTable.donorId, usersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(listings.map(({ listing, donor }) => serializeListing(listing, donor)));
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = CreateFoodListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error });
    return;
  }

  const data = parsed.data;
  const [listing] = await db.insert(foodListingsTable).values({
    donorId: req.userId!,
    foodName: data.foodName,
    foodType: data.foodType,
    quantity: data.quantity,
    unit: data.unit,
    expiryTime: new Date(data.expiryTime),
    pickupLat: data.pickupLat,
    pickupLng: data.pickupLng,
    pickupAddress: data.pickupAddress ?? null,
    imageUrl: data.imageUrl ?? null,
    notes: data.notes ?? null,
  }).returning();

  const [donor] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  res.status(201).json(serializeListing(listing, donor));
});

router.get("/expiring-soon", async (_req, res) => {
  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const listings = await db.select({
    listing: foodListingsTable,
    donor: usersTable,
  }).from(foodListingsTable)
    .leftJoin(usersTable, eq(foodListingsTable.donorId, usersTable.id))
    .where(and(
      gte(foodListingsTable.expiryTime, now),
      lte(foodListingsTable.expiryTime, twoHoursLater),
      eq(foodListingsTable.status, "available"),
    ));

  res.json(listings.map(({ listing, donor }) => serializeListing(listing, donor)));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [row] = await db.select({ listing: foodListingsTable, donor: usersTable })
    .from(foodListingsTable)
    .leftJoin(usersTable, eq(foodListingsTable.donorId, usersTable.id))
    .where(eq(foodListingsTable.id, id));

  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeListing(row.listing, row.donor));
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateFoodListingBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const updates: Record<string, any> = {};
  const d = parsed.data;
  if (d.foodName !== undefined) updates.foodName = d.foodName;
  if (d.foodType !== undefined) updates.foodType = d.foodType;
  if (d.quantity !== undefined) updates.quantity = d.quantity;
  if (d.unit !== undefined) updates.unit = d.unit;
  if (d.expiryTime !== undefined) updates.expiryTime = new Date(d.expiryTime);
  if (d.pickupAddress !== undefined) updates.pickupAddress = d.pickupAddress;
  if (d.notes !== undefined) updates.notes = d.notes;
  if (d.status !== undefined) updates.status = d.status;

  const [listing] = await db.update(foodListingsTable).set(updates).where(eq(foodListingsTable.id, id)).returning();
  if (!listing) { res.status(404).json({ error: "Not found" }); return; }

  const [donor] = await db.select().from(usersTable).where(eq(usersTable.id, listing.donorId)).limit(1);
  res.json(serializeListing(listing, donor));
});

router.delete("/:id", authMiddleware, async (_req, res) => {
  const id = parseInt(_req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(foodListingsTable).where(eq(foodListingsTable.id, id));
  res.status(204).send();
});

export default router;
