import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import Loader from "../components/ui/Loader";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";

export default function ProtectedRoute() {
  const { isAuthenticated, loading, sessionError, refreshUser } = useAuth();

  const location = useLocation();

  if (loading) {
    return <Loader fullScreen message="Verifying your session..." />;
  }

  if (sessionError) {
    return (
      <div
        className="
          flex min-h-screen items-center
          justify-center p-6
        "
      >
        <div className="w-full max-w-md space-y-4">
          <Alert>{sessionError}</Alert>

          <Button className="w-full" onClick={refreshUser}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
        }}
      />
    );
  }

  return <Outlet />;
}
