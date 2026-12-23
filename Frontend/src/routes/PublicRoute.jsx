import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import Loader from "../components/ui/Loader";

export default function PublicRoute() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen message="Checking your session..." />;
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === "DOCTOR" ? "/doctor" : "/dashboard"}
        replace
      />
    );
  }

  return <Outlet />;
}
