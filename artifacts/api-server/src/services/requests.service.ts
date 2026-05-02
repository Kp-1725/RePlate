import { getCollections, getNextSequence } from "@workspace/db";
import {
  CreateRequestBody,
  ListRequestsQueryParams,
  UpdateRequestBody,
} from "@workspace/api-zod";
import { serializeUser } from "../utils/serializers";

function serializeRequest(request: any, ngo?: any) {
  return {
    ...request,
    createdAt:
      request.createdAt instanceof Date
        ? request.createdAt.toISOString()
        : request.createdAt,
    ngo: ngo ? serializeUser(ngo) : null,
  };
}

export async function listRequests(query: unknown) {
  const parsed = ListRequestsQueryParams.safeParse(query);
  const filters = parsed.success ? parsed.data : {};

  const { foodRequests, users } = await getCollections();
  const criteria: Record<string, unknown> = {};
  if (filters.urgency) criteria.urgency = filters.urgency;
  if (filters.status) criteria.status = filters.status;

  const requests = await foodRequests.find(criteria).sort({ createdAt: -1 }).toArray();
  const populated = await Promise.all(
    requests.map(async (request) => {
      const ngo = await users.findOne(
        { id: request.ngoId },
        { projection: { passwordHash: 0 } },
      );
      return serializeRequest(request, ngo ?? undefined);
    }),
  );

  return populated;
}

export async function createRequest(input: unknown, ngoId: number) {
  const parsed = CreateRequestBody.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Invalid input", details: parsed.error };
  }

  const data = parsed.data;
  const { foodRequests, users } = await getCollections();
  const request = {
    id: await getNextSequence("food_requests"),
    ngoId,
    requiredQuantity: data.requiredQuantity,
    unit: data.unit,
    urgency: data.urgency,
    lat: data.lat,
    lng: data.lng,
    address: data.address ?? null,
    notes: data.notes ?? null,
    status: "open" as const,
    filledQuantity: 0,
    createdAt: new Date(),
  };

  await foodRequests.insertOne(request);

  const ngo = await users.findOne({ id: ngoId }, { projection: { passwordHash: 0 } });
  return { ok: true as const, request: serializeRequest(request, ngo ?? undefined) };
}

export async function getRequestById(id: number) {
  const { foodRequests, users } = await getCollections();
  const request = await foodRequests.findOne({ id });

  if (!request) {
    return null;
  }

  const ngo = await users.findOne(
    { id: request.ngoId },
    { projection: { passwordHash: 0 } },
  );

  return serializeRequest(request, ngo ?? undefined);
}

export async function updateRequest(id: number, input: unknown) {
  const parsed = UpdateRequestBody.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Invalid input" };
  }

  const updates: Record<string, unknown> = {};
  const data = parsed.data;
  if (data.requiredQuantity !== undefined) updates.requiredQuantity = data.requiredQuantity;
  if (data.unit !== undefined) updates.unit = data.unit;
  if (data.urgency !== undefined) updates.urgency = data.urgency;
  if (data.address !== undefined) updates.address = data.address;
  if (data.notes !== undefined) updates.notes = data.notes;
  if (data.status !== undefined) updates.status = data.status;

  const { foodRequests, users } = await getCollections();
  const result = await foodRequests.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: "after" },
  );

  if (!result) {
    return null;
  }

  const ngo = await users.findOne(
    { id: result.ngoId },
    { projection: { passwordHash: 0 } },
  );

  return serializeRequest(result, ngo ?? undefined);
}