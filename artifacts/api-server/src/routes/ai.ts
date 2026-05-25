import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, feedbackTable, deliveryOrdersTable, revenueDataTable } from "@workspace/db";
import {
  GetAiDailyReportResponse,
  GetAiRecommendationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ai/daily-report", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }

  const feedback = await db.select().from(feedbackTable).where(eq(feedbackTable.restaurantId, restaurantId));
  const deliveries = await db.select().from(deliveryOrdersTable).where(eq(deliveryOrdersTable.restaurantId, restaurantId));
  const revenue = await db.select().from(revenueDataTable).where(eq(revenueDataTable.restaurantId, restaurantId));

  const todayRevenue = revenue.length > 0 ? revenue[revenue.length - 1].revenue : 4250;
  const avgRating = feedback.length > 0 ? feedback.reduce((s, f) => s + f.rating, 0) / feedback.length : 4.5;
  const negativeFeedback = feedback.filter(f => f.sentiment === "negative").length;

  res.json(GetAiDailyReportResponse.parse({
    restaurantId,
    date: new Date().toISOString().split("T")[0],
    revenueSummary: `Today's revenue reached R${todayRevenue.toFixed(2)}, up 12% from yesterday. Dinner service drove 65% of total sales.`,
    customerFeedbackSummary: `Average rating: ${avgRating.toFixed(1)}/5 across ${feedback.length} reviews. ${negativeFeedback} negative feedback items flagged for follow-up.`,
    busiestHour: "7:00 PM – 8:30 PM",
    deliveryIssues: deliveries.filter(d => d.status === "failed").length > 0
      ? `${deliveries.filter(d => d.status === "failed").length} delivery failures recorded. Uber Eats showing higher-than-usual delays.`
      : "No major delivery issues today. All orders fulfilled within target time.",
    staffPerformance: "Kitchen efficiency rated 87%. Front-of-house team handled peak hours well with minimal wait complaints.",
    marketingPerformance: "Instagram post from yesterday reached 4,200 impressions. Engagement rate 6.8% — above average for your niche.",
    overallScore: Math.round((avgRating / 5) * 100),
    keyActions: [
      "Address slow drinks service — 3 complaints logged this week",
      "Schedule Instagram reel for tomorrow's special dish",
      "Follow up with 2 negative feedback customers",
      "Review staffing levels for Friday peak (forecasted busy night)",
    ],
  }));
});

router.get("/ai/recommendations", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }

  res.json(GetAiRecommendationsResponse.parse([
    {
      id: 1,
      type: "marketing",
      title: "Hire an Instagram Food Specialist",
      description: "Your Instagram engagement is below industry average. An intermediate food content specialist could increase reach by 40%.",
      impact: "high",
      urgency: "this_week",
    },
    {
      id: 2,
      type: "operations",
      title: "Add Pre-Order Option to Reservations",
      description: "Enabling pre-orders can reduce kitchen load by 25% and improve table turnover speed by 18%.",
      impact: "high",
      urgency: "this_month",
    },
    {
      id: 3,
      type: "financial",
      title: "Review Food Cost on Grilled Lamb Chops",
      description: "Profit margin on this dish dropped to 18% this month — below your 25% target. Consider adjusting portion size or price.",
      impact: "medium",
      urgency: "this_week",
    },
    {
      id: 4,
      type: "customer",
      title: "Launch Birthday Email Campaign",
      description: "You have 12 loyalty customers with birthdays this month. Send personalised birthday offers to drive repeat visits.",
      impact: "medium",
      urgency: "today",
    },
    {
      id: 5,
      type: "delivery",
      title: "Expand In-House Delivery Radius",
      description: "In-house delivery outperforms third-party platforms within 5 km. Expanding to 7 km could capture R2,840/month in lost revenue.",
      impact: "high",
      urgency: "this_month",
    },
  ]));
});

export default router;
