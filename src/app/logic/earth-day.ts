/** One turn of the earth around the sun stands for one year. */

export function daysOfYear(year: number): number {
  return (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000;
}

/** The day of the year, from 1, that the earth shows after so many seconds of turning. */
export function dayAfter(seconds: number, secondsPerTurn: number, days: number): number {
  return Math.floor(((seconds % secondsPerTurn) / secondsPerTurn) * days) + 1;
}

/** How far into its year a date is, from 0 to 1. */
export function passedPartOfYear(date: Date): number {
  const year = date.getFullYear();
  const day = Date.UTC(year, date.getMonth(), date.getDate()) - Date.UTC(year, 0, 1);
  return day / 86_400_000 / daysOfYear(year);
}
