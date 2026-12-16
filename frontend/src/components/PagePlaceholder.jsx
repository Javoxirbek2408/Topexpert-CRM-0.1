import { useTheme } from "../context/useTheme";

const accents = {
  blue: "bg-blue-500/10 text-blue-500",
  violet: "bg-violet-500/10 text-violet-500",
  amber: "bg-amber-500/10 text-amber-500",
  emerald: "bg-emerald-500/10 text-emerald-500",
  slate: "bg-slate-500/10 text-slate-500",
};

export default function PagePlaceholder({
  icon: Icon,
  title,
  description,
  notes = [],
  accent = "blue",
}) {
  const { dark } = useTheme();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold md:text-2xl">{title}</h1>
          <p className={`mt-1 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
            {description}
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            dark
              ? "border-slate-800 bg-[#111C2E] text-white"
              : "border-slate-200 bg-white text-slate-900"
          }`}
        >
          <Icon size={17} className={accents[accent]} />
          Texnik bo‘lim
        </div>
      </div>

      <div
        className={`rounded-2xl border p-5 md:p-6 ${
          dark ? "border-slate-800 bg-[#111C2E]" : "border-slate-200 bg-white"
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accents[accent]}`}
          >
            <Icon size={20} />
          </span>

          <div>
            <h2 className="text-sm font-bold md:text-base">
              Bu bo‘lim tez kunda tayyor bo‘ladi
            </h2>
            <p
              className={`mt-1 text-sm leading-relaxed ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Hozircha bu sahifa bo‘limning tuzilishini ko‘rsatadigan placeholder.
              Keyinchala bu yerda tegishli bo‘limning to‘liq funksiyalari ishlaydi.
            </p>
          </div>
        </div>

        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {notes.map((note) => (
            <li
              key={note}
              className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                dark
                  ? "border-slate-800 text-slate-300"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <span
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  dark ? "bg-slate-500" : "bg-slate-400"
                }`}
              />
              {note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}