import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, reservationsTable } from "@workspace/db";
import {
  CreateReservationBody,
  GetReservationParams,
  UpdateReservationParams,
  UpdateReservationBody,
  ListReservationsResponse,
  GetReservationResponse,
  UpdateReservationResponse,
  GetUpcomingReservationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function toStr(r: any) {
  return { ...r, createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt };
}

router.get("/reservations", async (req, res): Promise<void> => {
  const rows = await db.select().from(reservationsTable);
  let filtered = rows;
  const { restaurantId, date } = req.query as any;
  if (restaurantId) filtered = filtered.filter(r => r.restaurantId === parseInt(restaurantId));
  if (date) filtered = filtered.filter(r => r.date === date);
  res.json(ListReservationsResponse.parse(filtered.map(toStr)));
});

router.post("/reservations", async (req, res): Promise<void> => {
  const parsed = CreateReservationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(reservationsTable).values(parsed.data).returning();
  res.status(201).json(GetReservationResponse.parse(toStr(row)));
});

router.get("/reservations/upcoming", async (req, res): Promise<void> => {
  const restaurantId = parseInt(req.query.restaurantId as string);
  if (isNaN(restaurantId)) { res.status(400).json({ error: "restaurantId required" }); return; }
  const today = new Date().toISOString().split("T")[0];
  const rows = await db.select().from(reservationsTable)
    .where(and(eq(reservationsTable.restaurantId, restaurantId), eq(reservationsTable.date, today)));
  const upcoming = rows.filter(r => r.status !== "cancelled");
  const totalCovers = upcoming.reduce((s, r) => s + r.partySize, 0);
  res.json(GetUpcomingReservationsResponse.parse({
    restaurantId,
    upcomingReservations: upcoming.map(toStr),
    expectedPeakHour: "19:00",
    kitchenLoad: totalCovers > 50 ? "high" : totalCovers > 25 ? "medium" : "low",
    totalExpectedCovers: totalCovers,
    aiWarning: totalCovers > 60 ? "7 PM is overbooked. Recommend limiting walk-ins." : null,
  }));
});

router.get("/reservations/:id", async (req, res): Promise<void> => {
  const params = GetReservationParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(reservationsTable).where(eq(reservationsTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Reservation not found" }); return; }
  res.json(GetReservationResponse.parse(toStr(row)));
});

router.patch("/reservations/:id", async (req, res): Promise<void> => {
  const params = UpdateReservationParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const body = UpdateReservationBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }
  const [row] = await db.update(reservationsTable).set(body.data)
    .where(eq(reservationsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Reservation not found" }); return; }
  res.json(UpdateReservationResponse.parse(toStr(row)));
});

export default router;
