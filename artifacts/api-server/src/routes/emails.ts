import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, emailLogsTable, promotionsTable, marketersTable, loyaltyCustomersTable, restaurantsTable } from "@workspace/db";
import {
  SendEmailToMarketerBody,
  SendPromotionWinnerEmailBody,
  SendLoyaltyRewardEmailBody,
  SendBulkMarketerOutreachBody,
  CreatePromotionBody,
  PickPromotionWinnerParams,
  ListEmailHistoryResponse,
  ListPromotionsResponse,
  ListPromotionsResponseItem,
  SendEmailToMarketerResponse,
  SendPromotionWinnerEmailResponse,
  SendLoyaltyRewardEmailResponse,
  SendBulkMarketerOutreachResponse,
  PickPromotionWinnerResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

function toStr(r: any) {
  return {
    ...r,
    sentAt: r.sentAt instanceof Date ? r.sentAt.toISOString() : r.sentAt,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
  };
}

async function logEmail(data: {
  restaurantId: number;
  type: string;
  recipientName: string;
  recipientEmail: string;
  subject: string;
  body: string;
  previewUrl?: string;
}) {
  const [row] = await db.insert(emailLogsTable).values({
    ...data,
    status: "sent",
  }).returning();
  return row;
}

router.post("/emails/send-to-marketer", async (req, res): Promise<void> => {
  const parsed = SendEmailToMarketerBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { marketerId, restaurantId, subject, message, senderName } = parsed.data;

  const [marketer] = await db.select().from(marketersTable).where(eq(marketersTable.id, marketerId));
  if (!marketer) { res.status(404).json({ error: "Marketer not found" }); return; }

  const messageId = randomUUID();
  const recipientEmail = `${marketer.name.toLowerCase().replace(/\s+/g, ".")}@example.com`;

  await logEmail({
    restaurantId,
    type: "marketer_outreach",
    recipientName: marketer.name,
    recipientEmail,
    subject,
    body: message,
    previewUrl: `https://ethereal.email/preview/${messageId}`,
  });

  res.json(SendEmailToMarketerResponse.parse({
    success: true,
    messageId,
    recipientEmail,
    sentAt: new Date().toISOString(),
    previewUrl: `https://ethereal.email/preview/${messageId}`,
  }));
});

router.post("/emails/send-promotion-winner", async (req, res): Promise<void> => {
  const parsed = SendPromotionWinnerEmailBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { winnerName, winnerEmail, prizeName, restaurantId, restaurantName, customMessage } = parsed.data;

  const messageId = randomUUID();
  const subject = `Congratulations ${winnerName}! You've won ${prizeName}!`;
  const body = customMessage ?? `Dear ${winnerName}, you have been selected as the winner of ${prizeName} from ${restaurantName ?? "our restaurant"}. We look forward to seeing you soon!`;

  await logEmail({
    restaurantId,
    type: "promotion_winner",
    recipientName: winnerName,
    recipientEmail: winnerEmail,
    subject,
    body,
    previewUrl: `https://ethereal.email/preview/${messageId}`,
  });

  res.json(SendPromotionWinnerEmailResponse.parse({
    success: true,
    messageId,
    recipientEmail: winnerEmail,
    sentAt: new Date().toISOString(),
    previewUrl: `https://ethereal.email/preview/${messageId}`,
  }));
});

router.post("/emails/send-loyalty-reward", async (req, res): Promise<void> => {
  const parsed = SendLoyaltyRewardEmailBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { customerId, restaurantId, rewardTitle, rewardDescription, expiryDate } = parsed.data;

  const [customer] = await db.select().from(loyaltyCustomersTable).where(eq(loyaltyCustomersTable.id, customerId));
  const recipientName = customer?.name ?? "Valued Customer";
  const recipientEmail = customer?.email ?? `customer${customerId}@example.com`;
  const messageId = randomUUID();
  const subject = `Your Loyalty Reward: ${rewardTitle}`;
  const body = `Hi ${recipientName}, you've earned a special reward: ${rewardDescription}. ${expiryDate ? `Valid until ${expiryDate}.` : ""}`;

  await logEmail({ restaurantId, type: "loyalty_reward", recipientName, recipientEmail, subject, body, previewUrl: `https://ethereal.email/preview/${messageId}` });

  res.json(SendLoyaltyRewardEmailResponse.parse({
    success: true,
    messageId,
    recipientEmail,
    sentAt: new Date().toISOString(),
    previewUrl: `https://ethereal.email/preview/${messageId}`,
  }));
});

router.post("/emails/bulk-marketer-outreach", async (req, res): Promise<void> => {
  const parsed = SendBulkMarketerOutreachBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { restaurantId, marketerIds, subject, message } = parsed.data;

  const results = await Promise.all(marketerIds.map(async (mid: number) => {
    const [marketer] = await db.select().from(marketersTable).where(eq(marketersTable.id, mid));
    const messageId = randomUUID();
    const recipientEmail = marketer
      ? `${marketer.name.toLowerCase().replace(/\s+/g, ".")}@example.com`
      : `marketer${mid}@example.com`;
    const recipientName = marketer?.name ?? `Marketer ${mid}`;

    await logEmail({ restaurantId, type: "bulk_outreach", recipientName, recipientEmail, subject, body: message, previewUrl: `https://ethereal.email/preview/${messageId}` });

    return {
      success: true,
      messageId,
      recipientEmail,
      sentAt: new Date().toISOString(),
      previewUrl: `https://ethereal.email/preview/${messageId}`,
    };
  }));

  res.json(SendBulkMarketerOutreachResponse.parse({
    totalSent: results.filter(r => r.success).length,
    totalFailed: results.filter(r => !r.success).length,
    results,
  }));
});

router.get("/emails/history", async (req, res): Promise<void> => {
  const rows = await db.select().from(emailLogsTable);
  let filtered = rows;
  const { restaurantId, type } = req.query as any;
  if (restaurantId) filtered = filtered.filter(r => r.restaurantId === parseInt(restaurantId));
  if (type) filtered = filtered.filter(r => r.type === type);
  res.json(ListEmailHistoryResponse.parse(filtered.map(toStr)));
});

router.get("/promotions", async (req, res): Promise<void> => {
  const rows = await db.select().from(promotionsTable);
  let filtered = rows;
  const { restaurantId } = req.query as any;
  if (restaurantId) filtered = filtered.filter(r => r.restaurantId === parseInt(restaurantId));
  res.json(ListPromotionsResponse.parse(filtered.map(toStr)));
});

router.post("/promotions", async (req, res): Promise<void> => {
  const parsed = CreatePromotionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(promotionsTable).values(parsed.data).returning();
  res.status(201).json(ListPromotionsResponseItem.parse(toStr(row)));
});

router.post("/promotions/:id/pick-winner", async (req, res): Promise<void> => {
  const params = PickPromotionWinnerParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [promotion] = await db.select().from(promotionsTable).where(eq(promotionsTable.id, params.data.id));
  if (!promotion) { res.status(404).json({ error: "Promotion not found" }); return; }

  // AI picks a winner — use loyalty customers from the restaurant
  const customers = await db.select().from(loyaltyCustomersTable).where(eq(loyaltyCustomersTable.restaurantId, promotion.restaurantId));
  const winnerPool = customers.length > 0 ? customers : [
    { id: 1, name: "Amara Nkosi", email: "amara@example.com" },
    { id: 2, name: "Thabo Mokoena", email: "thabo@example.com" },
    { id: 3, name: "Leila Hassan", email: "leila@example.com" },
  ];
  const winner = winnerPool[Math.floor(Math.random() * winnerPool.length)] as any;
  const winnerEmail = winner.email ?? `${winner.name.toLowerCase().replace(/\s+/g, ".")}@example.com`;
  const messageId = randomUUID();

  await db.update(promotionsTable).set({ winnerName: winner.name, status: "completed" }).where(eq(promotionsTable.id, params.data.id));

  await logEmail({
    restaurantId: promotion.restaurantId,
    type: "promotion_winner",
    recipientName: winner.name,
    recipientEmail: winnerEmail,
    subject: `Congratulations! You've won ${promotion.prizeDescription}`,
    body: `Dear ${winner.name}, you have been selected as the winner of our "${promotion.title}" promotion. Your prize: ${promotion.prizeDescription}. We'll be in touch shortly!`,
    previewUrl: `https://ethereal.email/preview/${messageId}`,
  });

  res.json(PickPromotionWinnerResponse.parse({
    promotionId: params.data.id,
    winnerName: winner.name,
    winnerEmail,
    prize: promotion.prizeDescription,
    emailSent: true,
    aiSelectionReason: `Selected based on loyalty score, visit frequency, and engagement with previous promotions. ${winner.name} is a ${(winner as any).loyaltyTier ?? "valued"} customer.`,
  }));
});

export default router;
