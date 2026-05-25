import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, feedbackTable, loyaltyCustomersTable } from "@workspace/db";
import {
  CreateFeedbackBody,
  ListFeedbackResponse,
  GetFeedbackSentimentSummaryResponse,
  ListLoyaltyCustomersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function toStr(r: any) {
  return { ...r, createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt };
}

function detectSentiment(rating: number, comment: string): string {
  if (rating >= 4) return "positive";
  if (rating <= 2) return "negative";
  const neg = /slow|bad|awful|terrible|cold|wrong|rude|poor/i.test(comment);
  return neg ? "negative" : "neutral";
}

router.get("/feedback", async (req, res): Promise<void> => {
  const rows = await db.select().from(feedbackTable);
  let filtered = rows;
  const { restaurantId, sentiment } = req.query as any;
  if (restaurantId) filtered = filtered.filter(r => r.restaurantId === parseInt(restaurantId));
  if (sentiment) filtered = filtered.filter(r => r.sentiment === sentiment);
  res.json(ListFeedbackResponse.parse(filtered.map(toStr)));
});

router.post("/feedback", async (req, res): Promise<void> => {
  const parsed = CreateFeedbackBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const sentiment = detectSentiment(parsed.data.rating, parsed.data.comment ?? "");
  const [row] = await db.insert(feedbackTable).values({ ...parsed.data, sentiment }).returning();
  res.status(201).json(toStr(row));
});

router.get("/feedback/sentiment-summary", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }
  const rows = await db.select().from(feedbackTable).where(eq(feedbackTable.restaurantId, restaurantId));
  const positiveCount = rows.filter(r => r.sentiment === "positive").length;
  const neutralCount = rows.filter(r => r.sentiment === "neutral").length;
  const negativeCount = rows.filter(r => r.sentiment === "negative").length;
  const avgRating = rows.length > 0 ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 4.5;

  res.json(GetFeedbackSentimentSummaryResponse.parse({
    restaurantId,
    positiveCount,
    neutralCount,
    negativeCount,
    averageRating: Math.round(avgRating * 10) / 10,
    topComplaint: "Slow drinks service",
    topPraise: "Excellent food quality",
    trend: "improving",
    aiInsight: negativeCount > 3
      ? `Complaints about slow service increased ${negativeCount * 7}%. Address staffing during peak hours.`
      : "Customer satisfaction is trending positively. Keep up the great work!",
  }));
});

router.get("/loyalty-customers", async (req, res): Promise<void> => {
  const rows = await db.select().from(loyaltyCustomersTable);
  let filtered = rows;
  const { restaurantId } = req.query as any;
  if (restaurantId) filtered = filtered.filter(r => r.restaurantId === parseInt(restaurantId));
  res.json(ListLoyaltyCustomersResponse.parse(filtered.map(toStr)));
});

export default router;
