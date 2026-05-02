import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import {
  createRequest,
  getRequestById,
  listRequests,
  updateRequest,
} from "../services/requests.service";
import { parseIdParam } from "../utils/params";

const router = Router();

router.get("/", async (req, res) => {
  res.json(await listRequests(req.query));
});

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const result = await createRequest(req.body, req.userId!);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error, details: result.details });
    return;
  }

  res.status(201).json(result.request);
});

router.get("/:id", async (req, res) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const request = await getRequestById(id);
  if (!request) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(request);
});

router.put("/:id", authMiddleware, async (req, res) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const request = await updateRequest(id, req.body);
  if (!request) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  res.json(request);
});

export default router;
