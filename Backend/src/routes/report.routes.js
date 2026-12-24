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

router.use(requireAuth, requireRole("PATIENT"));

router.use(validate(reportQuerySchema, "query"));

router.get("/daily", getDailyReport);

router.get("/mtd", getMTDReport);

router.get("/monthly", getMonthlyReport);

export default router;
