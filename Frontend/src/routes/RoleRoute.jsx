import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import Loader from "../components/ui/Loader";

export default function RoleRoute({ role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader message="Checking permissions..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "PATIENT" && user.role !== "DOCTOR") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Your account role is unavailable. Please sign out and sign in again.
      </div>
    );
  }

  if (user.role !== role) {
    return (
      <Navigate
        to={user.role === "DOCTOR" ? "/doctor" : "/dashboard"}
        replace
      />
    );
  }

  return <Outlet />;
}
