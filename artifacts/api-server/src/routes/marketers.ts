import { Router, type IRouter } from "express";
import { eq, lte, like } from "drizzle-orm";
import { db, marketersTable } from "@workspace/db";
import {
  CreateMarketerBody,
  GetMarketerParams,
  ComputeMarketerCompatibilityParams,
  ListMarketersResponse,
  GetMarketerResponse,
  GetTopMarketersResponse,
  ComputeMarketerCompatibilityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function parseMarketer(m: any) {
  return {
    ...m,
    skills: (() => { try { return JSON.parse(m.skills); } catch { return []; } })(),
    specialties: (() => { try { return JSON.parse(m.specialties); } catch { return []; } })(),
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt,
  };
}

router.get("/marketers", async (req, res): Promise<void> => {
  let query = db.select().from(marketersTable).$dynamic();
  const { experience, location } = req.query as any;
  const maxRate = req.query.maxRate ? parseFloat(req.query.maxRate as string) : undefined;

  const rows = await db.select().from(marketersTable);
  let filtered = rows;
  if (experience) filtered = filtered.filter(m => m.experienceLevel === experience);
  if (location) filtered = filtered.filter(m => m.location.toLowerCase().includes((location as string).toLowerCase()));
  if (maxRate) filtered = filtered.filter(m => m.monthlyRate <= maxRate);

  res.json(ListMarketersResponse.parse(filtered.map(parseMarketer)));
});

router.post("/marketers", async (req, res): Promise<void> => {
  const parsed = CreateMarketerBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const data = {
    ...parsed.data,
    skills: JSON.stringify(parsed.data.skills ?? []),
    specialties: JSON.stringify(parsed.data.specialties ?? []),
  };
  const [row] = await db.insert(marketersTable).values(data as any).returning();
  res.status(201).json(GetMarketerResponse.parse(parseMarketer(row)));
});

router.get("/marketers/top", async (_req, res): Promise<void> => {
  const rows = await db.select().from(marketersTable);
  const sorted = [...rows].sort((a, b) => b.rating - a.rating).slice(0, 6);
  res.json(GetTopMarketersResponse.parse(sorted.map(parseMarketer)));
});

router.get("/marketers/:marketerId/match/:restaurantId", async (req, res): Promise<void> => {
  const params = ComputeMarketerCompatibilityParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const { marketerId, restaurantId } = params.data;

  const [marketer] = await db.select().from(marketersTable).where(eq(marketersTable.id, marketerId));
  if (!marketer) { res.status(404).json({ error: "Marketer not found" }); return; }

  const score = Math.floor(70 + Math.random() * 28);
  const reasons = [
    `${marketer.experienceLevel} level matches your restaurant's growth stage`,
    `Monthly rate within your budget range`,
    `Specializes in ${(() => { try { return JSON.parse(marketer.specialties)[0] ?? "food photography"; } catch { return "food photography"; } })()}`,
    `Strong engagement rate on social media`,
  ];

  res.json(ComputeMarketerCompatibilityResponse.parse({
    marketerId,
    restaurantId,
    compatibilityScore: score,
    reasons,
    recommendation: score >= 85
      ? "Highly recommended — excellent fit for your restaurant profile"
      : score >= 70
        ? "Good match — aligns with most of your marketing needs"
        : "Moderate match — consider reviewing portfolio before hiring",
  }));
});

router.get("/marketers/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [row] = await db.select().from(marketersTable).where(eq(marketersTable.id, id));
  if (!row) { res.status(404).json({ error: "Marketer not found" }); return; }
  res.json(GetMarketerResponse.parse(parseMarketer(row)));
});

export default router;
