import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Activity,
  Plus,
  Sunrise,
  Coffee,
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
  CalendarDays,
  ClipboardList,
  ChartNoAxesCombined,
  Stethoscope,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { useApiData } from "../hooks/useApiData";

import { reportService } from "../services/report.service";

import { READING_SLOTS, getToday, formatDate } from "../utils/glucose";

import StatsCards from "../components/reports/StatsCards";
import GlucoseChart from "../components/reports/GlucoseChart";

import Alert from "../components/ui/Alert";
import Loader from "../components/ui/Loader";
import Button from "../components/ui/Button";

const slotIcons = {
  MORNING_FASTING: Sunrise,
  AFTER_BREAKFAST: Coffee,
  AFTER_LUNCH: Sun,
  AFTER_DINNER: Moon,
};

const quickLinks = [
  {
    title: "Reports and analytics",
    description: "Explore your daily and monthly glucose statistics.",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
  {
    title: "My doctors",
    description: "Manage who can access your glucose reports.",
    path: "/my-doctors",
    icon: Stethoscope,
  },
];

export default function DashboardPage() {
  const { user } = useAuth();

  const [version, setVersion] = useState(0);

  const today = getToday();

  const { data, loading, error } = useApiData(
    reportService.getPath("daily", today),
    version,
  );

  const report = data?.data;

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const readings = report?.readings ?? [];

  const readingsBySlot = new Map(
    readings.map((reading) => [reading.slot, reading]),
  );

  const totalSlots = READING_SLOTS.length;

  const count = READING_SLOTS.filter((slot) =>
    readingsBySlot.has(slot.value),
  ).length;

  const remaining = totalSlots - count;

  const progress = totalSlots ? Math.round((count / totalSlots) * 100) : 0;

  const allCompleted = count === totalSlots;

  const showReport = Boolean(report && !loading && !error);

  return (
    <div className="space-y-6 pb-2">
      {/* Welcome banner */}

      <section
        className="
          relative isolate overflow-hidden rounded-3xl
          bg-linear-to-br from-brand-900 to-brand-700
          p-6 text-white sm:p-8
        "
      >
        <Activity
          aria-hidden="true"
          size={260}
          strokeWidth={0.75}
          className="
            pointer-events-none absolute -bottom-20
            -right-10 -z-10 text-white/10
          "
        />

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-brand-100">
              <CalendarDays size={16} />

              <span>{formatDate(today)}</span>
            </div>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome, {firstName}!
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-brand-100 sm:text-base">
              Keep track of your daily glucose readings and review your personal
              history.
            </p>
          </div>

          <Link
            to="/readings"
            className="
              inline-flex shrink-0 items-center justify-center gap-2
              rounded-xl bg-white px-5 py-3 text-sm font-semibold
              text-brand-800 shadow-sm transition-colors
              hover:bg-brand-50
            "
          >
            {showReport && allCompleted ? (
              <>
                <ClipboardList size={19} />
                View readings
              </>
            ) : (
              <>
                <Plus size={19} />
                Add reading
              </>
            )}
          </Link>
        </div>
      </section>

      {/* Loading and error handling */}

      {loading && <Loader message="Loading your glucose readings..." />}

      {error && (
        <div className="space-y-4">
          <Alert>{error}</Alert>

          <Button
            variant="secondary"
            onClick={() => setVersion((value) => value + 1)}
          >
            Try again
          </Button>
        </div>
      )}

      {showReport && (
        <>
          {/* Today's statistics */}

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                Today's overview
              </h2>

              <Link
                to="/reports"
                className="
                  inline-flex items-center gap-1 text-sm
                  font-medium text-brand-700 hover:underline
                "
              >
                View reports
                <ArrowRight size={16} />
              </Link>
            </div>

            <StatsCards statistics={report.statistics} daily />
          </section>

          {/* Daily chart and reading completion */}

          <div
            className="
              grid min-w-0 items-start gap-6
              xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]
            "
          >
            <div className="min-w-0">
              <GlucoseChart
                readings={report.chartData ?? []}
                daily
                title="Today's glucose trend"
              />
            </div>

            {/* Reading completion card */}

            <section
              className="
                rounded-2xl border border-slate-200
                bg-white p-5 shadow-sm sm:p-6
              "
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Daily readings
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {allCompleted
                      ? "All daily readings recorded."
                      : `${remaining} ${
                          remaining === 1 ? "reading" : "readings"
                        } remaining today.`}
                  </p>
                </div>

                <div className="rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700">
                  {count}/{totalSlots}
                </div>
              </div>

              {/* Progress bar */}

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500">
                    Daily completion
                  </span>

                  <span className="font-semibold text-brand-700">
                    {progress}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Daily reading completion"
                  aria-valuemin={0}
                  aria-valuemax={totalSlots}
                  aria-valuenow={count}
                  className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="
                      h-full rounded-full bg-brand-600
                      transition-[width] duration-300
                      motion-reduce:transition-none
                    "
                    style={{
                      width: `${progress}%`,
                    }}
                  />
                </div>
              </div>

              {/* Four reading slots */}

              <div className="mt-5 space-y-3">
                {READING_SLOTS.map((slot) => {
                  const reading = readingsBySlot.get(slot.value);

                  const Icon = slotIcons[slot.value] || Activity;

                  return (
                    <div
                      key={slot.value}
                      className={`
                        flex items-center gap-3 rounded-xl
                        border p-3 transition-colors
                        ${
                          reading
                            ? "border-brand-100 bg-brand-50/50"
                            : "border-slate-200 bg-white"
                        }
                      `}
                    >
                      <div
                        className={`
                          flex size-11 shrink-0 items-center
                          justify-center rounded-xl
                          ${
                            reading
                              ? "bg-brand-100 text-brand-700"
                              : "bg-slate-100 text-slate-500"
                          }
                        `}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800">
                          {slot.label}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                          {reading ? "Recorded" : "Not recorded"}
                        </p>
                      </div>

                      {reading ? (
                        <div className="flex shrink-0 items-center gap-2">
                          <div className="text-right">
                            <p className="text-lg font-bold tabular-nums text-slate-900">
                              {reading.value}
                            </p>

                            <p className="text-[11px] text-slate-500">mg/dL</p>
                          </div>

                          <CheckCircle2
                            size={17}
                            className="text-brand-600"
                            aria-hidden="true"
                          />
                        </div>
                      ) : (
                        <Link
                          to="/readings"
                          aria-label={`Open readings for ${slot.label}`}
                          className="
                            shrink-0 rounded-lg bg-brand-50
                            px-3 py-2 text-xs font-semibold
                            text-brand-700 transition-colors
                            hover:bg-brand-100
                          "
                        >
                          Add
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Manage readings */}

              <Link
                to="/readings"
                className="
                  mt-5 flex items-center justify-center gap-2
                  rounded-xl border border-slate-200
                  px-4 py-3 text-sm font-semibold text-slate-700
                  transition-colors hover:border-brand-300
                  hover:bg-brand-50 hover:text-brand-700
                "
              >
                Manage readings
                <ArrowRight size={16} />
              </Link>
            </section>
          </div>
        </>
      )}

      {/* Quick navigation */}

      <section>
        <h2 className="mb-4 text-xl font-semibold tracking-tight text-slate-900">
          Quick access
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {quickLinks.map(({ title, description, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="
                  group flex items-center gap-4 rounded-2xl
                  border border-slate-200 bg-white p-5
                  shadow-sm transition-colors
                  hover:border-brand-300 hover:bg-brand-50/30
                "
            >
              <div
                className="
                    flex size-12 shrink-0 items-center
                    justify-center rounded-xl
                    bg-brand-50 text-brand-700
                  "
              >
                <Icon size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-900">{title}</h3>

                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  {description}
                </p>
              </div>

              <ArrowRight
                size={19}
                className="
                    shrink-0 text-slate-400
                    transition-colors group-hover:text-brand-700
                  "
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Disclaimer */}

      <footer className="border-t border-slate-200 pt-4">
        <p className="text-xs leading-relaxed text-slate-500">
          Sweety is a personal glucose tracking tool, not a medical diagnosis or
          treatment system.
        </p>
      </footer>
    </div>
  );
}
