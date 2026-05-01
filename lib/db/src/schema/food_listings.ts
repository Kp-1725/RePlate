import { pgTable, serial, integer, text, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const foodListingStatusEnum = pgEnum("food_listing_status", [
  "available",
  "partially_allocated",
  "fully_allocated",
  "expired",
]);

export const foodListingsTable = pgTable("food_listings", {
  id: serial("id").primaryKey(),
  donorId: integer("donor_id").notNull().references(() => usersTable.id),
  foodName: text("food_name").notNull(),
  foodType: text("food_type").notNull(),
  quantity: real("quantity").notNull(),
  unit: text("unit").notNull(),
  expiryTime: timestamp("expiry_time").notNull(),
  pickupLat: real("pickup_lat").notNull(),
  pickupLng: real("pickup_lng").notNull(),
  pickupAddress: text("pickup_address"),
  imageUrl: text("image_url"),
  status: foodListingStatusEnum("status").notNull().default("available"),
  allocatedQuantity: real("allocated_quantity").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFoodListingSchema = createInsertSchema(foodListingsTable).omit({
  id: true,
  createdAt: true,
  allocatedQuantity: true,
  status: true,
});
export type InsertFoodListing = z.infer<typeof insertFoodListingSchema>;
export type FoodListing = typeof foodListingsTable.$inferSelect;
