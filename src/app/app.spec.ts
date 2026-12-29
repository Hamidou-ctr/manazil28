import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { toAdlam } from './logic/adlam';
import { calendarDayHours, findCurrentHour, hourSpan, planetOfHour } from './logic/planetary-hours';
import { PERIOD_RATINGS, findPeriodIndex, periodProgress } from './logic/star-calendar';
import { dateOfDay, dayAtPoint, yearPosition } from './logic/year-position';
import { LanguageService } from './services/language.service';
import { TimeService } from './services/time.service';

describe('Star calendar', () => {
  it('finds the periods, also across New Year', () => {
    expect(findPeriodIndex(new Date(2026, 0, 3))).toBe(27);
    expect(findPeriodIndex(new Date(2026, 0, 4))).toBe(0);
    expect(findPeriodIndex(new Date(2026, 7, 13))).toBe(16);
    expect(findPeriodIndex(new Date(2026, 11, 22))).toBe(27);
  });
});

describe('Earth orbit', () => {
  it('maps the days of the year to places on the orbit and back', () => {
    expect(yearPosition('2026-01-01')).toEqual({ year: 2026, day: 0, days: 365 });
    expect(yearPosition('2028-12-31')).toEqual({ year: 2028, day: 365, days: 366 });
    expect(dateOfDay(2026, 364)).toBe('2026-12-31');
    // Top of the orbit, then a quarter, a half and almost a whole turn.
    expect(dayAtPoint(2026, 0, -100, 200, 100)).toBe(0);
    expect(dayAtPoint(2026, 200, 0, 200, 100)).toBe(91);
    expect(dayAtPoint(2026, 0, 100, 200, 100)).toBe(183);
    expect(dayAtPoint(2026, -1, -100, 200, 100)).toBe(0);
  });
});

describe('Period colours', () => {
  it('treats white as favourable and black as unfavourable', () => {
    expect(PERIOD_RATINGS).toEqual({
      white: 'favourable',
      black: 'unfavourable',
      mixed: 'ambivalent',
    });
  });
});

describe('Period progress', () => {
  it('runs from the first to the last day, also across New Year', () => {
    expect(periodProgress(new Date(2026, 0, 4))).toBe(0);
    expect(periodProgress(new Date(2026, 11, 22))).toBe(0);
    expect(periodProgress(new Date(2027, 0, 3))).toBeCloseTo(12 / 13);
  });
});

describe('Planetary hours', () => {
  it('matches the first row of the Arabic table', () => {
    const days = [0, 1, 2, 3, 4, 5, 6].map((weekday) => planetOfHour(weekday, 0, false));
    expect(days).toEqual(['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']);
    // The night of Thursday starts on Wednesday evening with the Sun.
    expect(planetOfHour(3, 0, true)).toBe('sun');
  });

  it("counts the time after midnight towards the previous day's night", () => {
    // Monday, 28 December 2026, 01:30
    const current = findCurrentHour(new Date(2026, 11, 28, 1, 30), '06:00', '18:00');
    expect(current).toMatchObject({ weekday: 0, hour: 7, isNight: true });
  });

  it('calculates gapless times across day and night', () => {
    expect(hourSpan(11, false, '06:00', '18:00')?.endMinute).toBe(18 * 60);
    expect(hourSpan(0, true, '06:00', '18:00')?.startMinute).toBe(18 * 60);
    expect(hourSpan(11, true, '06:00', '18:00')?.endMinute).toBe(1440 + 6 * 60);
  });

  it('orders the calendar day from 00:00 to 24:00', () => {
    const hours = calendarDayHours('06:00', '18:00');
    expect(hours.map((hour) => hour.startMinute / 60)).toEqual([...Array(24).keys()]);
    expect(hours[0]).toMatchObject({ hour: 6, isNight: true, dayOffset: -1 });
    expect(hours[6]).toMatchObject({ hour: 0, isNight: false, dayOffset: 0 });
    expect(hours[18]).toMatchObject({ hour: 0, isNight: true, dayOffset: 0 });

    const uneven = calendarDayHours('07:13', '16:47');
    expect(uneven[0].startMinute).toBeLessThanOrEqual(0);
    expect(uneven.at(-1)!.endMinute).toBeGreaterThanOrEqual(1440);
    uneven.slice(1).forEach((hour, i) => expect(hour.startMinute).toBeCloseTo(uneven[i].endMinute));
    expect(calendarDayHours('', '18:00')).toEqual([]);
  });

  it('reports invalid sun times', () => {
    expect(findCurrentHour(new Date(), '18:00', '06:00')).toBeNull();
    expect(findCurrentHour(new Date(), '', '18:00')).toBeNull();
  });
});

describe('Languages', () => {
  it('transliterates Pular into Adlam', () => {
    expect(toAdlam('Pular')).toBe('𞤆𞤵𞤤𞤢𞤪');
    expect(toAdlam('Siilo')).toBe('𞤅𞤭𞥅𞤤𞤮');
  });

  it('shows the current hour first', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const first = fixture.nativeElement.querySelector('main').firstElementChild;
    expect(first.tagName).toBe('APP-CURRENT-HOUR');
  });

  it('steps through the days, also across New Year', () => {
    const timeService = TestBed.inject(TimeService);
    timeService.selectDate('2026-12-31');
    timeService.shiftDate(1);
    expect(timeService.selectedDate()).toBe('2027-01-01');
    timeService.shiftDate(-1);
    expect(timeService.selectedDate()).toBe('2026-12-31');
  });

  it('switches text and writing direction', async () => {
    const fixture = TestBed.createComponent(App);
    const languageService = TestBed.inject(LanguageService);
    languageService.select('ar');
    await fixture.whenStable();
    expect(document.documentElement.dir).toBe('rtl');
    languageService.select('de');
    await fixture.whenStable();
    expect(document.documentElement.dir).toBe('ltr');
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Sternkalender');
  });
});
