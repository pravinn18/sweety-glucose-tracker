import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { ChartNoAxesCombined } from "lucide-react";

import { READING_SLOTS, formatDate } from "../../utils/glucose";

export default function GlucoseChart({
  readings = [],
  daily = false,
  title = "Glucose trend",
}) {
  const chartData = readings.map((reading) => {
    const slot = READING_SLOTS.find((item) => item.value === reading.slot);

    return {
      ...reading,

      label: daily
        ? slot?.short || reading.slot
        : `${reading.date.slice(5)} ${slot?.short || reading.slot}`,
    };
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>

      <p className="mt-1 text-sm text-slate-500">
        Recorded glucose values in mg/dl
      </p>

      {chartData.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 text-slate-400">
          <ChartNoAxesCombined size={36} />

          <p className="text-sm">No readings available for this period.</p>
        </div>
      ) : (
        <div className="mt-6 h-72 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 12,
                left: -15,
                bottom: 8,
              }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                stroke="#94a3b8"
                minTickGap={24}
              />

              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 11 }}
                domain={["auto", "auto"]}
              />

              <Tooltip
                formatter={(value) => [`${value} mg/dl`, "Glucose"]}
                labelFormatter={(_, payload) => {
                  const reading = payload?.[0]?.payload;

                  if (!reading) return "";

                  return `${formatDate(reading.date)} · ${reading.slotLabel}`;
                }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              />

              <Line
                type="linear"
                dataKey="value"
                stroke="#0d9488"
                strokeWidth={2.5}
                dot={{
                  r: 3,
                  fill: "#0d9488",
                }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
