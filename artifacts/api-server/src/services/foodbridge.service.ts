import { getCollections, getNextSequence } from "@workspace/db";

/**
 * Haversine formula to calculate distance between two coordinates
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate urgency score based on expiry time
 * Higher score = more urgent
 * 100 = expires in <1 hour, 50 = <6 hours, 10 = >24 hours
 */
function calculateUrgencyScore(expiryTime: Date): number {
  const now = new Date();
  const msUntilExpiry = expiryTime.getTime() - now.getTime();
  const hoursUntilExpiry = msUntilExpiry / (1000 * 60 * 60);

  if (hoursUntilExpiry < 1) return 100;
  if (hoursUntilExpiry < 2) return 80;
  if (hoursUntilExpiry < 6) return 50;
  if (hoursUntilExpiry < 12) return 25;
  if (hoursUntilExpiry < 24) return 10;
  return 5;
}

/**
 * Calculate match score combining proximity, capacity, and urgency
 */
function calculateMatchScore(
  distance: number,
  ngoCapacity: number, // kg available
  foodQuantityKg: number, // kg available
  urgencyScore: number,
): number {
  // Proximity score: closer = higher (0-50)
  const proximityScore = Math.max(0, 50 - distance);

  // Capacity score: can they take the full quantity? (0-30)
  const capacityScore = Math.min(30, (ngoCapacity / foodQuantityKg) * 30);

  // Urgency boost: more urgent = higher multiplier (1x - 2x)
  const urgencyMultiplier = 1 + urgencyScore / 100;

  return (proximityScore + capacityScore) * urgencyMultiplier;
}

export async function runFoodBridgeMatching() {
  const { foodListings, foodRequests, users, matches } = await getCollections();

  // Get available surplus food listings
  const surplusFood = await foodListings
    .find({
      status: { $in: ["available", "partially_allocated"] },
      expiryTime: { $gt: new Date() },
    })
    .toArray();

  // Get open NGO requests
  const ngoRequests = await foodRequests
    .find({ status: { $in: ["open", "partially_filled"] } })
    .toArray();

  const createdMatches = [];

  for (const food of surplusFood) {
    for (const request of ngoRequests) {
      // Calculate distance
      const distance = calculateDistance(
        food.pickupLat,
        food.pickupLng,
        request.lat,
        request.lng,
      );

      // Only consider matches within reasonable distance (50 km)
      if (distance > 50) continue;

      // Calculate urgency score
      const urgencyScore = calculateUrgencyScore(food.expiryTime);

      // Calculate match score
      const matchScore = calculateMatchScore(
        distance,
        request.requiredQuantity - request.filledQuantity,
        food.quantity - food.allocatedQuantity,
        urgencyScore,
      );

      // Only create match if score is above threshold
      if (matchScore < 20) continue;

      // Check if match already exists
      const existingMatch = await matches.findOne({
        foodListingId: food.id,
        requestId: request.id,
      });

      if (!existingMatch) {
        const match = {
          id: await getNextSequence("matches"),
          foodListingId: food.id,
          requestId: request.id,
          donorId: food.donorId,
          ngoId: request.ngoId,
          distance,
          urgencyScore,
          matchScore,
          score: matchScore,
          expiryUrgency: urgencyScore,
          allocatedQuantity: Math.min(
            food.quantity - food.allocatedQuantity,
            request.requiredQuantity - request.filledQuantity,
          ),
          status: "suggested" as const,
          createdAt: new Date(),
        };

        await matches.insertOne(match);
        createdMatches.push(match);
      }
    }
  }

  return createdMatches;
}

export async function getFoodBridgeMatches(ngoId: number) {
  const { matches, foodListings, users } = await getCollections();

  const ngoMatches = await matches
    .find({ ngoId, status: "suggested" })
    .sort({ matchScore: -1, urgencyScore: -1 })
    .toArray();

  // Enrich with food details
  const enriched = await Promise.all(
    ngoMatches.map(async (match) => {
      const food = await foodListings.findOne({ id: match.foodListingId });
      const donor = food
        ? await users.findOne(
            { id: food.donorId },
            { projection: { passwordHash: 0 } },
          )
        : null;

      return {
        ...match,
        createdAt:
          match.createdAt instanceof Date
            ? match.createdAt.toISOString()
            : match.createdAt,
        food: food
          ? {
              ...food,
              expiryTime:
                food.expiryTime instanceof Date
                  ? food.expiryTime.toISOString()
                  : food.expiryTime,
              createdAt:
                food.createdAt instanceof Date
                  ? food.createdAt.toISOString()
                  : food.createdAt,
              donor: donor || null,
            }
          : null,
        urgency:
          calculateUrgencyScore(food?.expiryTime || new Date()) > 50
            ? "high"
            : calculateUrgencyScore(food?.expiryTime || new Date()) > 25
              ? "medium"
              : "low",
      };
    }),
  );

  return enriched;
}

export async function acceptFoodBridgeMatch(matchId: number) {
  const { matches, foodListings, foodRequests, deliveries } =
    await getCollections();

  const match = await matches.findOne({ id: matchId });
  if (!match) {
    throw new Error("Match not found");
  }

  // Update match status
  await matches.updateOne({ id: matchId }, { $set: { status: "accepted" } });

  // Create delivery
  const delivery = {
    id: await getNextSequence("deliveries"),
    matchId,
    foodListingId: match.foodListingId,
    requestId: match.requestId,
    allocatedQuantity: match.allocatedQuantity ?? 0,
    donorId: match.donorId,
    ngoId: match.ngoId,
    status: "pending" as const,
    distance: match.distance,
    createdAt: new Date(),
  };

  await deliveries.insertOne(delivery);

  return { match, delivery };
}
