import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export const verifyOrigin = (req, res, next) => {
  if (safeMethods.has(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  const allowedOrigin = new URL(env.CLIENT_URL).origin;

  if (origin && origin !== allowedOrigin) {
    return next(new AppError("Request origin is not allowed.", 403));
  }

  // Browsers making state-changing requests
  // to the production app must send Origin.
  if (env.NODE_ENV === "production" && !origin) {
    return next(new AppError("Request origin is required.", 403));
  }

  next();
};
