import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import {
  optimizeDeliveryRoute,
  createRouteAssignment,
  getVolunteerRoute,
  completeRoute,
} from "../services/expiry-route.service";

const router = Router();

/**
 * POST /api/expiry-route/optimize
 * Calculate optimal delivery route considering expiry time and distance
 * Body: { foodListingIds: number[], ngoIds: number[], volunteerId?: number }
 */
router.post("/optimize", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { foodListingIds, ngoIds, volunteerId } = req.body;

    if (
      !foodListingIds ||
      !ngoIds ||
      !Array.isArray(foodListingIds) ||
      !Array.isArray(ngoIds)
    ) {
      res.status(400).json({
        error: "Invalid input: foodListingIds and ngoIds arrays required",
      });
      return;
    }

    const route = await optimizeDeliveryRoute(
      foodListingIds,
      ngoIds,
      volunteerId,
    );

    res.json({
      success: true,
      route,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/expiry-route/assign
 * Create a route assignment for a volunteer
 * Body: { volunteerId: number, route: {...} }
 */
router.post("/assign", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { volunteerId, route } = req.body;

    if (!volunteerId || !route) {
      res.status(400).json({
        error: "Invalid input: volunteerId and route required",
      });
      return;
    }

    const assignment = await createRouteAssignment(volunteerId, route);

    res.json({
      success: true,
      assignment,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/expiry-route/volunteer/:volunteerId
 * Get current route assignment for a volunteer
 */
router.get(
  "/volunteer/:volunteerId",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const volunteerId = parseInt(String(req.params.volunteerId));
      if (isNaN(volunteerId)) {
        res.status(400).json({ error: "Invalid volunteer ID" });
        return;
      }

      const route = await getVolunteerRoute(volunteerId);

      res.json({
        success: true,
        route: route || null,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },
);

/**
 * POST /api/expiry-route/complete/:assignmentId
 * Mark a route assignment as completed
 */
router.post(
  "/complete/:assignmentId",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const assignmentId = parseInt(String(req.params.assignmentId));
      if (isNaN(assignmentId)) {
        res.status(400).json({ error: "Invalid assignment ID" });
        return;
      }

      const result = await completeRoute(assignmentId);

      res.json({
        success: true,
        result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },
);

export default router;
