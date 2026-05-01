import { pgTable, serial, integer, text, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const urgencyEnum = pgEnum("urgency", ["low", "medium", "high"]);

export const foodRequestStatusEnum = pgEnum("food_request_status", [
  "open",
  "partially_filled",
  "fulfilled",
  "cancelled",
]);

export const foodRequestsTable = pgTable("food_requests", {
  id: serial("id").primaryKey(),
  ngoId: integer("ngo_id").notNull().references(() => usersTable.id),
  requiredQuantity: real("required_quantity").notNull(),
  unit: text("unit").notNull(),
  urgency: urgencyEnum("urgency").notNull().default("medium"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  address: text("address"),
  status: foodRequestStatusEnum("status").notNull().default("open"),
  filledQuantity: real("filled_quantity").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFoodRequestSchema = createInsertSchema(foodRequestsTable).omit({
  id: true,
  createdAt: true,
  filledQuantity: true,
  status: true,
});
export type InsertFoodRequest = z.infer<typeof insertFoodRequestSchema>;
export type FoodRequest = typeof foodRequestsTable.$inferSelect;
