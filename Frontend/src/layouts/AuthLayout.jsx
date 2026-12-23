import { Outlet } from "react-router-dom";

import {
  Activity,
  ChartNoAxesCombined,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

import Logo from "../components/ui/Logo";

const features = [
  {
    icon: Activity,
    title: "Track your glucose",
    description: "Record your daily blood glucose readings.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Understand your trends",
    description: "Review daily and monthly glucose reports.",
  },
  {
    icon: CalendarDays,
    title: "Build consistent habits",
    description: "Keep your reading history organised.",
  },
];

export default function AuthLayout() {
  return (
    <main
      className="
        grid min-h-screen bg-white
        lg:grid-cols-2
      "
    >
      {/* Left branding section */}
      <section
        className="
          relative hidden flex-col justify-between
          overflow-hidden bg-brand-900
          p-12 text-white lg:flex xl:p-16
        "
      >
        <div
          className="
            pointer-events-none absolute -right-32
            -top-32 size-96 rounded-full
            bg-brand-500/10
          "
        />

        <div
          className="
            pointer-events-none absolute -bottom-40
            -left-40 size-96 rounded-full
            bg-brand-400/10
          "
        />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative max-w-lg">
          <span
            className="
              inline-flex items-center gap-2
              rounded-full border border-white/15
              bg-white/10 px-3 py-1.5
              text-xs text-brand-100
            "
          >
            <Activity size={14} />
            Your personal glucose journal
          </span>

          <h1
            className="
              mt-6 text-4xl font-bold
              leading-tight tracking-tight
              xl:text-5xl
            "
          >
            Small readings.
            <br />
            Better understanding.
          </h1>

          <p
            className="
              mt-5 max-w-md text-base
              leading-relaxed text-brand-100/80
            "
          >
            A simple way to record your glucose levels, organise your daily
            readings and understand your personal trends.
          </p>

          <div className="mt-10 space-y-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-4">
                <div
                  className="
                      flex size-12 shrink-0 items-center
                      justify-center rounded-xl
                      bg-white/10
                    "
                >
                  <Icon size={22} className="text-brand-200" />
                </div>

                <div>
                  <h2 className="font-semibold">{title}</h2>

                  <p
                    className="
                        mt-1 text-sm
                        text-brand-100/70
                      "
                  >
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="
            relative flex items-center gap-2
            text-sm text-brand-100/70
          "
        >
          <ShieldCheck size={17} />
          Your readings belong to your account.
        </div>
      </section>

      {/* Right authentication section */}
      <section
        className="
          flex min-h-screen flex-col
          justify-center px-6 py-10
          sm:px-12 lg:px-16
        "
      >
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>

          <Outlet />

          <p
            className="
              mt-10 text-center text-xs
              text-slate-400
            "
          >
            © {new Date().getFullYear()} Sweety. Personal glucose tracking.
          </p>
        </div>
      </section>
    </main>
  );
}
