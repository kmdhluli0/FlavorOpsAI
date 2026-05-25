import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const restaurantsTable = pgTable("restaurants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  cuisineType: text("cuisine_type").notNull(),
  location: text("location").notNull(),
  phone: text("phone"),
  email: text("email"),
  imageUrl: text("image_url"),
  plan: text("plan").notNull().default("starter"),
  monthlyRevenue: real("monthly_revenue"),
  totalSeats: integer("total_seats"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRestaurantSchema = createInsertSchema(restaurantsTable).omit({ id: true, createdAt: true });
export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type Restaurant = typeof restaurantsTable.$inferSelect;
