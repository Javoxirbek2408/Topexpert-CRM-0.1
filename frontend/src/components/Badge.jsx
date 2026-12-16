const TONES = {
  red: "bg-gray-900 text-white border-gray-900",
  green: "bg-gray-100 text-gray-700 border-gray-200",
  amber: "bg-white text-gray-600 border-gray-300",
  blue: "bg-gray-100 text-gray-700 border-gray-200",
  slate: "bg-white text-gray-600 border-gray-300",
};

export default function Badge({ children, tone = "slate" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
        TONES[tone] || TONES.slate
      }`}
    >
      {children}
    </span>
  );
}
