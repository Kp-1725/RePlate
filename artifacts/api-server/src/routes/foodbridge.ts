import { Router } from "express";
import { authMiddleware, AuthRequest } from "../middlewares/auth";
import {
  runFoodBridgeMatching,
  getFoodBridgeMatches,
  acceptFoodBridgeMatch,
} from "../services/foodbridge.service";

const router = Router();

/**
 * POST /api/foodbridge/run-matching
 * Runs the smart matching engine for surplus food
 * Requires: admin role
 */
router.post("/run-matching", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const matches = await runFoodBridgeMatching();
    res.json({
      success: true,
      matchesCreated: matches.length,
      matches,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/foodbridge/matches
 * Get FoodBridge matches for the current NGO user
 * Requires: NGO role
 */
router.get("/matches", authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (req.userRole !== "ngo") {
      res.status(403).json({ error: "Only NGOs can view matches" });
      return;
    }

    const matches = await getFoodBridgeMatches(req.userId!);
    res.json({
      success: true,
      matches,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/foodbridge/accept/:matchId
 * Accept a FoodBridge match (creates a delivery)
 */
router.post(
  "/accept/:matchId",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const matchId = parseInt(String(req.params.matchId));
      if (isNaN(matchId)) {
        res.status(400).json({ error: "Invalid match ID" });
        return;
      }

      const result = await acceptFoodBridgeMatch(matchId);
      res.json({
        success: true,
        ...result,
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
