import { getCollections } from "@workspace/db";

/**
 * Get urgency level based on expiry time
 */
function getUrgencyLevel(expiryTime: Date): "high" | "medium" | "low" {
  const now = new Date();
  const msUntilExpiry = expiryTime.getTime() - now.getTime();
  const hoursUntilExpiry = msUntilExpiry / (1000 * 60 * 60);

  if (hoursUntilExpiry < 2) return "high"; // red
  if (hoursUntilExpiry < 6) return "medium"; // yellow
  return "low"; // green
}

interface IncomingDonation {
  id: number;
  foodName: string;
  foodType: string;
  quantity: number;
  unit: string;
  urgency: "high" | "medium" | "low";
  urgencyColor: "red" | "yellow" | "green";
  expiryTime: string;
  pickupAddress?: string;
  distance: number;
  donor: {
    id: number;
    name: string;
    organizationName?: string;
  };
  matchId?: number;
}

/**
 * Get incoming donations for an NGO sorted by urgency
 */
export async function getNGOIncomingDonations(
  ngoId: number,
): Promise<IncomingDonation[]> {
  const { matches, foodListings, users } = await getCollections();

  // Get all suggested matches for this NGO
  const ngoMatches = await matches
    .find({ ngoId, status: "suggested" })
    .sort({ urgencyScore: -1, matchScore: -1 })
    .toArray();

  const donations = await Promise.all(
    ngoMatches.map(async (match) => {
      const food = await foodListings.findOne({ id: match.foodListingId });
      const donor = food
        ? await users.findOne(
            { id: food.donorId },
            { projection: { passwordHash: 0 } },
          )
        : null;

      if (!food || !donor) {
        return null;
      }

      const urgency = getUrgencyLevel(food.expiryTime);
      const urgencyColor =
        urgency === "high" ? "red" : urgency === "medium" ? "yellow" : "green";

      return {
        id: food.id,
        foodName: food.foodName,
        foodType: food.foodType,
        quantity: food.quantity - food.allocatedQuantity,
        unit: food.unit,
        urgency,
        urgencyColor,
        expiryTime:
          food.expiryTime instanceof Date
            ? food.expiryTime.toISOString()
            : food.expiryTime,
        pickupAddress: food.pickupAddress || undefined,
        distance: match.distance,
        donor: {
          id: donor.id,
          name: donor.name,
          organizationName: donor.organizationName || undefined,
        },
        matchId: match.id,
      };
    }),
  );

  // Filter out nulls and sort by urgency
  const validDonations = donations.filter(Boolean) as IncomingDonation[];
  const urgencyOrder = { high: 0, medium: 1, low: 2 };
  validDonations.sort(
    (a, b) =>
      urgencyOrder[a.urgency as "high" | "medium" | "low"] -
      urgencyOrder[b.urgency as "high" | "medium" | "low"],
  );

  return validDonations;
}

/**
 * Accept a donation and optionally assign a volunteer
 */
export async function acceptAndAssignDonation(
  matchId: number,
  volunteerId?: number,
): Promise<{
  success: boolean;
  delivery?: any;
  error?: string;
}> {
  const { matches, deliveries, foodListings, users, routes } =
    await getCollections();

  const match = await matches.findOne({ id: matchId });
  if (!match) {
    return { success: false, error: "Match not found" };
  }

  // Update match status to accepted
  await matches.updateOne({ id: matchId }, { $set: { status: "accepted" } });

  // Create delivery
  const delivery = {
    id: Math.random(), // Use this for now; would use getNextSequence in real implementation
    matchId,
    foodListingId: match.foodListingId,
    requestId: match.requestId,
    allocatedQuantity: match.allocatedQuantity ?? 0,
    status: volunteerId ? ("assigned" as const) : ("pending" as const),
    volunteerId: volunteerId || null,
    createdAt: new Date(),
  };

  await deliveries.insertOne(delivery);

  // If volunteer assigned, create route
  if (volunteerId) {
    const volunteer = await users.findOne({ id: volunteerId });
    const food = await foodListings.findOne({ id: match.foodListingId });

    if (volunteer && food) {
      const route = {
        id: Math.random(),
        volunteerId,
        deliveryId: delivery.id,
        startLat: volunteer.lat ?? 0,
        startLng: volunteer.lng ?? 0,
        pickupLat: food.pickupLat,
        pickupLng: food.pickupLng,
        status: "active" as const,
        createdAt: new Date(),
      };

      await routes.insertOne(route);
    }
  }

  return { success: true, delivery };
}

/**
 * Get dashboard summary for an NGO
 */
export async function getNGODashboardSummary(ngoId: number) {
  const { matches } = await getCollections();

  const allMatches = await matches.find({ ngoId }).toArray();

  const suggested = allMatches.filter((m) => m.status === "suggested").length;
  const accepted = allMatches.filter((m) => m.status === "accepted").length;
  const rejected = allMatches.filter((m) => m.status === "rejected").length;

  return {
    totalSuggested: suggested,
    totalAccepted: accepted,
    totalRejected: rejected,
    acceptanceRate:
      suggested > 0
        ? ((accepted / (suggested + accepted + rejected)) * 100).toFixed(1)
        : "0",
  };
}

/**
 * Reject a donation (mark match as rejected)
 */
export async function rejectDonation(matchId: number) {
  const { matches } = await getCollections();

  const result = await matches.findOneAndUpdate(
    { id: matchId },
    { $set: { status: "rejected" } },
    { returnDocument: "after" },
  );

  return result;
}

/**
 * Get all deliveries for an NGO (past and current)
 */
export async function getNGODeliveries(ngoId: number) {
  const { deliveries, matches, foodListings } = await getCollections();

  // Get matches for this NGO
  const ngoMatches = await matches.find({ ngoId }).toArray();
  const matchIds = ngoMatches.map((m) => m.id);

  // Get deliveries for these matches
  const ngoDeliveries = await deliveries
    .find({ matchId: { $in: matchIds } })
    .sort({ createdAt: -1 })
    .toArray();

  // Enrich with food details
  const enriched = await Promise.all(
    ngoDeliveries.map(async (delivery) => {
      const food = await foodListings.findOne({
        id: delivery.foodListingId,
      });

      return {
        ...delivery,
        createdAt:
          delivery.createdAt instanceof Date
            ? delivery.createdAt.toISOString()
            : delivery.createdAt,
        food: food
          ? {
              foodName: food.foodName,
              quantity: food.quantity,
              unit: food.unit,
            }
          : null,
      };
    }),
  );

  return enriched;
}
