const pad = (n) => String(n).padStart(2, "0");

export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
};

export const todayISO = () => new Date().toISOString().slice(0, 10);
