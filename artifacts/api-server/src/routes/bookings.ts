import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, slotsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const DEMO_USER_ID = 1;

router.get("/", async (req, res) => {
  try {
    const bookings = await db
      .select()
      .from(bookingsTable)
      .where(eq(bookingsTable.userId, DEMO_USER_ID))
      .orderBy(bookingsTable.createdAt);

    res.json(
      bookings.map((b) => ({
        id: String(b.id),
        userId: String(b.userId),
        stationId: String(b.stationId),
        stationName: b.stationName,
        slotId: String(b.slotId),
        scheduledTime: b.scheduledTime,
        duration: b.duration,
        status: b.status,
        chargerType: b.chargerType,
        totalCost: parseFloat(String(b.totalCost)),
        createdAt: b.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error(err, "Error listing bookings");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { stationId, slotId, scheduledTime, duration } = req.body;
    if (!stationId || !slotId || !scheduledTime) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [slot] = await db
      .select()
      .from(slotsTable)
      .where(eq(slotsTable.id, parseInt(slotId)));

    if (!slot) {
      return res.status(404).json({ error: "Slot not found" });
    }

    const pricePerKwh = 8.5;
    const totalCost = pricePerKwh * (duration ?? 1) * 10;

    const [booking] = await db
      .insert(bookingsTable)
      .values({
        userId: DEMO_USER_ID,
        stationId: parseInt(stationId),
        stationName: `Charging Station #${stationId}`,
        slotId: parseInt(slotId),
        scheduledTime,
        duration: duration ?? 1,
        status: "confirmed",
        chargerType: slot.chargerType,
        totalCost: String(totalCost),
        paymentStatus: "pending",
      })
      .returning();

    await db
      .update(slotsTable)
      .set({ status: "booked", currentBookingId: booking.id })
      .where(eq(slotsTable.id, parseInt(slotId)));

    res.status(201).json({
      id: String(booking.id),
      userId: String(booking.userId),
      stationId: String(booking.stationId),
      stationName: booking.stationName,
      slotId: String(booking.slotId),
      scheduledTime: booking.scheduledTime,
      duration: booking.duration,
      status: booking.status,
      chargerType: booking.chargerType,
      totalCost: parseFloat(String(booking.totalCost)),
      createdAt: booking.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Error creating booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/cancel", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [booking] = await db
      .update(bookingsTable)
      .set({ status: "cancelled" })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    await db
      .update(slotsTable)
      .set({ status: "available", currentBookingId: null })
      .where(eq(slotsTable.id, booking.slotId));

    res.json({
      id: String(booking.id),
      userId: String(booking.userId),
      stationId: String(booking.stationId),
      stationName: booking.stationName,
      slotId: String(booking.slotId),
      scheduledTime: booking.scheduledTime,
      duration: booking.duration,
      status: booking.status,
      chargerType: booking.chargerType,
      totalCost: parseFloat(String(booking.totalCost)),
      createdAt: booking.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err, "Error cancelling booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
