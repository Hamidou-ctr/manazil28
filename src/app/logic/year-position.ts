/** The place of the earth on its orbit stands for a day of the year. */

function daysOfYear(year: number): number {
  return (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000;
}

/** Splits a date such as '2026-03-01' into its year, the day counted from 0 and the length of the year. */
export function yearPosition(date: string): { year: number; day: number; days: number } {
  const [year, month, dayOfMonth] = date.split('-').map(Number);
  const day = (Date.UTC(year, month - 1, dayOfMonth) - Date.UTC(year, 0, 1)) / 86_400_000;
  return { year, day, days: daysOfYear(year) };
}

/** The date of a day of the year, counted from 0. */
export function dateOfDay(year: number, day: number): string {
  return new Date(Date.UTC(year, 0, 1 + day)).toISOString().slice(0, 10);
}

/** The day at a point of the orbit: 1 January is at the top, then clockwise. */
export function dayAtPoint(year: number, dx: number, dy: number, rx: number, ry: number): number {
  const turn = Math.atan2(dx / rx, -dy / ry) / (2 * Math.PI);
  const days = daysOfYear(year);
  return Math.round(((turn + 1) % 1) * days) % days;
}
