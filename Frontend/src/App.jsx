import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import RoleRoute from "./routes/RoleRoute";

import AuthLayout from "./layouts/AuthLayout";
import AppLayout from "./layouts/AppLayout";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

import DashboardPage from "./pages/DashboardPage";
import ReadingsPage from "./pages/ReadingsPage";
import ReportsPage from "./pages/ReportsPage";
import NotFoundPage from "./pages/NotFoundPage";

import MyDoctorsPage from "./pages/patient/MyDoctorsPage";

import DoctorDashboardPage from "./pages/doctor/DoctorDashboardPage";
import PatientReportPage from "./pages/doctor/PatientReportPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* Authenticated application routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Patient workspace */}
          <Route element={<RoleRoute role="PATIENT" />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/readings" element={<ReadingsPage />} />

            <Route path="/reports" element={<ReportsPage />} />

            <Route path="/my-doctors" element={<MyDoctorsPage />} />
          </Route>

          {/* Doctor workspace */}
          <Route element={<RoleRoute role="DOCTOR" />}>
            <Route path="/doctor" element={<DoctorDashboardPage />} />

            <Route
              path="/doctor/patients/:patientId/reports"
              element={<PatientReportPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
