import { getCollections, getNextSequence } from "@workspace/db";
import {
  CreateFoodListingBody,
  ListFoodListingsQueryParams,
  UpdateFoodListingBody,
} from "@workspace/api-zod";
import { serializeUser } from "../utils/serializers";

function serializeListing(listing: any, donor?: any) {
  return {
    ...listing,
    expiryTime:
      listing.expiryTime instanceof Date
        ? listing.expiryTime.toISOString()
        : listing.expiryTime,
    createdAt:
      listing.createdAt instanceof Date
        ? listing.createdAt.toISOString()
        : listing.createdAt,
    donor: donor
      ? serializeUser(donor)
      : null,
  };
}

export async function listFoodListings(query: unknown) {
  const parsed = ListFoodListingsQueryParams.safeParse(query);
  const filters = parsed.success ? parsed.data : {};

  const { foodListings, users } = await getCollections();
  const criteria: Record<string, unknown> = {};
  if (filters.status) criteria.status = filters.status;

  const listings = await foodListings.find(criteria).sort({ createdAt: -1 }).toArray();
  const populated = await Promise.all(
    listings.map(async (listing) => {
      const donor = await users.findOne(
        { id: listing.donorId },
        { projection: { passwordHash: 0 } },
      );
      return serializeListing(listing, donor ?? undefined);
    }),
  );

  return populated;
}

export async function createFoodListing(input: unknown, donorId: number) {
  const parsed = CreateFoodListingBody.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Invalid input", details: parsed.error };
  }

  const data = parsed.data;
  const { foodListings, users } = await getCollections();
  const listing = {
    id: await getNextSequence("food_listings"),
    donorId,
    foodName: data.foodName,
    foodType: data.foodType,
    quantity: data.quantity,
    unit: data.unit,
    expiryTime: new Date(data.expiryTime),
    pickupLat: data.pickupLat,
    pickupLng: data.pickupLng,
    pickupAddress: data.pickupAddress ?? null,
    imageUrl: data.imageUrl ?? null,
    notes: data.notes ?? null,
    status: "available" as const,
    allocatedQuantity: 0,
    createdAt: new Date(),
  };

  await foodListings.insertOne(listing);

  const donor = await users.findOne({ id: donorId }, { projection: { passwordHash: 0 } });
  return { ok: true as const, listing: serializeListing(listing, donor ?? undefined) };
}

export async function getFoodListingById(id: number) {
  const { foodListings, users } = await getCollections();
  const listing = await foodListings.findOne({ id });

  if (!listing) {
    return null;
  }

  const donor = await users.findOne(
    { id: listing.donorId },
    { projection: { passwordHash: 0 } },
  );

  return serializeListing(listing, donor ?? undefined);
}

export async function getExpiringSoonListings() {
  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const { foodListings, users } = await getCollections();
  const listings = await foodListings
    .find({
      expiryTime: { $gte: now, $lte: twoHoursLater },
      status: "available",
    })
    .sort({ expiryTime: 1 })
    .toArray();

  const populated = await Promise.all(
    listings.map(async (listing) => {
      const donor = await users.findOne(
        { id: listing.donorId },
        { projection: { passwordHash: 0 } },
      );
      return serializeListing(listing, donor ?? undefined);
    }),
  );

  return populated;
}

export async function updateFoodListing(id: number, input: unknown) {
  const parsed = UpdateFoodListingBody.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Invalid input" };
  }

  const updates: Record<string, unknown> = {};
  const data = parsed.data;
  if (data.foodName !== undefined) updates.foodName = data.foodName;
  if (data.foodType !== undefined) updates.foodType = data.foodType;
  if (data.quantity !== undefined) updates.quantity = data.quantity;
  if (data.unit !== undefined) updates.unit = data.unit;
  if (data.expiryTime !== undefined) updates.expiryTime = new Date(data.expiryTime);
  if (data.pickupAddress !== undefined) updates.pickupAddress = data.pickupAddress;
  if (data.notes !== undefined) updates.notes = data.notes;
  if (data.status !== undefined) updates.status = data.status;

  const { foodListings, users } = await getCollections();
  const result = await foodListings.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: "after" },
  );

  if (!result) {
    return null;
  }

  const donor = await users.findOne(
    { id: result.donorId },
    { projection: { passwordHash: 0 } },
  );

  return serializeListing(result, donor ?? undefined);
}

export async function deleteFoodListing(id: number) {
  const { foodListings } = await getCollections();
  await foodListings.deleteOne({ id });
}