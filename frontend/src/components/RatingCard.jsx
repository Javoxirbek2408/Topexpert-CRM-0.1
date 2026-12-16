import RatingItem from "./RatingItem";

export default function RatingCard({ title, subtitle, icon: Icon, data, dark = false }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border p-5 transition-all duration-300 hover:shadow-xl ${
        dark
          ? "border-slate-800 bg-[#111C2E]"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <div className="mb-6 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <div className={`rounded-xl p-2 ${dark ? "bg-blue-500/15" : "bg-blue-50"}`}>
              <Icon size={20} className="text-blue-500" />
            </div>

            <h2 className={`font-bold ${dark ? "text-white" : "text-slate-900"}`}>
              {title}
            </h2>
          </div>

          <p className={`mt-2 text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>
            {subtitle}
          </p>
        </div>

        <button className="shrink-0 rounded-full border border-blue-500/20 px-3 py-2 text-xs font-semibold text-blue-500 transition hover:bg-blue-500/10">
          Barchasi →
        </button>
      </div>

      <div className="space-y-5">
        {data.map((person, index) => (
          <RatingItem key={person.name} index={index} dark={dark} {...person} />
        ))}
      </div>
    </section>
  );
}