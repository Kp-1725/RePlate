import { Router } from "express";
import { authMiddleware } from "../middlewares/auth";
import { listMatches, runMatches } from "../services/matches.service";

const router = Router();

router.post("/run", authMiddleware, async (_req, res) => {
  res.json(await runMatches());
});

router.get("/", async (_req, res) => {
  res.json(await listMatches());
});

export default router;
