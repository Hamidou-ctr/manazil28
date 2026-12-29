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

/**
 * The point of an ellipse that is a given part (0 to 1) of its length away from the top, clockwise.
 * The earth moves at an even pace along the line, so this is where it is after that part of the year.
 */
export function pointOnOrbit(part: number, rx: number, ry: number): { x: number; y: number } {
  const steps = 720;
  const point = (step: number) => {
    const angle = (step / steps) * 2 * Math.PI;
    return { x: rx * Math.sin(angle), y: -ry * Math.cos(angle) };
  };
  const lengths = [0];
  for (let step = 1; step <= steps; step++) {
    const [a, b] = [point(step - 1), point(step)];
    lengths.push(lengths[step - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  return point(lengths.findIndex((length) => length >= part * lengths[steps]));
}
