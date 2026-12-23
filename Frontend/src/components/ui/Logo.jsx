import { Activity } from "lucide-react";

export default function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="
          flex size-11 items-center justify-center
          rounded-2xl bg-brand-600 text-white
        "
      >
        <Activity size={25} strokeWidth={2.5} />
      </div>

      <div>
        <p
          className={`
            text-2xl font-bold tracking-tight
            ${light ? "text-white" : "text-slate-900"}
          `}
        >
          Sweety<span className="text-brand-400">.</span>
        </p>

        <p
          className={`
            text-[10px] font-medium tracking-wide
            ${light ? "text-brand-100" : "text-slate-500"}
          `}
        >
          BLOOD GLUCOSE TRACKER
        </p>
      </div>
    </div>
  );
}
