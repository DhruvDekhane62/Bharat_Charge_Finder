import { pgTable, text, serial, numeric, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("customer"),
  vehicleType: text("vehicle_type").notNull().default("4W"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const stationsTable = pgTable("stations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  lat: numeric("lat", { precision: 10, scale: 7 }).notNull(),
  lng: numeric("lng", { precision: 10, scale: 7 }).notNull(),
  chargerTypes: jsonb("charger_types").$type<string[]>().notNull().default([]),
  totalSlots: integer("total_slots").notNull().default(4),
  pricePerUnit: numeric("price_per_unit", { precision: 8, scale: 2 }).notNull().default("8.00"),
  operatingHours: text("operating_hours").notNull().default("24/7"),
  rating: numeric("rating", { precision: 3, scale: 1 }).notNull().default("4.5"),
  status: text("status").notNull().default("active"),
  ownerId: integer("owner_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const slotsTable = pgTable("slots", {
  id: serial("id").primaryKey(),
  stationId: integer("station_id").notNull(),
  slotNumber: integer("slot_number").notNull(),
  status: text("status").notNull().default("available"),
  chargerType: text("charger_type").notNull().default("AC"),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  currentBookingId: integer("current_booking_id"),
});

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  stationId: integer("station_id").notNull(),
  stationName: text("station_name").notNull(),
  slotId: integer("slot_id").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  duration: integer("duration").notNull().default(1),
  status: text("status").notNull().default("confirmed"),
  chargerType: text("charger_type").notNull().default("AC"),
  totalCost: numeric("total_cost", { precision: 10, scale: 2 }).notNull().default("0"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export const insertStationSchema = createInsertSchema(stationsTable).omit({ id: true, createdAt: true });
export const insertSlotSchema = createInsertSchema(slotsTable).omit({ id: true });
export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true });

export type User = typeof usersTable.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Station = typeof stationsTable.$inferSelect;
export type InsertStation = z.infer<typeof insertStationSchema>;
export type Slot = typeof slotsTable.$inferSelect;
export type InsertSlot = z.infer<typeof insertSlotSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
