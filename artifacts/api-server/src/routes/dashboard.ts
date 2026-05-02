import { Router } from "express";
import {
  getDashboardStats,
  getMapData,
  getRecentActivity,
} from "../services/dashboard.service";

const router = Router();

router.get("/stats", async (_req, res) => {
  res.json(await getDashboardStats());
});

router.get("/recent-activity", async (_req, res) => {
  res.json(await getRecentActivity());
});

router.get("/map-data", async (_req, res) => {
  res.json(await getMapData());
});

export default router;
