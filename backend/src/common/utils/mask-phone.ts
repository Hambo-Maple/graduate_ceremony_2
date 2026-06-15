export function maskPhone(phone?: string | null) {
  const value = String(phone || "").replace(/\D/g, "");
  if (value.length < 7) return value;
  return `${value.slice(0, 3)}****${value.slice(-4)}`;
}
