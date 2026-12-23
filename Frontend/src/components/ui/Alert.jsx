import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const variants = {
  error: {
    icon: AlertCircle,
    style: "border-red-200 bg-red-50 text-red-700",
  },

  success: {
    icon: CheckCircle2,
    style: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },

  info: {
    icon: Info,
    style: "border-blue-200 bg-blue-50 text-blue-700",
  },
};

export default function Alert({ children, variant = "error" }) {
  if (!children) return null;

  const { icon: Icon, style } = variants[variant] || variants.error;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`
        flex items-start gap-2.5 rounded-xl
        border p-3.5 text-sm
        ${style}
      `}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />

      <div>{children}</div>
    </div>
  );
}
