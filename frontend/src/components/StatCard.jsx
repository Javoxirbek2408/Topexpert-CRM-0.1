const TONES = {
  blue: "bg-blue-50 text-blue-700",
  green: "bg-emerald-50 text-emerald-700",
  purple: "bg-purple-50 text-purple-700",
  yellow: "bg-yellow-50 text-yellow-700",
  red: "bg-gray-100 text-topex",
  navy: "bg-brand-navy text-white",
  gray: "bg-gray-100 text-gray-700",
};

const DARK_TONES = {
  blue: "bg-blue-500/10 text-blue-400",
  green: "bg-emerald-500/10 text-emerald-400",
  purple: "bg-purple-500/10 text-purple-400",
  yellow: "bg-yellow-500/10 text-yellow-400",
  red: "bg-slate-700 text-slate-200",
  navy: "bg-indigo-950 text-white",
  gray: "bg-slate-800 text-slate-200",
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
    tone = "red",
    change,
    dark = false,
  }) {
  return (
    <div
      className={`flex min-w-0 items-center justify-between gap-3 rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        dark
          ? "border-slate-800 bg-[#111C2E] shadow-black/10"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <div className="min-w-0">
        <p
          className={`text-xs font-semibold uppercase tracking-wide ${
            dark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {label}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h3
            className={`text-2xl font-extrabold ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            {value}
          </h3>

          {change && (
            <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-bold text-emerald-500">
              {change}
            </span>
          )}
        </div>

        {hint && <p className={`mt-1 text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{hint}</p>}
      </div>

      {Icon && (
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
            dark ? DARK_TONES[tone] || DARK_TONES.red : TONES[tone] || TONES.red
          }`}
        >
          <Icon size={24} />
        </div>
      )}
    </div>
  );
}