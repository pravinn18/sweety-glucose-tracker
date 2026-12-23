import { Router } from "express";

import {
  getDailyReport,
  getMTDReport,
  getMonthlyReport,
} from "../controllers/report.controller.js";

import { validate } from "../middleware/validate.middleware.js";

import { reportQuerySchema } from "../validators/report.validator.js";

import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

// Protect all report endpoints.
router.use(requireAuth, requireRole("PATIENT"));

// Validate query parameters for all reports.
router.use(validate(reportQuerySchema, "query"));

// Daily report
router.get("/daily", getDailyReport);

// Month-to-date report
router.get("/mtd", getMTDReport);

// Previous calendar month report
router.get("/monthly", getMonthlyReport);

export default router;
