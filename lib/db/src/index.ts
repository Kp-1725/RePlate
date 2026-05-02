import { MongoClient, type Collection, type Db } from "mongodb";
import type {
  CounterDocument,
  DeliveryDocument,
  FoodListingDocument,
  FoodRequestDocument,
  MatchDocument,
  RouteAssignmentDocument,
  RouteDocument,
  UserDocument,
} from "./schema";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error(
    "MONGODB_URI must be set. Did you forget to provision MongoDB?",
  );
}

declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

const client = new MongoClient(mongoUri);
const clientPromise = globalThis.__mongoClientPromise ?? client.connect();

if (!globalThis.__mongoClientPromise) {
  globalThis.__mongoClientPromise = clientPromise;
}

export const databaseName = process.env.MONGODB_DB_NAME ?? "replate";

export async function getDb(): Promise<Db> {
  const connectedClient = await clientPromise;
  return connectedClient.db(databaseName);
}

export async function getCollections() {
  const db = await getDb();
  return {
    users: db.collection<UserDocument>("users"),
    foodListings: db.collection<FoodListingDocument>("food_listings"),
    foodRequests: db.collection<FoodRequestDocument>("food_requests"),
    deliveries: db.collection<DeliveryDocument>("deliveries"),
    matches: db.collection<MatchDocument>("matches"),
    routes: db.collection<RouteDocument>("routes"),
    routeAssignments:
      db.collection<RouteAssignmentDocument>("route_assignments"),
    counters: db.collection<CounterDocument>("counters"),
  };
}

export async function getNextSequence(name: string): Promise<number> {
  const { counters } = await getCollections();

  try {
    await counters.findOneAndUpdate(
      { _id: name },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: "after" },
    );

    const updated = await counters.findOne({ _id: name });
    return typeof updated?.seq === "number" ? updated.seq : 1;
  } catch (err: any) {
    // If there's a conflict because the `seq` path is not a number (corrupted document),
    // attempt to repair the document and retry once.
    const doc = await counters.findOne({ _id: name });

    if (doc && typeof doc.seq !== "number") {
      // Try to coerce to a number, fallback to 0
      const coerced = Number(doc.seq);
      await counters.updateOne(
        { _id: name },
        { $set: { seq: Number.isFinite(coerced) ? coerced : 0 } },
      );

      await counters.findOneAndUpdate(
        { _id: name },
        { $inc: { seq: 1 } },
        { upsert: true, returnDocument: "after" },
      );

      const updated = await counters.findOne({ _id: name });
      return typeof updated?.seq === "number" ? updated.seq : 1;
    }

    // If we can't repair, rethrow the original error to be handled upstream.
    throw err;
  }
}

export async function ensureIndexes(): Promise<void> {
  const { users } = await getCollections();
  await users.createIndex({ email: 1 }, { unique: true });
}

export type {
  Collection,
  CounterDocument,
  DeliveryDocument,
  FoodListingDocument,
  FoodRequestDocument,
  MatchDocument,
  RouteAssignmentDocument,
  UserDocument,
};
