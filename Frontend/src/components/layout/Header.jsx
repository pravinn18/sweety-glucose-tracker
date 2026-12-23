import { useLocation } from "react-router-dom";

import { Menu, CalendarDays } from "lucide-react";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/readings": "Glucose readings",
  "/reports": "Reports",
  "/my-doctors": "My Doctors",
  "/doctor": "Doctor Dashboard",
};

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation();

  const isPatientReport =
    pathname.startsWith("/doctor/patients/") && pathname.endsWith("/reports");

  const title = isPatientReport
    ? "Patient Reports"
    : pageTitles[pathname] || "Sweety";

  const today = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <header
      className="
        sticky top-0 z-20 flex h-18
        items-center justify-between
        gap-4 border-b border-slate-200
        bg-white/95 px-5 backdrop-blur
        sm:px-8
      "
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="
            rounded-lg p-2 text-slate-600
            hover:bg-slate-100 lg:hidden
          "
        >
          <Menu size={23} />
        </button>

        <h1
          className="
            text-lg font-semibold
            tracking-tight text-slate-900
          "
        >
          {title}
        </h1>
      </div>

      <div
        className="
          hidden items-center gap-2
          text-sm text-slate-500 sm:flex
        "
      >
        <CalendarDays size={17} />

        {today}
      </div>
    </header>
  );
}
