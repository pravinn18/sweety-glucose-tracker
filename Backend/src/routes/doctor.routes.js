import { Router } from "express";

import {
  getAssignedPatients,
  getAssignedPatientReport,
} from "../controllers/doctor.controller.js";

import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import { patientReportParamsSchema } from "../validators/doctor.validator.js";

import { reportQuerySchema } from "../validators/report.validator.js";

const router = Router();

router.use(requireAuth, requireRole("DOCTOR"));

router.get("/patients", getAssignedPatients);

router.get(
  "/patients/:patientId/reports/:type",
  validate(patientReportParamsSchema, "params"),
  validate(reportQuerySchema, "query"),
  getAssignedPatientReport,
);

export default router;
