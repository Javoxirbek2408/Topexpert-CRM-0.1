import { useMemo } from "react";
import { CalendarDays } from "lucide-react";
import { todayISO } from "../utils/formatDate";

const PRESETS = [
  { key: "today", label: "Bugun" },
  { key: "week", label: "Haftalik" },
  { key: "month", label: "Oy" },
  { key: "custom", label: "Dan - gacha" },
];

const pad = (n) => String(n).padStart(2, "0");

const addDays = (iso, days) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const startOfMonth = (iso) => iso.slice(0, 8) + "01";

export default function DateFilter({ value, onChange }) {
  const current = useMemo(() => {
    if (value?.preset === "custom" && value.from && value.to) return value;
    const t = todayISO();
    if (value?.preset === "today") return { preset: "today", from: t, to: t, label: `${t} — ${t}` };
    if (value?.preset === "week") {
      const from = addDays(t, -6);
      return { preset: "week", from, to: t, label: `${from} — ${t}` };
    }
    const from = startOfMonth(t);
    return { preset: "month", from, to: t, label: `${from} — ${t}` };
  }, [value]);

  const select = (preset) => {
    const t = todayISO();
    let next;
    if (preset === "today") next = { preset, from: t, to: t, label: `${t} — ${t}` };
    else if (preset === "week") {
      const from = addDays(t, -6);
      next = { preset, from, to: t, label: `${from} — ${t}` };
    } else if (preset === "month") {
      const from = startOfMonth(t);
      next = { preset, from, to: t, label: `${from} — ${t}` };
    } else {
      next = {
        preset: "custom",
        from: current.from || startOfMonth(t),
        to: current.to || t,
        label: `${current.from || startOfMonth(t)} — ${current.to || t}`,
      };
    }
    onChange(next);
  };

  const updateDate = (key, iso) => {
    const next = { ...current, preset: "custom", [key]: iso, label: `${key === "from" ? iso : current.from} — ${key === "to" ? iso : current.to}` };
    onChange(next);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => select(p.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              current.preset === p.key
                ? "bg-topex text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {current.preset === "custom" && (
        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-1">
          <CalendarDays className="h-4 w-4 text-gray-400" />
          <input
            type="date"
            value={current.from}
            onChange={(e) => updateDate("from", e.target.value)}
            className="border-0 bg-transparent text-xs outline-none"
          />
          <span className="text-gray-400">—</span>
          <input
            type="date"
            value={current.to}
            onChange={(e) => updateDate("to", e.target.value)}
            className="border-0 bg-transparent text-xs outline-none"
          />
        </div>
      )}

      <span className="rounded-xl bg-white px-3 py-2 text-xs font-medium text-gray-600 ring-1 ring-gray-200">
        {current.label}
      </span>
    </div>
  );
}
