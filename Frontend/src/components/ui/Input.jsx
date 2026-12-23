import { useId } from "react";

export default function Input({
  label,
  error,
  icon: Icon,
  rightElement,
  id,
  className = "",
  ...props
}) {
  const generatedId = useId();

  const inputId = id || generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="
              pointer-events-none absolute left-3.5
              top-1/2 -translate-y-1/2
              text-slate-400
            "
          />
        )}

        <input
          {...props}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`
            w-full rounded-xl border bg-white
            py-3 text-sm text-slate-900
            outline-none transition
            placeholder:text-slate-400
            focus:ring-2 focus:ring-brand-500/20
            disabled:bg-slate-100
            ${Icon ? "pl-11" : "pl-3.5"}
            ${rightElement ? "pr-12" : "pr-3.5"}
            ${
              error
                ? "border-red-400"
                : "border-slate-200 focus:border-brand-500"
            }
            ${className}
          `}
        />

        {rightElement && (
          <div
            className="
              absolute right-3 top-1/2
              -translate-y-1/2
            "
          >
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
