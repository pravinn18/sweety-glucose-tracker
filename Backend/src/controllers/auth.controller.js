import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/auth.service.js";

import { setAuthCookie, clearAuthCookie } from "../utils/token.js";

export const register = async (req, res) => {
  const user = await registerUser(req.body);

  setAuthCookie(res, user.id);

  return res.status(201).json({
    success: true,
    message: "Registration successful.",
    data: user,
  });
};

export const login = async (req, res) => {
  const user = await loginUser(req.body);

  setAuthCookie(res, user.id);

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    data: user,
  });
};

export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
};

export const me = async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  return res.status(200).json({
    success: true,
    data: user,
  });
};
