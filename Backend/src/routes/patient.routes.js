import { Router } from "express";

import {
  getAuthorizedDoctors,
  grantDoctorAccess,
  revokeDoctorAccess,
} from "../controllers/doctor.controller.js";

import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  assignDoctorSchema,
  doctorParamsSchema,
} from "../validators/doctor.validator.js";

const router = Router();

router.use(requireAuth, requireRole("PATIENT"));

router.get("/doctors", getAuthorizedDoctors);

router.post("/doctors", validate(assignDoctorSchema), grantDoctorAccess);

router.delete(
  "/doctors/:doctorId",
  validate(doctorParamsSchema, "params"),
  revokeDoctorAccess,
);

export default router;
