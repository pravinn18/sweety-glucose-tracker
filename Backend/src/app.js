import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";

import healthRoutes from "./routes/health.routes.js";

import authRoutes from "./routes/auth.routes.js";

import readingRoutes from "./routes/reading.routes.js";

import reportRoutes from "./routes/report.routes.js";

import { verifyOrigin } from "./middleware/origin.middleware.js";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

import patientRoutes from "./routes/patient.routes.js";

import doctorRoutes from "./routes/doctor.routes.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");

  next();
});

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(
  express.json({
    limit: "10kb",
  }),
);

app.use(
  express.urlencoded({
    extended: false,
  }),
);

app.use(cookieParser());

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(verifyOrigin);

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Welcome to Sweety API",
  });
});

// Health APIs
app.use("/api/health", healthRoutes);

// Authentication APIs
app.use("/api/auth", authRoutes);

// Glucose reading APIs
app.use("/api/readings", readingRoutes);

// Reports and analytics APIs
app.use("/api/reports", reportRoutes);

// Patient management of doctor access
app.use("/api/patient", patientRoutes);

// Doctor dashboard and authorized reports
app.use("/api/doctor", doctorRoutes);

// Global error handling
app.use(notFound);
app.use(errorHandler);

export default app;
