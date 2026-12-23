import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const COOKIE_NAME = "sweety_token";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export const generateToken = (userId) => {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

export const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
};

export const setAuthCookie = (res, userId) => {
  const token = generateToken(userId);

  const decoded = jwt.decode(token);

  const maxAge = Math.max(0, decoded.exp * 1000 - Date.now());

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
};
