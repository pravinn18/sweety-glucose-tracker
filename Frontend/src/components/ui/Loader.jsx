import { LoaderCircle } from "lucide-react";

export default function Loader({ fullScreen = false, message = "Loading..." }) {
  return (
    <div
      role="status"
      className={`
        flex flex-col items-center
        justify-center gap-3
        ${fullScreen ? "min-h-screen" : "py-12"}
      `}
    >
      <LoaderCircle size={32} className="animate-spin text-brand-600" />

      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
