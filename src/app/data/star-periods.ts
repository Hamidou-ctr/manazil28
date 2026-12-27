import { PeriodColor } from './translations';

export interface StarPeriod {
  startMonth: number;
  startDay: number;
  color: PeriodColor;
}

/** Jeder Zeitraum endet am Tag vor dem Beginn des nächsten. */
export const STAR_PERIODS: StarPeriod[] = [
  { startMonth: 1, startDay: 4, color: 'mixed' },
  { startMonth: 1, startDay: 17, color: 'black' },
  { startMonth: 1, startDay: 30, color: 'white' },
  { startMonth: 2, startDay: 12, color: 'black' },
  { startMonth: 2, startDay: 25, color: 'white' },
  { startMonth: 3, startDay: 10, color: 'white' },
  { startMonth: 3, startDay: 23, color: 'white' },
  { startMonth: 4, startDay: 5, color: 'white' },
  { startMonth: 4, startDay: 18, color: 'white' },
  { startMonth: 5, startDay: 1, color: 'white' },
  { startMonth: 5, startDay: 14, color: 'black' },
  { startMonth: 5, startDay: 27, color: 'black' },
  { startMonth: 6, startDay: 9, color: 'white' },
  { startMonth: 6, startDay: 22, color: 'white' },
  { startMonth: 7, startDay: 5, color: 'white' },
  { startMonth: 7, startDay: 18, color: 'black' },
  { startMonth: 7, startDay: 31, color: 'black' },
  { startMonth: 8, startDay: 14, color: 'white' },
  { startMonth: 8, startDay: 27, color: 'mixed' },
  { startMonth: 9, startDay: 9, color: 'mixed' },
  { startMonth: 9, startDay: 22, color: 'black' },
  { startMonth: 10, startDay: 5, color: 'white' },
  { startMonth: 10, startDay: 18, color: 'mixed' },
  { startMonth: 10, startDay: 31, color: 'black' },
  { startMonth: 11, startDay: 13, color: 'white' },
  { startMonth: 11, startDay: 26, color: 'mixed' },
  { startMonth: 12, startDay: 9, color: 'white' },
  { startMonth: 12, startDay: 22, color: 'black' },
];
