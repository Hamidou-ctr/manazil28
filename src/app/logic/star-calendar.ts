import { STAR_PERIODS } from '../data/star-periods';
import { PeriodColor, Rating } from '../data/translations';

export const PERIOD_RATINGS: Record<PeriodColor, Rating> = {
  white: 'favourable',
  black: 'unfavourable',
  mixed: 'ambivalent',
};

/** Returns the position (0 to 27) of the period that contains the date. */
export function findPeriodIndex(date: Date): number {
  const wanted = (date.getMonth() + 1) * 100 + date.getDate();
  // The last period runs past New Year, so it also covers 1 to 3 January.
  let found = STAR_PERIODS.length - 1;
  STAR_PERIODS.forEach((period, index) => {
    if (wanted >= period.startMonth * 100 + period.startDay) {
      found = index;
    }
  });
  return found;
}

/** First and last day of a period. The year is only a placeholder without a leap day. */
export function periodRange(index: number): { start: Date; end: Date } {
  const period = STAR_PERIODS[index];
  const next = STAR_PERIODS[(index + 1) % STAR_PERIODS.length];
  return {
    start: new Date(2026, period.startMonth - 1, period.startDay),
    end: new Date(2026, next.startMonth - 1, next.startDay - 1),
  };
}

/** How far into its period a date lies: 0 on the first day, just under 1 on the last. */
export function periodProgress(date: Date): number {
  const day = new Date(2026, date.getMonth(), date.getDate());
  const { start, end } = periodRange(findPeriodIndex(day));
  const days = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86_400_000);
  // The last period runs past New Year, so negative differences wrap around the year.
  const passed = (days(start, day) + 365) % 365;
  const length = (days(start, end) + 365) % 365;
  return passed / (length + 1);
}
