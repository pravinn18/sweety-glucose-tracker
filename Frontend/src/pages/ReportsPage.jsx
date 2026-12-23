import { useState } from "react";

import {
  CalendarDays,
  CalendarRange,
  ChartNoAxesCombined,
  ClipboardList,
} from "lucide-react";

import { useApiData } from "../hooks/useApiData";

import { reportService } from "../services/report.service";
import { doctorService } from "../services/doctor.service";

import { getToday, formatDate, getSlotLabel } from "../utils/glucose";

import StatsCards from "../components/reports/StatsCards";
import GlucoseChart from "../components/reports/GlucoseChart";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import Alert from "../components/ui/Alert";

const reportTypes = [
  {
    value: "daily",
    label: "Daily",
    icon: CalendarDays,
  },
  {
    value: "mtd",
    label: "Month-to-date",
    icon: ChartNoAxesCombined,
  },
  {
    value: "monthly",
    label: "Previous month",
    icon: CalendarRange,
  },
];

export default function ReportsPage({ patientId = null, patientName = "" }) {
  const [type, setType] = useState("daily");
  const [date, setDate] = useState(getToday);
  const [version, setVersion] = useState(0);

  const isDoctorView = Boolean(patientId);

  // Select the API depending on the current workspace.
  const reportPath = isDoctorView
    ? doctorService.getReportPath(patientId, type, date)
    : reportService.getPath(type, date);

  const { data, loading, error } = useApiData(reportPath, version);

  const report = data?.data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {isDoctorView
            ? `Reports — ${patientName || "Patient"}`
            : "Reports and analytics"}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {isDoctorView
            ? "Read-only view of the patient's glucose reports."
            : "Review your glucose readings over different periods."}
        </p>
      </div>

      {/* Report filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              Report type
            </p>

            <div className="flex flex-wrap gap-2">
              {reportTypes.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={type === value}
                  onClick={() => setType(value)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    type === value
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-brand-50"
                  }`}
                >
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Selected date"
            type="date"
            max={getToday()}
            value={date}
            onChange={(event) => setDate(event.target.value || getToday())}
          />
        </div>

        {isDoctorView && (
          <div className="mt-4">
            <Button
              variant="secondary"
              disabled={loading}
              onClick={() => setVersion((v) => v + 1)}
            >
              Refresh report
            </Button>
          </div>
        )}

        {report?.period && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-800">
            <CalendarDays size={18} />

            <span>
              Report period: {formatDate(report.period.startDate)}
              {report.period.startDate !== report.period.endDate && (
                <>
                  {" — "}
                  {formatDate(report.period.endDate)}
                </>
              )}
            </span>
          </div>
        )}
      </section>

      {loading && (
        <Loader
          message={
            isDoctorView
              ? "Generating patient report..."
              : "Generating your report..."
          }
        />
      )}

      {error && (
        <div className="space-y-3">
          <Alert>{error}</Alert>

          <Button variant="secondary" onClick={() => setVersion((v) => v + 1)}>
            Try again
          </Button>
        </div>
      )}

      {report && !loading && !error && (
        <>
          <StatsCards statistics={report.statistics} daily={type === "daily"} />

          {!report.hasData && (
            <section className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="rounded-2xl bg-brand-50 p-4 text-brand-600">
                <ClipboardList size={32} />
              </div>

              <h3 className="mt-4 text-lg font-semibold">
                No readings available
              </h3>

              <p className="mt-2 text-sm text-slate-500">{report.message}</p>
            </section>
          )}

          {report.hasData && (
            <GlucoseChart
              readings={report.chartData}
              daily={type === "daily"}
              title={
                type === "daily"
                  ? "Daily glucose trend"
                  : type === "mtd"
                    ? "Month-to-date glucose trend"
                    : "Previous month glucose trend"
              }
            />
          )}

          {/* Individual daily readings */}
          {type === "daily" && report.hasData && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5">
                <h3 className="text-lg font-semibold">Daily reading details</h3>

                <p className="mt-1 text-sm text-slate-500">
                  {formatDate(date)}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Time slot</th>

                      <th className="px-5 py-4 font-semibold">Glucose value</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {report.readings.map((reading) => (
                      <tr key={reading.id}>
                        <td className="px-5 py-4 font-medium">
                          {reading.slotLabel || getSlotLabel(reading.slot)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-bold">{reading.value}</span>

                          <span className="ml-1 text-xs text-slate-500">
                            mg/dl
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
