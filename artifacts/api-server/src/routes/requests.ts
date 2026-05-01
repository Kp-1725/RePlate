import { Router } from "express";
import { db } from "@workspace/db";
import { foodRequestsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import { CreateRequestBody, UpdateRequestBody, ListRequestsQueryParams } from "@workspace/api-zod";

const router = Router();

function serializeRequest(request: any, ngo?: any) {
  return {
    ...request,
    createdAt: request.createdAt instanceof Date ? request.createdAt.toISOString() : request.createdAt,
    ngo: ngo ? { ...ngo, createdAt: ngo.createdAt instanceof Date ? ngo.createdAt.toISOString() : ngo.createdAt } : null,
  };
}

router.get("/", async (req, res) => {
  const parsed = ListRequestsQueryParams.safeParse(req.query);
  const filters = parsed.success ? parsed.data : {};

  const conditions = [];
  if (filters.urgency) conditions.push(eq(foodRequestsTable.urgency, filters.urgency as any));
  if (filters.status) conditions.push(eq(foodRequestsTable.status, filters.status as any));

  const requests = await db.select({
    request: foodRequestsTable,
    ngo: usersTable,
  }).from(foodRequestsTable)
    .leftJoin(usersTable, eq(foodRequestsTable.ngoId, usersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(requests.map(({ request, ngo }) => serializeRequest(request, ngo)));
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = CreateRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error });
    return;
  }

  const data = parsed.data;
  const [request] = await db.insert(foodRequestsTable).values({
    ngoId: req.userId!,
    requiredQuantity: data.requiredQuantity,
    unit: data.unit,
    urgency: data.urgency,
    lat: data.lat,
    lng: data.lng,
    address: data.address ?? null,
    notes: data.notes ?? null,
  }).returning();

  const [ngo] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  res.status(201).json(serializeRequest(request, ngo));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [row] = await db.select({ request: foodRequestsTable, ngo: usersTable })
    .from(foodRequestsTable)
    .leftJoin(usersTable, eq(foodRequestsTable.ngoId, usersTable.id))
    .where(eq(foodRequestsTable.id, id));

  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeRequest(row.request, row.ngo));
});

router.put("/:id", authMiddleware, async (_req, res) => {
  const id = parseInt(_req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateRequestBody.safeParse(_req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const updates: Record<string, any> = {};
  const d = parsed.data;
  if (d.requiredQuantity !== undefined) updates.requiredQuantity = d.requiredQuantity;
  if (d.unit !== undefined) updates.unit = d.unit;
  if (d.urgency !== undefined) updates.urgency = d.urgency;
  if (d.address !== undefined) updates.address = d.address;
  if (d.notes !== undefined) updates.notes = d.notes;
  if (d.status !== undefined) updates.status = d.status;

  const [request] = await db.update(foodRequestsTable).set(updates).where(eq(foodRequestsTable.id, id)).returning();
  if (!request) { res.status(404).json({ error: "Not found" }); return; }

  const [ngo] = await db.select().from(usersTable).where(eq(usersTable.id, request.ngoId)).limit(1);
  res.json(serializeRequest(request, ngo));
});

export default router;
