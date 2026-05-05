import { Router } from "express";
import { db } from "@workspace/db";
import { stationsTable, slotsTable } from "@workspace/db";
import { eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

router.get("/nearby", async (req, res) => {
  try {
    const { lat, lng, radius = "10", chargerType } = req.query;
    let query = db.select().from(stationsTable);
    const stations = await query;

    const userLat = parseFloat(lat as string) || 19.076;
    const userLng = parseFloat(lng as string) || 72.877;
    const radiusKm = parseFloat(radius as string) || 10;

    const nearby = stations
      .filter((s) => {
        const dLat = (parseFloat(String(s.lat)) - userLat) * 111;
        const dLng = (parseFloat(String(s.lng)) - userLng) * 111 * Math.cos((userLat * Math.PI) / 180);
        const dist = Math.sqrt(dLat * dLat + dLng * dLng);
        return dist <= radiusKm;
      })
      .filter((s) => {
        if (!chargerType) return true;
        return (s.chargerTypes as string[]).includes(chargerType as string);
      })
      .map((s) => ({
        id: String(s.id),
        name: s.name,
        address: s.address,
        city: s.city,
        lat: parseFloat(String(s.lat)),
        lng: parseFloat(String(s.lng)),
        chargerTypes: s.chargerTypes,
        totalSlots: s.totalSlots,
        availableSlots: s.totalSlots,
        pricePerUnit: parseFloat(String(s.pricePerUnit)),
        rating: parseFloat(String(s.rating)),
        operatingHours: s.operatingHours,
        status: s.status,
      }));

    res.json(nearby);
  } catch (err) {
    req.log.error(err, "Error fetching nearby stations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const stations = await db.select().from(stationsTable);
    const active = stations.filter((s) => s.status === "active");
    const totalSlots = stations.reduce((acc, s) => acc + s.totalSlots, 0);
    const cities = new Set(stations.map((s) => s.city)).size;

    res.json({
      totalStations: stations.length,
      totalSlots,
      availableNow: Math.floor(totalSlots * 0.6),
      citiesCovered: cities,
      totalEVsServed: stations.length * 42,
    });
  } catch (err) {
    req.log.error(err, "Error fetching summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { city, chargerType } = req.query;
    let stations = await db.select().from(stationsTable);

    if (city) {
      stations = stations.filter((s) =>
        s.city.toLowerCase().includes((city as string).toLowerCase())
      );
    }
    if (chargerType) {
      stations = stations.filter((s) =>
        (s.chargerTypes as string[]).includes(chargerType as string)
      );
    }

    const result = stations.map((s) => ({
      id: String(s.id),
      name: s.name,
      address: s.address,
      city: s.city,
      lat: parseFloat(String(s.lat)),
      lng: parseFloat(String(s.lng)),
      chargerTypes: s.chargerTypes,
      totalSlots: s.totalSlots,
      availableSlots: s.totalSlots,
      pricePerUnit: parseFloat(String(s.pricePerUnit)),
      rating: parseFloat(String(s.rating)),
      operatingHours: s.operatingHours,
      status: s.status,
    }));

    res.json(result);
  } catch (err) {
    req.log.error(err, "Error listing stations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [station] = await db.select().from(stationsTable).where(eq(stationsTable.id, id));
    if (!station) return res.status(404).json({ error: "Station not found" });

    const slots = await db.select().from(slotsTable).where(eq(slotsTable.stationId, id));

    res.json({
      id: String(station.id),
      name: station.name,
      address: station.address,
      city: station.city,
      lat: parseFloat(String(station.lat)),
      lng: parseFloat(String(station.lng)),
      chargerTypes: station.chargerTypes,
      totalSlots: station.totalSlots,
      availableSlots: slots.filter((s) => s.status === "available").length,
      pricePerUnit: parseFloat(String(station.pricePerUnit)),
      rating: parseFloat(String(station.rating)),
      operatingHours: station.operatingHours,
      status: station.status,
      slots: slots.map((s) => ({
        id: String(s.id),
        stationId: String(s.stationId),
        slotNumber: s.slotNumber,
        status: s.status,
        chargerType: s.chargerType,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
      reviews: [
        { id: "r1", userId: "u1", userName: "Arjun K.", rating: 5, comment: "Excellent station, very fast charging!", createdAt: new Date().toISOString() },
        { id: "r2", userId: "u2", userName: "Priya M.", rating: 4, comment: "Good location, slots available most times.", createdAt: new Date().toISOString() },
      ],
    });
  } catch (err) {
    req.log.error(err, "Error fetching station");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id/slots", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const slots = await db.select().from(slotsTable).where(eq(slotsTable.stationId, id));

    res.json(
      slots.map((s) => ({
        id: String(s.id),
        stationId: String(s.stationId),
        slotNumber: s.slotNumber,
        status: s.status,
        chargerType: s.chargerType,
        startTime: s.startTime,
        endTime: s.endTime,
      }))
    );
  } catch (err) {
    req.log.error(err, "Error fetching slots");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    const [station] = await db
      .insert(stationsTable)
      .values({
        name: body.name,
        address: body.address,
        city: body.city,
        lat: String(body.lat),
        lng: String(body.lng),
        chargerTypes: body.chargerTypes ?? ["AC"],
        totalSlots: body.totalSlots ?? 4,
        pricePerUnit: String(body.pricePerUnit ?? 8),
        operatingHours: body.operatingHours ?? "24/7",
        rating: "4.5",
        status: "active",
      })
      .returning();

    res.status(201).json({
      id: String(station.id),
      name: station.name,
      address: station.address,
      city: station.city,
      lat: parseFloat(String(station.lat)),
      lng: parseFloat(String(station.lng)),
      chargerTypes: station.chargerTypes,
      totalSlots: station.totalSlots,
      availableSlots: station.totalSlots,
      pricePerUnit: parseFloat(String(station.pricePerUnit)),
      rating: parseFloat(String(station.rating)),
      operatingHours: station.operatingHours,
      status: station.status,
    });
  } catch (err) {
    req.log.error(err, "Error creating station");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
