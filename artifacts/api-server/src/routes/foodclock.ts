import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import {
  getNGOIncomingDonations,
  acceptAndAssignDonation,
  getNGODashboardSummary,
  rejectDonation,
  getNGODeliveries,
} from "../services/foodclock.service";

const router = Router();

/**
 * GET /api/foodclock/incoming
 * Get incoming donations for the current NGO user
 * Sorted by urgency (high, medium, low)
 */
router.get("/incoming", authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (req.userRole !== "ngo") {
      res.status(403).json({ error: "Only NGOs can view incoming donations" });
      return;
    }

    // Extract ngoId from user (assumes user.id is the NGO ID or we need to look it up)
    // For now, assuming the user making the request is the NGO
    const ngoId = req.userId!;

    const donations = await getNGOIncomingDonations(ngoId);

    res.json({
      success: true,
      donations,
      count: donations.length,
      highUrgency: donations.filter((d) => d.urgency === "high").length,
      mediumUrgency: donations.filter((d) => d.urgency === "medium").length,
      lowUrgency: donations.filter((d) => d.urgency === "low").length,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/foodclock/accept-assign
 * Accept a donation and optionally assign a volunteer
 * Body: { matchId: number, volunteerId?: number }
 */
router.post("/accept-assign", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { matchId, volunteerId } = req.body;

    if (!matchId || typeof matchId !== "number") {
      res.status(400).json({ error: "Invalid match ID" });
      return;
    }

    const result = await acceptAndAssignDonation(matchId, volunteerId);

    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json(result);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/foodclock/summary
 * Get dashboard summary for the current NGO user
 */
router.get("/summary", authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (req.userRole !== "ngo") {
      res.status(403).json({ error: "Only NGOs can view dashboard" });
      return;
    }

    const ngoId = req.userId!;
    const summary = await getNGODashboardSummary(ngoId);

    res.json({
      success: true,
      summary,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/foodclock/reject/:matchId
 * Reject a donation
 */
router.post(
  "/reject/:matchId",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const matchId = parseInt(String(req.params.matchId));
      if (isNaN(matchId)) {
        res.status(400).json({ error: "Invalid match ID" });
        return;
      }

      const result = await rejectDonation(matchId);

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

/**
 * GET /api/foodclock/deliveries
 * Get all deliveries for the current NGO
 */
router.get("/deliveries", authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (req.userRole !== "ngo") {
      res.status(403).json({ error: "Only NGOs can view deliveries" });
      return;
    }

    const ngoId = req.userId!;
    const deliveries = await getNGODeliveries(ngoId);

    res.json({
      success: true,
      deliveries,
      count: deliveries.length,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
