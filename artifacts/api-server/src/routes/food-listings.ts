import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import {
} from "@workspace/api-zod";
import {
  createFoodListing,
  deleteFoodListing,
  getExpiringSoonListings,
  getFoodListingById,
  listFoodListings,
  updateFoodListing,
} from "../services/food-listings.service";
import { parseIdParam } from "../utils/params";

const router = Router();

router.get("/", async (req, res) => {
  res.json(await listFoodListings(req.query));
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const result = await createFoodListing(req.body, req.userId!);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error, details: result.details });
    return;
  }

  res.status(201).json(result.listing);
});

router.get("/expiring-soon", async (_req, res) => {
  res.json(await getExpiringSoonListings());
});

router.get("/:id", async (req, res) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const listing = await getFoodListingById(id);
  if (!listing) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(listing);
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const listing = await updateFoodListing(id, req.body);
  if (!listing) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  res.json(listing);
});

router.delete("/:id", authMiddleware, async (_req, res) => {
  const id = parseIdParam(_req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  await deleteFoodListing(id);
  res.status(204).send();
});

export default router;
