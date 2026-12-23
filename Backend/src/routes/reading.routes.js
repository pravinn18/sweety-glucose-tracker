import { Router } from "express";

import * as readingController from "../controllers/reading.controller.js";

import { validate } from "../middleware/validate.middleware.js";

import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

import {
  createReadingSchema,
  updateReadingSchema,
  readingIdSchema,
  listReadingsSchema,
} from "../validators/reading.validator.js";

const router = Router();

// Every reading endpoint requires authentication.
router.use(requireAuth, requireRole("PATIENT"));

// Create reading
router.post("/", validate(createReadingSchema), readingController.create);

// Get readings with filtering and pagination
router.get(
  "/",
  validate(listReadingsSchema, "query"),
  readingController.getAll,
);

// Get one reading
router.get(
  "/:id",
  validate(readingIdSchema, "params"),
  readingController.getOne,
);

// Update reading
router.patch(
  "/:id",
  validate(readingIdSchema, "params"),
  validate(updateReadingSchema),
  readingController.update,
);

// Delete reading
router.delete(
  "/:id",
  validate(readingIdSchema, "params"),
  readingController.remove,
);

export default router;
