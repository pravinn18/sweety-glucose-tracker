import { z } from "zod";

import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

import { COOKIE_NAME, verifyToken } from "../utils/token.js";

export const requireAuth = async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    return next(new AppError("Please log in to continue.", 401));
  }

  let payload;

  try {
    payload = verifyToken(token);
  } catch {
    return next(
      new AppError(
        "Your session is invalid or expired. Please log in again.",
        401,
      ),
    );
  }

  if (typeof payload !== "object" || !z.uuid().safeParse(payload.sub).success) {
    return next(new AppError("Invalid authentication token.", 401));
  }

  const user = await prisma.user.findUnique({
    where: {
      id: payload.sub,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!user) {
    return next(new AppError("Please log in again.", 401));
  }

  req.user = {
    id: user.id,
    role: user.role,
  };

  next();
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Please log in to continue.", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          "You do not have permission to access this resource.",
          403,
        ),
      );
    }

    next();
  };
};
