import { MongoClient } from "mongodb";

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB = process.env.MONGODB_DB_NAME || "replate";

async function main() {
  const client = new MongoClient(MONGO_URI, { maxPoolSize: 5 });
  await client.connect();
  const db = client.db(DB);
  const coll = db.collection("counters");

  console.log("Scanning counters collection...");
  const docs = await coll.find().toArray();
  if (!docs.length) {
    console.log("No documents found in counters.");
    await client.close();
    return;
  }

  for (const doc of docs) {
    const id = doc._id;
    const seq = doc.seq;
    if (typeof seq === "number") {
      console.log(`OK: ${id} -> ${seq}`);
      continue;
    }

    console.log(
      `Repairing ${id}: found seq type=${typeof seq} value=${JSON.stringify(seq)}`,
    );
    const coerced = Number(seq);
    const newSeq = Number.isFinite(coerced) ? Math.floor(coerced) : 0;

    const res = await coll.updateOne(
      { _id: id },
      { $set: { seq: newSeq } },
      { upsert: true },
    );
    console.log(
      `  Updated ${id}: seq -> ${newSeq} (matched=${res.matchedCount}, modified=${res.modifiedCount})`,
    );
  }

  console.log("Done.");
  await client.close();
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
