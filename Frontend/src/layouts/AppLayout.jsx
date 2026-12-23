import { useState, useEffect } from "react";

import { Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import { getErrorMessage } from "../utils/error";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import Alert from "../components/ui/Alert";

export default function AppLayout() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      setError(getErrorMessage(error, "Unable to sign out. Please try again."));
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarProps = {
    user,
    loggingOut,
    onLogout: handleLogout,
    onClose: () => setSidebarOpen(false),
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <div
        className="
          fixed inset-y-0 left-0 z-30
          hidden lg:block
        "
      >
        <Sidebar {...sidebarProps} />
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div
          className="
            fixed inset-0 z-50 lg:hidden
          "
        >
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
            className="
              absolute inset-0 bg-slate-900/40
            "
          />

          <div className="relative h-full w-64">
            <Sidebar {...sidebarProps} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="min-h-screen lg:pl-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main
          className="
            mx-auto max-w-7xl
            p-5 sm:p-8
          "
        >
          {error && (
            <div className="mb-5">
              <Alert>{error}</Alert>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
}
