import { Link } from "react-router-dom";

import { Construction } from "lucide-react";

export default function PlaceholderPage({ title, description }) {
  return (
    <section
      className="
        flex min-h-96 flex-col items-center
        justify-center rounded-2xl border
        border-slate-200 bg-white p-8
        text-center
      "
    >
      <div
        className="
          flex size-16 items-center justify-center
          rounded-2xl bg-brand-50 text-brand-600
        "
      >
        <Construction size={30} />
      </div>

      <h2 className="mt-5 text-xl font-semibold">{title}</h2>

      <p
        className="
          mt-2 max-w-sm text-sm
          leading-relaxed text-slate-500
        "
      >
        {description}
      </p>

      <Link
        to="/dashboard"
        className="
          mt-6 text-sm font-semibold
          text-brand-700 hover:underline
        "
      >
        Back to dashboard
      </Link>
    </section>
  );
}
