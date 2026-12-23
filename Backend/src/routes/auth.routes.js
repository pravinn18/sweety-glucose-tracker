import { Router } from "express";

import { register, login, logout, me } from "../controllers/auth.controller.js";

import { registerSchema, loginSchema } from "../validators/auth.validator.js";

import { validate } from "../middleware/validate.middleware.js";

import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

router.post("/logout", logout);

router.get("/me", requireAuth, me);

export default router;
