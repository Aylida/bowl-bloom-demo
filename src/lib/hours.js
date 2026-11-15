const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function todaysHours(hours, date = new Date()) {
  return hours.find((row) => row.days.includes(date.getDay())) || null;
}

// { open: boolean, text: "Açık · Kapanış 22:00" }
// Saatin ardına ek koymuyoruz: "22:00'ye", "10:00'da" gibi ekler saate göre değişir.
export function openStatus(hours, date = new Date()) {
  const today = todaysHours(hours, date);
  if (!today) return { open: false, text: "Bugün kapalı" };
  const now = date.getHours() * 60 + date.getMinutes();
  const start = toMinutes(today.open);
  const end = toMinutes(today.close);
  if (now >= start && now < end) return { open: true, text: `Açık · Kapanış ${today.close}` };
  if (now < start) return { open: false, text: `Kapalı · Açılış ${today.open}` };
  return { open: false, text: "Bugün için kapandı" };
}
