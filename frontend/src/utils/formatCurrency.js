export const formatCurrency = (value) => {
  const n = Number(value) || 0;
  return `${n.toLocaleString("ru-RU").replace(/\u00a0/g, " ")} so'm`;
};

export const formatCompact = (value) => {
  const n = Math.abs(Number(value) || 0);
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1).replace(".", ",")} mlrd`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} mln`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} ming`;
  return String(Math.round(n));
};
