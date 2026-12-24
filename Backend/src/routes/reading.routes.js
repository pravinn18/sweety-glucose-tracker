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

router.use(requireAuth, requireRole("PATIENT"));

router.post("/", validate(createReadingSchema), readingController.create);

router.get(
  "/",
  validate(listReadingsSchema, "query"),
  readingController.getAll,
);

router.get(
  "/:id",
  validate(readingIdSchema, "params"),
  readingController.getOne,
);

router.patch(
  "/:id",
  validate(readingIdSchema, "params"),
  validate(updateReadingSchema),
  readingController.update,
);

router.delete(
  "/:id",
  validate(readingIdSchema, "params"),
  readingController.remove,
);

export default router;
