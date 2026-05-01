import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/", authMiddleware, async (_req, res) => {
  const users = await db.select({
    id: usersTable.id,
    name: usersTable.name,
    email: usersTable.email,
    role: usersTable.role,
    organizationName: usersTable.organizationName,
    lat: usersTable.lat,
    lng: usersTable.lng,
    createdAt: usersTable.createdAt,
  }).from(usersTable);

  res.json(users.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })));
});

export default router;
