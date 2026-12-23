import {
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ClipboardList,
} from "lucide-react";

export default function StatsCards({ statistics, daily = false }) {
  const stats = statistics || {};

  const cards = [
    {
      title: "Average glucose",
      value: stats.avg == null ? "—" : Number(stats.avg).toFixed(1),
      unit: "mg/dl",
      icon: Activity,
    },
    {
      title: "Highest reading",
      value: stats.max ?? "—",
      unit: "mg/dl",
      icon: ArrowUpRight,
    },
    {
      title: "Lowest reading",
      value: stats.min ?? "—",
      unit: "mg/dl",
      icon: ArrowDownRight,
    },
    {
      title: "Total readings",
      value: daily ? `${stats.count ?? 0}/4` : (stats.count ?? 0),
      unit: daily ? "Daily slots" : "Records",
      icon: ClipboardList,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map(({ title, value, unit, icon: Icon }) => (
        <article
          key={title}
          className="
              rounded-2xl border border-slate-200
              bg-white p-5
            "
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-slate-500">{title}</p>

            <div className="rounded-lg bg-brand-50 p-2 text-brand-700">
              <Icon size={20} />
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">{unit}</p>
        </article>
      ))}
    </div>
  );
}
