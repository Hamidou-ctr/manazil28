import { Component, computed, inject } from '@angular/core';
import {
  PLANET_RATINGS,
  RATING_SIGNS,
  formatTime,
  hourSpan,
  planetImage,
  planetOfHour,
} from '../logic/planetary-hours';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

/** The current hour as a large countdown: the ring empties until the next hour starts. */
@Component({
  selector: 'app-current-hour',
  template: `
    <div class="content">
      @if (details(); as details) {
        <div class="card" [attr.data-rating]="details.rating">
          <p class="head">{{ texts().currentHour }} · {{ details.dayName }}</p>
          <!-- The bright part of the ring is the time that is still left. -->
          <div class="ring" [style.--passed]="details.percent">
            <div class="face">
              <img [src]="details.image" alt="" />
              <bdi class="count" dir="ltr">{{ details.left }}′</bdi>
              <span aria-hidden="true">⏳</span>
            </div>
          </div>
          <strong>{{ details.name }}</strong>
          <p class="meta">
            <span class="rating">{{ details.sign }} {{ texts().ratings[details.rating] }}</span>
            <span class="time">
              <bdi dir="ltr">{{ details.start }} – {{ details.end }}</bdi>
              <small>{{ texts().clockSuffix }}</small>
            </span>
          </p>
          <ol class="upcoming">
            @for (hour of details.upcoming; track $index) {
              <li [attr.data-rating]="hour.rating">
                <img [src]="hour.image" alt="" />
                <span>{{ hour.name }}</span>
                <bdi dir="ltr">{{ hour.start }}</bdi>
                <span class="hidden">{{ texts().ratings[hour.rating] }}</span>
              </li>
            }
          </ol>
        </div>
      } @else {
        <p class="card">{{ texts().sunTimesError }}</p>
      }
    </div>
  `,
  styleUrls: ['./current-hour.css', './current-hour-phone.css'],
  host: { class: 'band' },
})
export class CurrentHour {
  private readonly languageService = inject(LanguageService);
  private readonly timeService = inject(TimeService);
  protected readonly texts = this.languageService.texts;

  protected readonly details = computed(() => {
    const current = this.timeService.currentHour();
    if (!current) {
      return null;
    }
    const texts = this.texts();
    const { weekday, hour, isNight, planet, startMinute, endMinute } = current;
    const rating = PLANET_RATINGS[planet];
    const now = this.timeService.now();
    const minute = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const elapsed = (minute - startMinute + 1440) % 1440;
    const sunrise = this.timeService.sunrise();
    const sunset = this.timeService.sunset();
    // Also after the 12th hour: the order of the planets simply continues into day or night.
    const hourAt = (step: number) => {
      const planetThen = planetOfHour(weekday, hour + step, isNight);
      const index = hour + step;
      const span = hourSpan(index % 12, index < 12 ? isNight : !isNight, sunrise, sunset)!;
      return {
        start: formatTime(span.startMinute),
        image: planetImage(planetThen),
        name: texts.planets[planetThen],
        rating: PLANET_RATINGS[planetThen],
      };
    };
    return {
      image: planetImage(planet),
      name: texts.planets[planet],
      rating,
      sign: RATING_SIGNS[rating],
      dayName: isNight
        ? `${this.languageService.nightName(weekday)} · ${texts.night}`
        : `${this.languageService.weekdayName(weekday)} · ${texts.day}`,
      start: formatTime(startMinute),
      end: formatTime(endMinute),
      left: Math.max(0, Math.ceil(endMinute - startMinute - elapsed)),
      percent: Math.min(100, (elapsed / (endMinute - startMinute)) * 100),
      upcoming: [1, 2, 3].map(hourAt),
    };
  });
}
