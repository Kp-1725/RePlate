import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import {
  createDelivery,
  getDeliveryById,
  listDeliveries,
  updateDeliveryStatus,
} from "../services/deliveries.service";
import { parseIdParam } from "../utils/params";

const router = Router();

router.get("/", async (req, res) => {
  res.json(await listDeliveries(req.query));
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const result = await createDelivery(req.body);
  if (!result.ok) {
    res
      .status(result.status)
      .json({ error: result.error, details: result.details });
    return;
  }

  res.status(201).json(result.delivery);
});

router.get("/:id", async (req, res) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const delivery = await getDeliveryById(id);
  if (!delivery) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(delivery);
});

router.patch("/:id/status", authMiddleware, async (req: AuthRequest, res) => {
  if (!["admin", "volunteer"].includes(req.userRole ?? "")) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const delivery = await updateDeliveryStatus(id, req.body);
  if (delivery && "ok" in delivery && delivery.ok === false) {
    res.status(delivery.status).json({ error: delivery.error });
    return;
  }

  if (!delivery) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  res.json(delivery);
});

export default router;
