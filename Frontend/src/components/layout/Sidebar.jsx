import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ClipboardList,
  ChartNoAxesCombined,
  Stethoscope,
  Users,
  LogOut,
  X,
} from "lucide-react";

import Logo from "../ui/Logo";

const patientNavigation = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Glucose readings",
    path: "/readings",
    icon: ClipboardList,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
  {
    label: "My Doctors",
    path: "/my-doctors",
    icon: Stethoscope,
  },
];

const doctorNavigation = [
  {
    label: "My Patients",
    path: "/doctor",
    icon: Users,
  },
];

export default function Sidebar({ onClose, onLogout, loggingOut, user }) {
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const isDoctor = user?.role === "DOCTOR";
  const isPatient = user?.role === "PATIENT";

  const navigation = isDoctor
    ? doctorNavigation
    : isPatient
      ? patientNavigation
      : [];

  return (
    <aside
      className="
        flex h-full w-64 flex-col
        border-r border-slate-200 bg-white
      "
    >
      <div
        className="
          flex h-24 items-center
          justify-between px-6
        "
      >
        <Logo />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="
            rounded-lg p-1 text-slate-500
            hover:bg-slate-100 lg:hidden
          "
        >
          <X size={20} />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 px-4 py-5">
        <p
          className="
            mb-3 px-3 text-[11px]
            font-semibold uppercase
            tracking-widest text-slate-400
          "
        >
          {isDoctor ? "Doctor Workspace" : "Patient Workspace"}
        </p>

        <div className="space-y-1.5">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) => `
                  flex items-center gap-3
                  rounded-xl px-3 py-3
                  text-sm font-medium
                  transition-colors
                  ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }
                `}
            >
              <Icon size={20} />

              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div
        className="
          space-y-3 border-t
          border-slate-200 p-4
        "
      >
        <div className="flex items-center gap-3 px-1">
          <div
            className="
              flex size-10 shrink-0 items-center
              justify-center rounded-full
              bg-brand-100 font-semibold
              text-brand-700
            "
          >
            {initial}
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="
                truncate text-sm font-semibold
                text-slate-900
              "
            >
              {user?.name || "User"}
            </p>

            <p className="truncate text-xs text-slate-500">{user?.email}</p>

            {(isDoctor || isPatient) && (
              <span
                className="
                  mt-1 inline-flex rounded-full
                  bg-brand-50 px-2 py-0.5
                  text-[10px] font-semibold
                  text-brand-700
                "
              >
                {isDoctor ? "Doctor" : "Patient"}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="
            flex w-full items-center gap-3
            rounded-xl px-3 py-2.5
            text-sm font-medium text-slate-600
            hover:bg-red-50 hover:text-red-600
            disabled:opacity-50
          "
        >
          <LogOut size={18} />

          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </aside>
  );
}
