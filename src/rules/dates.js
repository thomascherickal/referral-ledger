/** Days are local calendar dates, "YYYY-MM-DD". */
const pad = (n) => String(n).padStart(2, '0');

export function dayOf(now) {
  const d = new Date(now);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const utc = (day) => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const addDays = (day, n) => new Date(utc(day) + n * 86400000).toISOString().slice(0, 10);
export const weekday = (day) => new Date(utc(day)).getUTCDay();

/** The first day of the week holding `day`. `start` is 1 for Monday, 0 for Sunday. */
export const weekOf = (day, start) => addDays(day, -((weekday(day) - start + 7) % 7));

export const daysBetween = (from, to) => Math.round((utc(to) - utc(from)) / 86400000);
