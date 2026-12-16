import { Search } from "lucide-react";

export default function SearchBar({ dark = false }) {
  return (
    <div className="relative w-full max-w-2xl flex-1">
      <Search
        size={19}
        strokeWidth={1.8}
        className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
      />

      <input
        type="search"
        placeholder="Qidirish: talaba, lid, guruh..."
        autoComplete="off"
        className={`crm-search-input h-11 w-full rounded-full border pl-11 pr-5 text-sm transition-colors duration-200 ${
          dark
            ? "border-slate-700 bg-[#111C2E] text-white placeholder:text-slate-500 focus:border-blue-500"
            : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-400"
        }`}
      />
    </div>
  );
}