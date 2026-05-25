import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const deliveryOrdersTable = pgTable("delivery_orders", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id").notNull(),
  platform: text("platform").notNull(),
  customerName: text("customer_name").notNull(),
  items: text("items"),
  total: real("total").notNull(),
  status: text("status").notNull().default("pending"),
  deliveryTime: integer("delivery_time"),
  distance: real("distance"),
  driverName: text("driver_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDeliveryOrderSchema = createInsertSchema(deliveryOrdersTable).omit({ id: true, createdAt: true });
export type InsertDeliveryOrder = z.infer<typeof insertDeliveryOrderSchema>;
export type DeliveryOrder = typeof deliveryOrdersTable.$inferSelect;
