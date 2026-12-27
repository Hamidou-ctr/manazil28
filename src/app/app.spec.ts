import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { toAdlam } from './logic/adlam';
import { calendarDayHours, findCurrentHour, hourSpan, planetOfHour } from './logic/planetary-hours';
import { findPeriodIndex } from './logic/star-calendar';
import { LanguageService } from './services/language.service';

describe('Sternkalender', () => {
  it('findet die Zeiträume, auch über Neujahr', () => {
    expect(findPeriodIndex(new Date(2026, 0, 3))).toBe(27);
    expect(findPeriodIndex(new Date(2026, 0, 4))).toBe(0);
    expect(findPeriodIndex(new Date(2026, 7, 13))).toBe(16);
    expect(findPeriodIndex(new Date(2026, 11, 22))).toBe(27);
  });
});

describe('Planetenstunden', () => {
  it('stimmt mit der ersten Zeile der arabischen Tabelle überein', () => {
    const days = [0, 1, 2, 3, 4, 5, 6].map((weekday) => planetOfHour(weekday, 0, false));
    expect(days).toEqual(['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']);
    // Die Nacht zum Donnerstag beginnt am Mittwochabend mit der Sonne.
    expect(planetOfHour(3, 0, true)).toBe('sun');
  });

  it('zählt die Zeit nach Mitternacht zur Nacht des Vortags', () => {
    // Montag, 28. Dezember 2026, 01:30 Uhr
    const current = findCurrentHour(new Date(2026, 11, 28, 1, 30), '06:00', '18:00');
    expect(current).toMatchObject({ weekday: 0, hour: 7, isNight: true });
  });

  it('berechnet lückenlose Uhrzeiten über Tag und Nacht', () => {
    expect(hourSpan(11, false, '06:00', '18:00')?.endMinute).toBe(18 * 60);
    expect(hourSpan(0, true, '06:00', '18:00')?.startMinute).toBe(18 * 60);
    expect(hourSpan(11, true, '06:00', '18:00')?.endMinute).toBe(1440 + 6 * 60);
  });

  it('ordnet den Kalendertag von 00:00 bis 24:00', () => {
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

  it('meldet ungültige Sonnenzeiten', () => {
    expect(findCurrentHour(new Date(), '18:00', '06:00')).toBeNull();
    expect(findCurrentHour(new Date(), '', '18:00')).toBeNull();
  });
});

describe('Sprachen', () => {
  it('schreibt Pular in Adlam um', () => {
    expect(toAdlam('Pular')).toBe('𞤆𞤵𞤤𞤢𞤪');
    expect(toAdlam('Siilo')).toBe('𞤅𞤭𞥅𞤤𞤮');
  });

  it('zeigt die aktuelle Stunde zuerst', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const first = fixture.nativeElement.querySelector('main').firstElementChild;
    expect(first.tagName).toBe('APP-CURRENT-HOUR');
  });

  it('wechselt Text und Schreibrichtung', async () => {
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
