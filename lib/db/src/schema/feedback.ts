import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const feedbackTable = pgTable("feedback", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id").notNull(),
  customerName: text("customer_name").notNull(),
  rating: real("rating").notNull(),
  comment: text("comment").notNull(),
  sentiment: text("sentiment").notNull().default("neutral"),
  category: text("category"),
  source: text("source").default("direct"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const loyaltyCustomersTable = pgTable("loyalty_customers", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  visitCount: integer("visit_count").notNull().default(1),
  totalSpent: real("total_spent").notNull().default(0),
  loyaltyTier: text("loyalty_tier").notNull().default("bronze"),
  favoriteDish: text("favorite_dish"),
  lastVisit: text("last_visit"),
  birthday: text("birthday"),
  points: integer("points").notNull().default(0),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFeedbackSchema = createInsertSchema(feedbackTable).omit({ id: true, createdAt: true });
export const insertLoyaltyCustomerSchema = createInsertSchema(loyaltyCustomersTable).omit({ id: true, createdAt: true });
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedbackTable.$inferSelect;
export type LoyaltyCustomer = typeof loyaltyCustomersTable.$inferSelect;
