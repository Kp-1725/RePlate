import { pgTable, serial, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { foodListingsTable } from "./food_listings";
import { foodRequestsTable } from "./food_requests";

export const matchStatusEnum = pgEnum("match_status", ["suggested", "accepted", "rejected"]);

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  foodListingId: integer("food_listing_id").notNull().references(() => foodListingsTable.id),
  requestId: integer("request_id").notNull().references(() => foodRequestsTable.id),
  score: real("score").notNull(),
  distance: real("distance").notNull(),
  expiryUrgency: real("expiry_urgency").notNull(),
  allocatedQuantity: real("allocated_quantity").notNull(),
  status: matchStatusEnum("status").notNull().default("suggested"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMatchSchema = createInsertSchema(matchesTable).omit({
  id: true,
  createdAt: true,
  status: true,
});
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
