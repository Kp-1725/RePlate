import { Router } from "express";
import { db } from "@workspace/db";
import { matchesTable, foodListingsTable, foodRequestsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware } from "../middlewares/auth";
import { runSmartMatching } from "../lib/matching";

const router = Router();

function serializeMatch(match: any, foodListing?: any, request?: any) {
  return {
    ...match,
    createdAt: match.createdAt instanceof Date ? match.createdAt.toISOString() : match.createdAt,
    foodListing: foodListing ? {
      ...foodListing,
      expiryTime: foodListing.expiryTime instanceof Date ? foodListing.expiryTime.toISOString() : foodListing.expiryTime,
      createdAt: foodListing.createdAt instanceof Date ? foodListing.createdAt.toISOString() : foodListing.createdAt,
    } : null,
    request: request ? {
      ...request,
      createdAt: request.createdAt instanceof Date ? request.createdAt.toISOString() : request.createdAt,
    } : null,
  };
}

router.post("/run", authMiddleware, async (_req, res) => {
  const matches = await runSmartMatching();

  const enrichedMatches = await Promise.all(
    matches.map(async (match) => {
      const [foodListing] = await db.select().from(foodListingsTable).where(eq(foodListingsTable.id, match.foodListingId)).limit(1);
      const [request] = await db.select().from(foodRequestsTable).where(eq(foodRequestsTable.id, match.requestId)).limit(1);
      return serializeMatch(match, foodListing, request);
    })
  );

  res.json({
    matches: enrichedMatches,
    deliveriesCreated: matches.length,
    message: `Smart matching complete. ${matches.length} matches created.`,
  });
});

router.get("/", async (_req, res) => {
  const matches = await db.select({
    match: matchesTable,
    foodListing: foodListingsTable,
    request: foodRequestsTable,
  }).from(matchesTable)
    .leftJoin(foodListingsTable, eq(matchesTable.foodListingId, foodListingsTable.id))
    .leftJoin(foodRequestsTable, eq(matchesTable.requestId, foodRequestsTable.id));

  res.json(matches.map(({ match, foodListing, request }) => serializeMatch(match, foodListing, request)));
});

export default router;
