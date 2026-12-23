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

  const count = report?.statistics?.count ?? 0;

  return (
    <div className="space-y-7">
      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-2xl bg-brand-900 p-6 text-white sm:p-8">
        <Activity
          size={210}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-16 -right-8 text-white/5"
        />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-brand-200">{formatDate(today)}</p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Welcome, {firstName}!
            </h2>

            <p className="mt-2 text-sm text-brand-100">
              Track your daily blood glucose readings.
            </p>
          </div>

          <Link
            to="/readings"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-800 hover:bg-brand-50"
          >
            <Plus size={19} />
            Add reading
          </Link>
        </div>
      </section>

      {loading && <Loader message="Loading your glucose readings..." />}

      {error && (
        <div className="space-y-4">
          <Alert>{error}</Alert>

          <Button variant="secondary" onClick={() => setVersion((v) => v + 1)}>
            Try again
          </Button>
        </div>
      )}

      {report && !loading && (
        <>
          <section>
            <h2 className="mb-4 text-lg font-semibold">Today's overview</h2>

            <StatsCards statistics={report.statistics} daily />
          </section>

          <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_1fr]">
            <GlucoseChart
              readings={report.chartData}
              daily
              title="Today's glucose trend"
            />

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Daily readings</h2>

                <span className="text-sm font-semibold text-brand-700">
                  {count}/4
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{
                    width: `${(count / 4) * 100}%`,
                  }}
                />
              </div>

              <div className="mt-5 divide-y divide-slate-100">
                {READING_SLOTS.map((slot) => {
                  const reading = report.readings.find(
                    (item) => item.slot === slot.value,
                  );

                  const Icon = slotIcons[slot.value];

                  return (
                    <div
                      key={slot.value}
                      className="flex items-center gap-3 py-4"
                    >
                      <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{slot.label}</p>

                        <p className="mt-1 text-xs text-slate-500">
                          {reading ? "Recorded" : "Not recorded"}
                        </p>
                      </div>

                      {reading ? (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">
                            {reading.value} mg/dl
                          </span>

                          <CheckCircle2 size={17} className="text-brand-600" />
                        </div>
                      ) : (
                        <Link
                          to="/readings"
                          className="text-sm font-semibold text-brand-700 hover:underline"
                        >
                          Add
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <Link
            to="/reports"
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-brand-400"
          >
            <div>
              <h3 className="font-semibold">Reports and analytics</h3>

              <p className="mt-1 text-sm text-slate-500">
                View daily and monthly statistics.
              </p>
            </div>

            <ArrowRight size={22} className="text-brand-600" />
          </Link>
        </>
      )}

      <p className="text-xs text-slate-500">
        Sweety is a personal glucose tracking tool, not a medical diagnosis or
        treatment system.
      </p>
    </div>
  );
}
