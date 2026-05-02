import { getCollections } from "@workspace/db";
import { runSmartMatching } from "../lib/matching";

function serializeMatch(match: any, foodListing?: any, request?: any) {
  return {
    ...match,
    createdAt:
      match.createdAt instanceof Date
        ? match.createdAt.toISOString()
        : match.createdAt,
    foodListing: foodListing
      ? {
          ...foodListing,
          expiryTime:
            foodListing.expiryTime instanceof Date
              ? foodListing.expiryTime.toISOString()
              : foodListing.expiryTime,
          createdAt:
            foodListing.createdAt instanceof Date
              ? foodListing.createdAt.toISOString()
              : foodListing.createdAt,
        }
      : null,
    request: request
      ? {
          ...request,
          createdAt:
            request.createdAt instanceof Date
              ? request.createdAt.toISOString()
              : request.createdAt,
        }
      : null,
  };
}

export async function runMatches() {
  const matches = await runSmartMatching();

  const { foodListings, foodRequests } = await getCollections();
  const enriched = await Promise.all(
    matches.map(async (match) => {
      const [foodListing, request] = await Promise.all([
        foodListings.findOne({ id: match.foodListingId }),
        foodRequests.findOne({ id: match.requestId }),
      ]);

      return serializeMatch(match, foodListing ?? undefined, request ?? undefined);
    }),
  );

  return {
    matches: enriched,
    deliveriesCreated: matches.length,
    message: `Smart matching complete. ${matches.length} matches created.`,
  };
}

export async function listMatches() {
  const { matches, foodListings, foodRequests } = await getCollections();
  const records = await matches.find().sort({ createdAt: -1 }).toArray();

  const populated = await Promise.all(
    records.map(async (match) => {
      const [foodListing, request] = await Promise.all([
        foodListings.findOne({ id: match.foodListingId }),
        foodRequests.findOne({ id: match.requestId }),
      ]);

      return serializeMatch(match, foodListing ?? undefined, request ?? undefined);
    }),
  );

  return populated;
}