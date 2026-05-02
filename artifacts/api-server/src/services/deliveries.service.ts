import { getCollections, getNextSequence } from "@workspace/db";
import {
  CreateDeliveryBody,
  ListDeliveriesQueryParams,
  UpdateDeliveryStatusBody,
} from "@workspace/api-zod";
import { serializeUser } from "../utils/serializers";

function serializeDelivery(
  delivery: any,
  foodListing?: any,
  request?: any,
  volunteer?: any,
) {
  return {
    ...delivery,
    createdAt:
      delivery.createdAt instanceof Date
        ? delivery.createdAt.toISOString()
        : delivery.createdAt,
    deliveredAt:
      delivery.deliveredAt instanceof Date
        ? delivery.deliveredAt.toISOString()
        : delivery.deliveredAt,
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
    volunteer: volunteer ? serializeUser(volunteer) : null,
  };
}

export async function listDeliveries(query: unknown) {
  const parsed = ListDeliveriesQueryParams.safeParse(query);
  const filters = parsed.success ? parsed.data : {};

  const { deliveries, foodListings, foodRequests, users } =
    await getCollections();
  const criteria: Record<string, unknown> = {};
  if (filters.status) criteria.status = filters.status;
  if (filters.volunteerId) criteria.volunteerId = filters.volunteerId;

  const records = await deliveries
    .find(criteria)
    .sort({ createdAt: -1 })
    .toArray();
  const populated = await Promise.all(
    records.map(async (delivery) => {
      const [foodListing, request, volunteer] = await Promise.all([
        foodListings.findOne({ id: delivery.foodListingId }),
        foodRequests.findOne({ id: delivery.requestId }),
        delivery.volunteerId
          ? users.findOne(
              { id: delivery.volunteerId },
              { projection: { passwordHash: 0 } },
            )
          : Promise.resolve(null),
      ]);

      return serializeDelivery(
        delivery,
        foodListing ?? undefined,
        request ?? undefined,
        volunteer ?? undefined,
      );
    }),
  );

  return populated;
}

export async function createDelivery(input: unknown) {
  const parsed = CreateDeliveryBody.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: "Invalid input",
      details: parsed.error,
    };
  }

  const data = parsed.data;
  const { deliveries } = await getCollections();
  const delivery = {
    id: await getNextSequence("deliveries"),
    foodListingId: data.foodListingId,
    requestId: data.requestId,
    volunteerId: data.volunteerId ?? null,
    allocatedQuantity: data.allocatedQuantity,
    notes: data.notes ?? null,
    status: "pending" as const,
    createdAt: new Date(),
    deliveredAt: null,
  };

  await deliveries.insertOne(delivery);
  return { ok: true as const, delivery: serializeDelivery(delivery) };
}

export async function getDeliveryById(id: number) {
  const { deliveries, foodListings, foodRequests, users } =
    await getCollections();
  const delivery = await deliveries.findOne({ id });

  if (!delivery) {
    return null;
  }

  const [foodListing, request, volunteer] = await Promise.all([
    foodListings.findOne({ id: delivery.foodListingId }),
    foodRequests.findOne({ id: delivery.requestId }),
    delivery.volunteerId
      ? users.findOne(
          { id: delivery.volunteerId },
          { projection: { passwordHash: 0 } },
        )
      : Promise.resolve(null),
  ]);

  return serializeDelivery(
    delivery,
    foodListing ?? undefined,
    request ?? undefined,
    volunteer ?? undefined,
  );
}

export async function updateDeliveryStatus(id: number, input: unknown) {
  const parsed = UpdateDeliveryStatusBody.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Invalid input" };
  }

  if (
    parsed.data.status === "assigned" &&
    parsed.data.volunteerId === undefined
  ) {
    return { ok: false as const, status: 400, error: "Volunteer is required" };
  }

  const updates: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.status === "delivered") {
    updates.deliveredAt = new Date();
  }

  const { deliveries } = await getCollections();
  const filter: Record<string, unknown> = { id };

  if (parsed.data.status === "assigned") {
    filter.status = "pending";
    filter.volunteerId = null;
    updates.volunteerId = parsed.data.volunteerId;
  } else if (parsed.data.volunteerId !== undefined) {
    filter.volunteerId = parsed.data.volunteerId;
  }

  const delivery = await deliveries.findOneAndUpdate(
    filter,
    { $set: updates },
    { returnDocument: "after" },
  );

  if (!delivery) {
    return {
      ok: false as const,
      status: 409,
      error:
        parsed.data.status === "assigned"
          ? "Delivery already claimed"
          : "Delivery cannot be updated",
    };
  }

  return serializeDelivery(delivery);
}
