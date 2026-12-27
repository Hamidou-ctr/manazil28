import { STAR_PERIODS } from '../data/star-periods';

/** Liefert die Position (0 bis 27) des Zeitraums, in dem das Datum liegt. */
export function findPeriodIndex(date: Date): number {
  const wanted = (date.getMonth() + 1) * 100 + date.getDate();
  // Der letzte Zeitraum reicht über Neujahr hinaus und gilt deshalb auch für den 1. bis 3. Januar.
  let found = STAR_PERIODS.length - 1;
  STAR_PERIODS.forEach((period, index) => {
    if (wanted >= period.startMonth * 100 + period.startDay) {
      found = index;
    }
  });
  return found;
}

/** Erster und letzter Tag eines Zeitraums. Das Jahr ist nur ein Hilfswert ohne Schalttag. */
export function periodRange(index: number): { start: Date; end: Date } {
  const period = STAR_PERIODS[index];
  const next = STAR_PERIODS[(index + 1) % STAR_PERIODS.length];
  return {
    start: new Date(2026, period.startMonth - 1, period.startDay),
    end: new Date(2026, next.startMonth - 1, next.startDay - 1),
  };
}
