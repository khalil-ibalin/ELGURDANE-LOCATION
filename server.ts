import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  initialCars, 
  initialCompanySettings, 
  initialCurrencies, 
  initialFaqs, 
  initialHeroSlides, 
  initialLocations, 
  initialPricingRule, 
  initialReviews 
} from "./src/data/initialData.ts";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// File-based persistent storage
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb = {
      cars: initialCars,
      settings: initialCompanySettings,
      currencies: initialCurrencies,
      pricing: initialPricingRule,
      locations: initialLocations,
      slides: initialHeroSlides,
      reviews: initialReviews,
      faqs: initialFaqs,
      bookings: [
        {
          id: "bk-101",
          bookingNumber: "ELG-8924",
          customerName: "Thomas Becker",
          phone: "+49 170 555 8921",
          whatsapp: "+49 170 555 8921",
          email: "thomas.becker@example.de",
          pickupLocation: "Aéroport Agadir Al Massira (AGA)",
          dropoffLocation: "Aéroport Agadir Al Massira (AGA)",
          pickupDate: "2026-08-20",
          pickupTime: "11:30",
          returnDate: "2026-08-28",
          returnTime: "15:00",
          carId: "car-1",
          carName: "Dacia Duster Prestige 4x2",
          carImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1000&auto=format&fit=crop",
          days: 8,
          dailyPriceMAD: 400,
          baseTotalMAD: 3200,
          optionsTotalMAD: 640,
          deliveryFeeMAD: 0,
          airportFeeMAD: 0,
          discountMAD: 320,
          totalMAD: 3520,
          options: {
            babySeat: false,
            additionalDriver: true,
            gps: false,
            fullInsurance: true,
          },
          status: "Confirmed",
          notes: "Vol Lufthansa LH4390 arrivée 11h15",
          createdAt: new Date().toISOString(),
        }
      ],
      contactMessages: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
    return initialDb;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading db.json, returning fallback", err);
    return {
      cars: initialCars,
      settings: initialCompanySettings,
      currencies: initialCurrencies,
      pricing: initialPricingRule,
      locations: initialLocations,
      slides: initialHeroSlides,
      reviews: initialReviews,
      faqs: initialFaqs,
      bookings: [],
      contactMessages: []
    };
  }
}

function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving db.json", err);
  }
}

// ---------------- REST API ROUTES ----------------

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Full state payload
app.get("/api/data", (_req, res) => {
  const db = getDatabase();
  res.json(db);
});

// Admin Authentication
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  // Default admin passcode
  if (password === "admin2026" || password === "elgurdane2026" || password === "admin") {
    res.json({ success: true, token: "admin-authenticated-token-elgurdane" });
  } else {
    res.status(401).json({ success: false, message: "Mot de passe incorrect" });
  }
});

// Cars management
app.post("/api/cars", (req, res) => {
  const db = getDatabase();
  const newCar = {
    ...req.body,
    id: req.body.id || `car-${Date.now()}`
  };
  db.cars.unshift(newCar);
  saveDatabase(db);
  res.json({ success: true, car: newCar });
});

app.put("/api/cars/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.cars.findIndex((c: any) => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Car not found" });
  }
  db.cars[index] = { ...db.cars[index], ...req.body };
  saveDatabase(db);
  res.json({ success: true, car: db.cars[index] });
});

app.delete("/api/cars/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  db.cars = db.cars.filter((c: any) => c.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "Car deleted" });
});

// Bookings management
app.post("/api/bookings", (req, res) => {
  const db = getDatabase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const newBooking = {
    ...req.body,
    id: `bk-${Date.now()}`,
    bookingNumber: `ELG-${randomNum}`,
    createdAt: new Date().toISOString(),
    status: req.body.status || "Pending",
  };
  db.bookings.unshift(newBooking);
  saveDatabase(db);
  res.json({ success: true, booking: newBooking });
});

app.put("/api/bookings/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const db = getDatabase();
  const booking = db.bookings.find((b: any) => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found" });
  }
  booking.status = status;
  saveDatabase(db);
  res.json({ success: true, booking });
});

app.delete("/api/bookings/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  db.bookings = db.bookings.filter((b: any) => b.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "Booking deleted" });
});

// Company Settings
app.put("/api/settings", (req, res) => {
  const db = getDatabase();
  db.settings = { ...db.settings, ...req.body };
  saveDatabase(db);
  res.json({ success: true, settings: db.settings });
});

// Pricing
app.put("/api/pricing", (req, res) => {
  const db = getDatabase();
  db.pricing = { ...db.pricing, ...req.body };
  saveDatabase(db);
  res.json({ success: true, pricing: db.pricing });
});

// Currencies
app.put("/api/currencies", (req, res) => {
  const db = getDatabase();
  db.currencies = req.body.currencies;
  saveDatabase(db);
  res.json({ success: true, currencies: db.currencies });
});

// Hero Slides
app.post("/api/slides", (req, res) => {
  const db = getDatabase();
  const newSlide = {
    ...req.body,
    id: req.body.id || `slide-${Date.now()}`,
    order: db.slides.length + 1,
    active: true
  };
  db.slides.push(newSlide);
  saveDatabase(db);
  res.json({ success: true, slide: newSlide });
});

app.put("/api/slides/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.slides.findIndex((s: any) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Slide not found" });
  }
  db.slides[index] = { ...db.slides[index], ...req.body };
  saveDatabase(db);
  res.json({ success: true, slide: db.slides[index] });
});

app.delete("/api/slides/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  db.slides = db.slides.filter((s: any) => s.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "Slide deleted" });
});

// Reviews
app.post("/api/reviews", (req, res) => {
  const db = getDatabase();
  const newReview = {
    ...req.body,
    id: `rev-${Date.now()}`,
    date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    approved: req.body.approved ?? false
  };
  db.reviews.unshift(newReview);
  saveDatabase(db);
  res.json({ success: true, review: newReview });
});

app.put("/api/reviews/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.reviews.findIndex((r: any) => r.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Review not found" });
  }
  db.reviews[index] = { ...db.reviews[index], ...req.body };
  saveDatabase(db);
  res.json({ success: true, review: db.reviews[index] });
});

app.delete("/api/reviews/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  db.reviews = db.reviews.filter((r: any) => r.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "Review deleted" });
});

// FAQs
app.post("/api/faqs", (req, res) => {
  const db = getDatabase();
  const newFaq = {
    ...req.body,
    id: `faq-${Date.now()}`
  };
  db.faqs.push(newFaq);
  saveDatabase(db);
  res.json({ success: true, faq: newFaq });
});

app.put("/api/faqs/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.faqs.findIndex((f: any) => f.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "FAQ not found" });
  }
  db.faqs[index] = { ...db.faqs[index], ...req.body };
  saveDatabase(db);
  res.json({ success: true, faq: db.faqs[index] });
});

app.delete("/api/faqs/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  db.faqs = db.faqs.filter((f: any) => f.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "FAQ deleted" });
});

// Locations
app.post("/api/locations", (req, res) => {
  const db = getDatabase();
  const newLoc = {
    ...req.body,
    id: `loc-${Date.now()}`
  };
  db.locations.push(newLoc);
  saveDatabase(db);
  res.json({ success: true, location: newLoc });
});

app.put("/api/locations/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  const index = db.locations.findIndex((l: any) => l.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Location not found" });
  }
  db.locations[index] = { ...db.locations[index], ...req.body };
  saveDatabase(db);
  res.json({ success: true, location: db.locations[index] });
});

app.delete("/api/locations/:id", (req, res) => {
  const { id } = req.params;
  const db = getDatabase();
  db.locations = db.locations.filter((l: any) => l.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "Location deleted" });
});

// Contact messages
app.post("/api/contact", (req, res) => {
  const db = getDatabase();
  const msg = {
    ...req.body,
    id: `msg-${Date.now()}`,
    createdAt: new Date().toISOString(),
    read: false
  };
  if (!db.contactMessages) db.contactMessages = [];
  db.contactMessages.unshift(msg);
  saveDatabase(db);
  res.json({ success: true, message: "Message received" });
});

// ---------------- VITE MIDDLEWARE & STATIC SERVING ----------------

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ELGURDANE LOCATION server running on http://localhost:${PORT}`);
  });
}

start();
