const RANKS = [
  "bg-amber-100 text-amber-600",
  "bg-slate-200 text-slate-600",
  "bg-orange-100 text-orange-600",
  "bg-blue-100 text-blue-600",
];

const GRADIENTS = [
  "bg-gradient-to-r from-emerald-400 to-emerald-500",
  "bg-gradient-to-r from-blue-400 to-blue-600",
  "bg-gradient-to-r from-purple-400 to-fuchsia-500",
  "bg-gradient-to-r from-amber-400 to-orange-500",
];

export default function RatingItem({
  name,
  detail,
  meta,
  value,
  score,
  index = 0,
  dark = false,
}) {
  const metaLine = meta?.length ? meta.join(" · ") : detail;
  const percent = score ?? value ?? 0;

  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
          RANKS[index] || RANKS[RANKS.length - 1]
        }`}
      >
        {index + 1}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`truncate text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
              {name}
            </p>
            {metaLine && (
              <p className={`mt-0.5 truncate text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>
                {metaLine}
              </p>
            )}
          </div>
          <span className={`text-base font-extrabold ${dark ? "text-white" : "text-slate-900"}`}>
            {percent}%
          </span>
        </div>

        <div className={`ml-11 mt-2 h-2 overflow-hidden rounded-full ${dark ? "bg-slate-700" : "bg-slate-100"}`}>
          <div
            className={`h-full rounded-full ${GRADIENTS[index] || GRADIENTS[GRADIENTS.length - 1]}`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}