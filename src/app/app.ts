import { Component, computed, inject } from '@angular/core';
import { CurrentHour } from './components/current-hour';
import { HoursTable } from './components/hours-table';
import { LanguageSwitcher } from './components/language-switcher';
import { PeriodList } from './components/period-list';
import { PeriodRing } from './components/period-ring';
import { STAR_PERIODS } from './data/star-periods';
import { SolarSystem } from './components/solar-system';
import { PLANET_RATINGS } from './logic/planetary-hours';
import { findPeriodIndex } from './logic/star-calendar';
import { LanguageService } from './services/language.service';
import { TimeService } from './services/time.service';

/** 28 moons on an arch, from new moon over full moon and back. */
const FOOTER_MOONS = Array.from({ length: 28 }, (_, i) => {
  const width = Math.cos((i / 28) * 2 * Math.PI);
  const x = 16 + (i * 568) / 27;
  const y = 110 - 96 * Math.sin((Math.PI * i) / 27);
  return {
    // The waning half is the waxing one, mirrored.
    place: `translate(${x} ${y}) scale(${i > 14 ? -1 : 1} 1)`,
    light: `M0-8A8 8 0 0 1 0 8A${Math.abs(width) * 8} 8 0 0 ${width > 0 ? 0 : 1} 0-8Z`,
  };
});

@Component({
  imports: [LanguageSwitcher, PeriodRing, CurrentHour, SolarSystem, HoursTable, PeriodList],
  selector: 'app-root',
  styleUrls: [
    './app.css',
    './app-footer-effects.css',
    './app-footer-moon.css',
    './app-hero-effects.css',
    './app-hero-card.css',
  ],
  templateUrl: './app.html',
  host: { '[attr.data-hour]': 'hourRating()' },
})
export class App {
  private readonly languageService = inject(LanguageService);
  protected readonly texts = this.languageService.texts;
  protected readonly moons = FOOTER_MOONS;
  protected readonly timeService = inject(TimeService);
  /** In the order of the days of the week, Sunday first. */

  /** Colours the active buttons like the card of the current hour. */
  protected readonly hourRating = computed(() => {
    const current = this.timeService.currentHour();
    return current ? PLANET_RATINGS[current.planet] : null;
  });

  protected scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** The chosen date written out. The arrow buttons are labelled with the day they lead to. */
  protected readonly selected = computed(() => {
    const [year, month, day] = this.timeService.selectedDate().split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const label = (offset: number) =>
      this.languageService.formatDayAndMonth(new Date(year, month - 1, day + offset));
    return {
      weekday: this.languageService.weekdayName(date.getDay()),
      day: `${label(0)} ${year}`,
      previous: label(-1),
      next: label(1),
    };
  });

  protected readonly week = computed(() => {
    const [year, month, day] = this.timeService.selectedDate().split('-').map(Number);
    return [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
      const date = new Date(year, month - 1, day + offset);
      return {
        offset,
        weekday: this.languageService.weekdayName(date.getDay(), 'short'),
        number: date.getDate(),
        month: this.languageService.shortMonthName(date.getMonth()),
        label: this.languageService.formatDayAndMonth(date),
        color: STAR_PERIODS[findPeriodIndex(date)].color,
      };
    });
  });
}
