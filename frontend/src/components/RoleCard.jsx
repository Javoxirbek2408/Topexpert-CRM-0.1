import { Check } from "lucide-react";

const STYLES = {
  CEO: {
    idle: "border-tt-line bg-white hover:border-[#B9C7DA]",
    selected: "border-tt-blue bg-[#EFF4FE] ring-2 ring-tt-blue/20",
    iconIdle: "bg-[#F1F5F9] text-tt-muted",
    iconSelected: "bg-tt-blue text-white",
  },
  TEACHER: {
    idle: "border-tt-line bg-white hover:border-[#B9C7DA]",
    selected: "border-[#15803D] bg-[#ECFDF3] ring-2 ring-[#15803D]/20",
    iconIdle: "bg-[#F1F5F9] text-tt-muted",
    iconSelected: "bg-[#15803D] text-white",
  },
  STUDENT: {
    idle: "border-tt-line bg-white hover:border-[#B9C7DA]",
    selected: "border-[#6D28D9] bg-[#F5F3FF] ring-2 ring-[#6D28D9]/20",
    iconIdle: "bg-[#F1F5F9] text-tt-muted",
    iconSelected: "bg-[#6D28D9] text-white",
  },
};

export default function RoleCard({ role, selected, onSelect, icon: Icon, title, description }) {
  const styles = STYLES[role] || STYLES.STUDENT;

  return (
    <button
      type="button"
      onClick={() => onSelect(role)}
      aria-pressed={selected}
      className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-tt-blue/60 ${
        selected ? styles.selected : styles.idle
      }`}
    >
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${
          selected ? styles.iconSelected : styles.iconIdle
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-tt-ink">{title}</span>
          {selected && <Check className="h-4 w-4 shrink-0 text-tt-blue" />}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-tt-muted">{description}</span>
      </span>
    </button>
  );
}