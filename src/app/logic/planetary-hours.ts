import { Planet, Rating } from '../data/translations';

export const HOURS = Array.from({ length: 12 }, (_, index) => index);
/** 0 = Sunday, as in Date.getDay(). */
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

/** Classical order: each hour moves on by one planet. */
const PLANET_ORDER: Planet[] = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon'];

export const PLANET_RATINGS: Record<Planet, Rating> = {
  saturn: 'unfavourable',
  jupiter: 'favourable',
  mars: 'unfavourable',
  sun: 'favourable',
  venus: 'favourable',
  mercury: 'ambivalent',
  moon: 'favourable',
};

/** Path of the picture of a planet, in public/planets. */
export function planetImage(planet: Planet): string {
  return `planets/${planet}.svg`;
}

/** The detailed pictures, used in the table. */
export const PLANET_IMAGES = Object.fromEntries(
  (Object.keys(PLANET_RATINGS) as Planet[]).map((planet) => [planet, `planets/hd/${planet}.svg`]),
) as Record<Planet, string>;

export const RATING_SIGNS: Record<Rating, string> = {
  favourable: '+',
  unfavourable: '−',
  ambivalent: '±',
};

export interface CurrentHour {
  /** For night hours, the day on whose evening the night began. */
  weekday: number;
  hour: number;
  isNight: boolean;
  startMinute: number;
  endMinute: number;
  planet: Planet;
}

export function planetOfHour(weekday: number, hour: number, isNight: boolean): Planet {
  // Sunday starts with the Sun (position 3), each following day three positions later.
  const position = 3 + 3 * weekday + hour + (isNight ? 12 : 0);
  return PLANET_ORDER[position % PLANET_ORDER.length];
}

/** Converts "06:30" into minutes since midnight. */
export function parseTime(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatTime(minuteOfDay: number): string {
  const minutes = Math.round(minuteOfDay) % 1440;
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
}

/**
 * Start and end of an hour in minutes from midnight (at night also above 1440).
 * Returns null if the sun times are missing or sunrise is not before sunset.
 */
export function hourSpan(
  hour: number,
  isNight: boolean,
  sunriseTime: string,
  sunsetTime: string,
): { startMinute: number; endMinute: number } | null {
  const sunrise = parseTime(sunriseTime);
  const sunset = parseTime(sunsetTime);
  if (!(sunrise < sunset)) {
    return null;
  }
  const start = isNight ? sunset : sunrise;
  const length = (isNight ? 1440 - sunset + sunrise : sunset - sunrise) / 12;
  return { startMinute: start + hour * length, endMinute: start + (hour + 1) * length };
}

export interface CalendarHour {
  hour: number;
  isNight: boolean;
  /** -1 if the hour belongs to the night that began the evening before. */
  dayOffset: -1 | 0;
  /** Minutes from 00:00 of the calendar day, at the edges also below 0 or above 1440. */
  startMinute: number;
  endMinute: number;
}

/** All hours of a calendar day from 00:00 to 24:00 in chronological order. */
export function calendarDayHours(sunriseTime: string, sunsetTime: string): CalendarHour[] {
  const hoursOf = (isNight: boolean, dayOffset: -1 | 0): CalendarHour[] =>
    HOURS.flatMap((hour) => {
      const span = hourSpan(hour, isNight, sunriseTime, sunsetTime);
      if (!span) {
        return [];
      }
      const startMinute = span.startMinute + dayOffset * 1440;
      const endMinute = span.endMinute + dayOffset * 1440;
      // Rounded so that floating-point remainders at midnight do not add an extra row.
      const isToday = Math.round(endMinute) > 0 && Math.round(startMinute) < 1440;
      return isToday ? [{ hour, isNight, dayOffset, startMinute, endMinute }] : [];
    });
  return [...hoursOf(true, -1), ...hoursOf(false, 0), ...hoursOf(true, 0)];
}

/** Returns null if the sun times are missing or sunrise is not before sunset. */
export function findCurrentHour(
  now: Date,
  sunriseTime: string,
  sunsetTime: string,
): CurrentHour | null {
  const sunrise = parseTime(sunriseTime);
  const sunset = parseTime(sunsetTime);
  if (!(sunrise < sunset)) {
    return null;
  }

  const minute = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const isNight = minute < sunrise || minute >= sunset;
  const beforeSunrise = minute < sunrise;

  const weekday = beforeSunrise ? (now.getDay() + 6) % 7 : now.getDay();
  const start = isNight ? sunset : sunrise;
  const hourLength = (isNight ? 1440 - sunset + sunrise : sunset - sunrise) / 12;
  const elapsed = (beforeSunrise ? minute + 1440 : minute) - start;
  const hour = Math.min(11, Math.floor(elapsed / hourLength));

  return {
    weekday,
    hour,
    isNight,
    ...hourSpan(hour, isNight, sunriseTime, sunsetTime)!,
    planet: planetOfHour(weekday, hour, isNight),
  };
}
