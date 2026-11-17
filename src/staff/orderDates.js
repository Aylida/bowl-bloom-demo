export const TIME_ZONE = "Europe/Istanbul";
export const dayKey = (value = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
export function shiftDay(day, amount) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}
export const dayLabel = day => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: TIME_ZONE }).format(new Date(`${day}T12:00:00Z`));
export const orderDay = order => order.createdAt ? dayKey(order.createdAt) : null;
