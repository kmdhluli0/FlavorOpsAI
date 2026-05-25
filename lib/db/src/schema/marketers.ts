import { pgTable, text, serial, timestamp, real, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const marketersTable = pgTable("marketers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age"),
  location: text("location").notNull(),
  experienceLevel: text("experience_level").notNull(),
  bio: text("bio"),
  monthlyRate: real("monthly_rate").notNull(),
  skills: text("skills").notNull().default("[]"),
  portfolioUrl: text("portfolio_url"),
  avatarUrl: text("avatar_url"),
  rating: real("rating").notNull().default(4.0),
  reviewCount: integer("review_count").notNull().default(0),
  available: boolean("available").notNull().default(true),
  instagramFollowers: integer("instagram_followers"),
  tiktokFollowers: integer("tiktok_followers"),
  specialties: text("specialties").notNull().default("[]"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMarketerSchema = createInsertSchema(marketersTable).omit({ id: true, createdAt: true });
export type InsertMarketer = z.infer<typeof insertMarketerSchema>;
export type Marketer = typeof marketersTable.$inferSelect;
