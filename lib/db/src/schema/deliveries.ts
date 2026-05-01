import { pgTable, serial, integer, real, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { foodListingsTable } from "./food_listings";
import { foodRequestsTable } from "./food_requests";

export const deliveryStatusEnum = pgEnum("delivery_status", [
  "pending",
  "assigned",
  "picked",
  "in_transit",
  "delivered",
]);

export const deliveriesTable = pgTable("deliveries", {
  id: serial("id").primaryKey(),
  foodListingId: integer("food_listing_id").notNull().references(() => foodListingsTable.id),
  requestId: integer("request_id").notNull().references(() => foodRequestsTable.id),
  volunteerId: integer("volunteer_id").references(() => usersTable.id),
  allocatedQuantity: real("allocated_quantity").notNull(),
  status: deliveryStatusEnum("status").notNull().default("pending"),
  estimatedDistance: real("estimated_distance"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  deliveredAt: timestamp("delivered_at"),
});

export const insertDeliverySchema = createInsertSchema(deliveriesTable).omit({
  id: true,
  createdAt: true,
  deliveredAt: true,
  status: true,
});
export type InsertDelivery = z.infer<typeof insertDeliverySchema>;
export type Delivery = typeof deliveriesTable.$inferSelect;
