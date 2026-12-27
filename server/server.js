
const path = require("path");

const dotenv = require("dotenv");
const investorRoutes = require("./routes/investorRoutes");
const dashboardRoutes = require("./routes/DashboardRoutes");


const profileRoutes = require("./routes/profileRoutes");

// Load environment variables FIRST
dotenv.config();

const express = require("express");
const cors = require("cors");

const mongoose = require("mongoose");

const connectDB = require("./config/db");
const seedEquipment = require("./seed/equipmentSeed");

const authRoutes = require("./routes/authRoutes");
const mineralRoutes = require("./routes/mineralRoutes");
const sustainabilityEventRoutes = require("./routes/sustainabilityEventRoutes");

const employeeRoutes = require("./routes/employeeRoutes");

const projectRoutes = require("./routes/projectRoutes");

const jobRoutes = require("./routes/jobRoutes");
const jobApplicationRoutes = require("./routes/jobApplicationRoutes");

const contactRoutes = require("./routes/contactRoutes");
const equipmentRoutes = require("./routes/equipmentRoutes");


// website settings routes
const websiteSettingRoutes = require("./routes/websiteSettingRoutes");

const app = express();

// Connect Database
mongoose.connection.once("open", seedEquipment);
connectDB();

// Trust proxy headers behind cPanel Passenger / Apache mod_proxy
app.set("trust proxy", 1);

// Optional cookie parser
try {
  const cookieParser = require("cookie-parser");
  app.use(cookieParser());
} catch {
  // cookie-parser active once npm install runs on server
}

// Middleware
// Allowed CORS origins with APP_URL / FRONTEND_URL / CLIENT_URL fallbacks
const envOrigins = [
  process.env.APP_URL,
  process.env.FRONTEND_URL,
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/+$/, ""));

const defaultOrigins = [
  'https://ubke.org',
  'https://www.ubke.org',
  'http://ubke.org',
  'http://www.ubke.org',
  'https://ukbe.org',
  'https://www.ukbe.org',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000'
];

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, or same-origin)
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.trim().replace(/\/+$/, "").toLowerCase();
    const isAllowed = allowedOrigins.some(
      (allowed) => (allowed || "").trim().replace(/\/+$/, "").toLowerCase() === cleanOrigin
    );

    if (isAllowed) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  exposedHeaders: ["Set-Cookie"],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/minerals", mineralRoutes);
app.use("/api/sustainability-events", sustainabilityEventRoutes);
app.use("/api/profile", profileRoutes);

app.use("/api/employees", employeeRoutes);

app.use("/api/investors", investorRoutes);
app.use("/api/projects", projectRoutes);

app.use("/api/jobs", jobRoutes);
app.use("/api/job-applications", jobApplicationRoutes);

app.use("/api/contact", contactRoutes);

app.use("/api/equipments", equipmentRoutes);

// website settings routes
app.use("/api/website-settings", websiteSettingRoutes);

app.use("/api/dashboard", dashboardRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("United Bulaqi Khel Enterprises API");
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
});

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);
app.use(
  "/api/uploads",
  express.static(path.join(__dirname, "uploads"))
);

console.log("Profile routes loaded");
module.exports = app;