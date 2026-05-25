import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, restaurantsTable, feedbackTable, reservationsTable, deliveryOrdersTable, loyaltyCustomersTable } from "@workspace/db";
import {
  CreateRestaurantBody,
  GetRestaurantParams,
  GetRestaurantDashboardParams,
  ListRestaurantsResponse,
  GetRestaurantResponse,
  GetRestaurantDashboardResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/restaurants", async (_req, res): Promise<void> => {
  const rows = await db.select().from(restaurantsTable).orderBy(restaurantsTable.createdAt);
  res.json(ListRestaurantsResponse.parse(rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() }))));
});

router.post("/restaurants", async (req, res): Promise<void> => {
  const parsed = CreateRestaurantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.insert(restaurantsTable).values(parsed.data).returning();
  res.status(201).json(GetRestaurantResponse.parse({ ...row, createdAt: row.createdAt.toISOString() }));
});

router.get("/restaurants/:id", async (req, res): Promise<void> => {
  const params = GetRestaurantParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(restaurantsTable).where(eq(restaurantsTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Restaurant not found" }); return; }
  res.json(GetRestaurantResponse.parse({ ...row, createdAt: row.createdAt.toISOString() }));
});

router.get("/restaurants/:id/dashboard", async (req, res): Promise<void> => {
  const params = GetRestaurantDashboardParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const id = params.data.id;

  const [restaurant] = await db.select().from(restaurantsTable).where(eq(restaurantsTable.id, id));
  if (!restaurant) { res.status(404).json({ error: "Restaurant not found" }); return; }

  const today = new Date().toISOString().split("T")[0];
  const allFeedback = await db.select().from(feedbackTable).where(eq(feedbackTable.restaurantId, id));
  const pendingRes = await db.select().from(reservationsTable)
    .where(eq(reservationsTable.restaurantId, id));
  const activeDeliveries = await db.select().from(deliveryOrdersTable)
    .where(eq(deliveryOrdersTable.restaurantId, id));
  const loyaltyMembers = await db.select().from(loyaltyCustomersTable)
    .where(eq(loyaltyCustomersTable.restaurantId, id));

  const avgRating = allFeedback.length > 0
    ? allFeedback.reduce((s, f) => s + f.rating, 0) / allFeedback.length
    : 4.5;

  const todayRevenue = (restaurant.monthlyRevenue ?? 45000) / 30;
  const todayCovers = Math.floor(Math.random() * 40) + 60;
  const pendingCount = pendingRes.filter(r => r.date === today && r.status === "confirmed").length;
  const activeCount = activeDeliveries.filter(d => d.status === "in-transit").length;

  res.json(GetRestaurantDashboardResponse.parse({
    restaurantId: id,
    todayRevenue: Math.round(todayRevenue * 100) / 100,
    todayCovers,
    pendingReservations: pendingCount,
    averageRating: Math.round(avgRating * 10) / 10,
    activeDeliveries: activeCount,
    loyaltyMembers: loyaltyMembers.length,
    aiInsight: "Peak hours expected at 7 PM. Consider preparing extra staff for the dinner rush.",
    revenueGrowth: 12.5,
  }));
});

export default router;
