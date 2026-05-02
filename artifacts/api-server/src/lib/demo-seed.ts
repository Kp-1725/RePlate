import bcrypt from "bcryptjs";
import { getCollections, getNextSequence } from "@workspace/db";

async function createOrFindUser(opts: {
  email: string;
  name: string;
  password: string;
  role: "admin" | "ngo" | "donor" | "volunteer";
  organizationName?: string | null;
  lat?: number | null;
  lng?: number | null;
}) {
  const { users } = await getCollections();
  const existing = await users.findOne({ email: opts.email });
  if (existing) return existing;

  const user = {
    id: await getNextSequence("users"),
    name: opts.name,
    email: opts.email,
    passwordHash: await bcrypt.hash(opts.password, 10),
    role: opts.role,
    organizationName: opts.organizationName ?? null,
    lat: opts.lat ?? null,
    lng: opts.lng ?? null,
    createdAt: new Date(),
  };

  await users.insertOne(user);
  return user;
}

export async function seedDemoDataIfEmpty() {
  const { users, foodListings, foodRequests, matches } = await getCollections();

  const admin = await createOrFindUser({
    email: "admin@replate.local",
    name: "Platform Admin",
    password: "Password123!",
    role: "admin",
    organizationName: "RePlate Admin",
  });

  const ngo = await createOrFindUser({
    email: "ngo@replate.local",
    name: "Helping Hands NGO",
    password: "Password123!",
    role: "ngo",
    organizationName: "Helping Hands",
    lat: 40.7128,
    lng: -74.006,
  });

  const donor = await createOrFindUser({
    email: "donor@replate.local",
    name: "Fresh Foods Donor",
    password: "Password123!",
    role: "donor",
    organizationName: "Fresh Foods Kitchen",
    lat: 40.73061,
    lng: -73.935242,
  });

  const volunteer = await createOrFindUser({
    email: "volunteer@replate.local",
    name: "Delivery Volunteer",
    password: "Password123!",
    role: "volunteer",
    lat: 40.732,
    lng: -73.995,
  });

  const existingListing = await foodListings.findOne({
    donorId: donor.id,
    foodName: "Fresh Salad Packs",
  });

  const foodListing = existingListing
    ? existingListing
    : await (async () => {
        const id = await getNextSequence("food_listings");
        const listing = {
          id,
          donorId: donor.id,
          foodName: "Fresh Salad Packs",
          foodType: "Prepared",
          quantity: 20,
          unit: "meals",
          expiryTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
          pickupLat: 40.73061,
          pickupLng: -73.935242,
          pickupAddress: "Fresh Foods Kitchen, East Village",
          imageUrl: null,
          status: "available" as const,
          allocatedQuantity: 0,
          notes: "Ready for urgent delivery",
          createdAt: new Date(),
        };
        await foodListings.insertOne(listing);
        return listing;
      })();

  const existingRequest = await foodRequests.findOne({
    ngoId: ngo.id,
    requiredQuantity: 20,
  });

  const foodRequest = existingRequest
    ? existingRequest
    : await (async () => {
        const id = await getNextSequence("food_requests");
        const request = {
          id,
          ngoId: ngo.id,
          requiredQuantity: 20,
          unit: "meals",
          urgency: "high" as const,
          lat: 40.7128,
          lng: -74.006,
          address: "Helping Hands Shelter, Downtown",
          status: "open" as const,
          filledQuantity: 0,
          notes: "Urgent evening meal demand",
          createdAt: new Date(),
        };
        await foodRequests.insertOne(request);
        return request;
      })();

  const existingMatch = await matches.findOne({
    foodListingId: foodListing.id,
    requestId: foodRequest.id,
  });

  if (!existingMatch) {
    const match = {
      id: await getNextSequence("matches"),
      foodListingId: foodListing.id,
      requestId: foodRequest.id,
      donorId: donor.id,
      ngoId: ngo.id,
      distance: 2.1,
      urgencyScore: 80,
      matchScore: 76,
      expiryUrgency: 80,
      allocatedQuantity: 20,
      status: "suggested" as const,
      createdAt: new Date(),
    };
    await matches.insertOne(match as any);
  }

  console.log(
    "Demo live data seeded: admin, ngo, donor, volunteer, listing, request, match.",
  );
  console.log("NGO login: ngo@replate.local / Password123!");
}
