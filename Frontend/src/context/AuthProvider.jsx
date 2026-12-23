import { useState, useEffect, useCallback } from "react";

import { AuthContext } from "./auth.context";

import { authService } from "../services/auth.service";

import { getErrorMessage } from "../utils/error";

function extractUser(response) {
  const user = response?.data?.user ?? response?.data ?? response?.user;

  if (!user?.id) {
    throw new Error("Invalid user response.");
  }

  return user;
}

// Fetch the current session from the backend
async function fetchSession() {
  try {
    const response = await authService.getMe();

    return {
      user: extractUser(response),
      error: "",
    };
  } catch (error) {
    return {
      user: null,

      error:
        error?.response?.status === 401
          ? ""
          : getErrorMessage(error, "Unable to verify your session."),
    };
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [sessionError, setSessionError] = useState("");

  // Restore session when the application starts
  useEffect(() => {
    let active = true;

    fetchSession().then((session) => {
      if (!active) {
        return;
      }

      setUser(session.user);

      setSessionError(session.error);

      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Manually refresh an existing session
  const refreshUser = useCallback(async () => {
    setLoading(true);

    setSessionError("");

    try {
      const session = await fetchSession();

      setUser(session.user);

      setSessionError(session.error);

      return session.user;
    } finally {
      setLoading(false);
    }
  }, []);

  // Login
  const login = async (credentials) => {
    await authService.login(credentials);

    const response = await authService.getMe();

    const currentUser = extractUser(response);

    setUser(currentUser);

    setSessionError("");

    return currentUser;
  };

  // Register
  const register = async (payload) => {
    return authService.register(payload);
  };

  // Logout
  const logout = async () => {
    await authService.logout();

    setUser(null);

    setSessionError("");
  };

  const value = {
    user,
    loading,
    sessionError,

    isAuthenticated: Boolean(user),

    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
