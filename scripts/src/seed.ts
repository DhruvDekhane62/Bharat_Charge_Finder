import { db, stationsTable, slotsTable, usersTable } from "@workspace/db";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "chargepoint_salt").digest("hex");
}

const stations = [
  {
    name: "Tata Power EV Hub - BKC",
    address: "Bandra Kurla Complex, BKC Road",
    city: "Mumbai",
    lat: "19.0607",
    lng: "72.8647",
    chargerTypes: ["AC", "DC", "Fast"],
    totalSlots: 6,
    pricePerUnit: "8.50",
    operatingHours: "24/7",
    rating: "4.7",
    status: "active",
  },
  {
    name: "EESL Charging Point - Connaught Place",
    address: "Block K, Connaught Place",
    city: "Delhi",
    lat: "28.6328",
    lng: "77.2197",
    chargerTypes: ["AC", "DC"],
    totalSlots: 4,
    pricePerUnit: "7.00",
    operatingHours: "6 AM – 11 PM",
    rating: "4.3",
    status: "active",
  },
  {
    name: "Fortum Charge & Drive - Indiranagar",
    address: "100 Feet Road, Indiranagar",
    city: "Bangalore",
    lat: "12.9783",
    lng: "77.6408",
    chargerTypes: ["AC", "Fast"],
    totalSlots: 5,
    pricePerUnit: "9.00",
    operatingHours: "24/7",
    rating: "4.8",
    status: "active",
  },
  {
    name: "ChargeZone - Hitech City",
    address: "HITEC City, Madhapur",
    city: "Hyderabad",
    lat: "17.4474",
    lng: "78.3762",
    chargerTypes: ["AC", "DC"],
    totalSlots: 8,
    pricePerUnit: "7.50",
    operatingHours: "24/7",
    rating: "4.5",
    status: "active",
  },
  {
    name: "Magenta Power - Viman Nagar",
    address: "Viman Nagar Road, Pune",
    city: "Pune",
    lat: "18.5679",
    lng: "73.9143",
    chargerTypes: ["AC", "DC", "Fast"],
    totalSlots: 6,
    pricePerUnit: "8.00",
    operatingHours: "8 AM – 10 PM",
    rating: "4.4",
    status: "active",
  },
  {
    name: "TNEB EV Station - Anna Salai",
    address: "200, Anna Salai",
    city: "Chennai",
    lat: "13.0604",
    lng: "80.2496",
    chargerTypes: ["AC"],
    totalSlots: 4,
    pricePerUnit: "6.50",
    operatingHours: "6 AM – 10 PM",
    rating: "4.1",
    status: "active",
  },
  {
    name: "Reliance BP EV - SG Highway",
    address: "SG Highway, Bodakdev",
    city: "Ahmedabad",
    lat: "23.0388",
    lng: "72.5120",
    chargerTypes: ["DC", "Fast"],
    totalSlots: 6,
    pricePerUnit: "9.50",
    operatingHours: "24/7",
    rating: "4.6",
    status: "active",
  },
  {
    name: "Jio-BP EV Hub - MG Road",
    address: "MG Road, Ulsoor",
    city: "Bangalore",
    lat: "12.9751",
    lng: "77.6091",
    chargerTypes: ["AC", "DC"],
    totalSlots: 5,
    pricePerUnit: "8.75",
    operatingHours: "24/7",
    rating: "4.6",
    status: "active",
  },
  {
    name: "Ather Grid - HSR Layout",
    address: "27th Main, HSR Layout",
    city: "Bangalore",
    lat: "12.9116",
    lng: "77.6474",
    chargerTypes: ["Fast"],
    totalSlots: 4,
    pricePerUnit: "5.00",
    operatingHours: "24/7",
    rating: "4.9",
    status: "active",
  },
  {
    name: "NTPC EV Station - Sector 62",
    address: "Sector 62, Noida",
    city: "Noida",
    lat: "28.6273",
    lng: "77.3777",
    chargerTypes: ["AC", "DC"],
    totalSlots: 6,
    pricePerUnit: "7.25",
    operatingHours: "24/7",
    rating: "4.2",
    status: "active",
  },
  {
    name: "Charge Point - Jubilee Hills",
    address: "Road No. 36, Jubilee Hills",
    city: "Hyderabad",
    lat: "17.4318",
    lng: "78.4085",
    chargerTypes: ["AC", "Fast"],
    totalSlots: 4,
    pricePerUnit: "8.00",
    operatingHours: "7 AM – 11 PM",
    rating: "4.5",
    status: "maintenance",
  },
  {
    name: "Tata Power - Phoenix Mall",
    address: "Phoenix Market City, Kurla",
    city: "Mumbai",
    lat: "19.0859",
    lng: "72.8893",
    chargerTypes: ["AC", "DC", "Fast"],
    totalSlots: 10,
    pricePerUnit: "9.00",
    operatingHours: "10 AM – 10 PM",
    rating: "4.7",
    status: "active",
  },
];

async function seed() {
  console.log("Seeding database...");

  // Seed a demo user
  const [existingUser] = await db.select().from(usersTable);
  if (!existingUser) {
    await db.insert(usersTable).values({
      name: "Arjun Kumar",
      email: "demo@chargepoint.in",
      passwordHash: hashPassword("demo123"),
      vehicleType: "4W",
    });
    console.log("Demo user created: demo@chargepoint.in / demo123");
  }

  // Seed stations
  const existingStations = await db.select().from(stationsTable);
  if (existingStations.length > 0) {
    console.log(`Found ${existingStations.length} existing stations — skipping.`);
    process.exit(0);
  }

  const inserted = await db.insert(stationsTable).values(stations).returning();
  console.log(`Inserted ${inserted.length} stations`);

  // Create slots for each station
  const chargerTypes = ["AC", "DC", "Fast"];
  const timeSlots = [
    { start: "06:00", end: "09:00" },
    { start: "09:00", end: "12:00" },
    { start: "12:00", end: "15:00" },
    { start: "15:00", end: "18:00" },
    { start: "18:00", end: "21:00" },
    { start: "21:00", end: "00:00" },
  ];

  const slotValues: Array<{
    stationId: number;
    slotNumber: number;
    status: string;
    chargerType: string;
    startTime: string;
    endTime: string;
  }> = [];

  for (const station of inserted) {
    const chargerTypeList = station.chargerTypes as string[];
    for (let i = 0; i < station.totalSlots; i++) {
      const chargerType = chargerTypeList[i % chargerTypeList.length];
      const timeSlot = timeSlots[i % timeSlots.length];
      const statusOptions = ["available", "available", "available", "occupied", "available", "available"];
      const status = statusOptions[i % statusOptions.length];
      slotValues.push({
        stationId: station.id,
        slotNumber: i + 1,
        status,
        chargerType,
        startTime: timeSlot.start,
        endTime: timeSlot.end,
      });
    }
  }

  await db.insert(slotsTable).values(slotValues);
  console.log(`Inserted ${slotValues.length} slots`);
  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
