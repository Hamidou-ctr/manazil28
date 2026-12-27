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
