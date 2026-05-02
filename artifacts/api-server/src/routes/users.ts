import { Router } from "express";
import { getCollections } from "@workspace/db";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/", authMiddleware, async (_req, res) => {
  const { users } = await getCollections();
  const records = await users
    .find({}, { projection: { passwordHash: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  res.json(
    records.map((user) => ({
      ...user,
      createdAt: user.createdAt.toISOString(),
    })),
  );
});

export default router;
