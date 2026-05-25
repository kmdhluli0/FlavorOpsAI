import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, revenueDataTable, menuItemsTable } from "@workspace/db";
import {
  GetRevenueAnalyticsResponse,
  GetMenuPerformanceResponse,
  GetFinancialSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/revenue", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }
  const rows = await db.select().from(revenueDataTable).where(eq(revenueDataTable.restaurantId, restaurantId));
  res.json(GetRevenueAnalyticsResponse.parse(rows.map(r => ({
    date: r.date,
    revenue: r.revenue,
    expenses: r.expenses,
    profit: r.profit,
    covers: r.covers,
  }))));
});

router.get("/analytics/menu-performance", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }
  const rows = await db.select().from(menuItemsTable).where(eq(menuItemsTable.restaurantId, restaurantId));
  res.json(GetMenuPerformanceResponse.parse(rows.map(r => ({
    id: r.id,
    name: r.name,
    category: r.category,
    totalOrders: r.totalOrders,
    revenue: r.revenue,
    profitMargin: r.profitMargin,
    trend: r.trend,
    imageUrl: r.imageUrl,
  }))));
});

router.get("/analytics/financial-summary", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }
  const rows = await db.select().from(revenueDataTable).where(eq(revenueDataTable.restaurantId, restaurantId));
  const weekRows = rows.slice(-7);
  const monthRevenue = rows.reduce((s, r) => s + r.revenue, 0);
  const monthExpenses = rows.reduce((s, r) => s + r.expenses, 0);
  const monthProfit = rows.reduce((s, r) => s + r.profit, 0);
  const profitMargin = monthRevenue > 0 ? (monthProfit / monthRevenue) * 100 : 28.5;

  res.json(GetFinancialSummaryResponse.parse({
    restaurantId,
    monthRevenue: Math.round(monthRevenue * 100) / 100,
    monthExpenses: Math.round(monthExpenses * 100) / 100,
    monthProfit: Math.round(monthProfit * 100) / 100,
    profitMargin: Math.round(profitMargin * 10) / 10,
    topExpenseCategory: "Staff & Labour",
    cashFlowForecast: "Cash flow stable. Expected 8% uptick next week based on event bookings.",
    aiInsight: "Your profit margin is above industry average. Consider investing surplus into Instagram marketing to increase covers by 15%.",
    weeklyRevenue: weekRows.map(r => ({
      date: r.date,
      revenue: r.revenue,
      expenses: r.expenses,
      profit: r.profit,
      covers: r.covers,
    })),
  }));
});

export default router;
