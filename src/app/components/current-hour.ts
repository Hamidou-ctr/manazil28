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

/** The current hour: its planet inside a ring that fills as the hour passes, and what comes next. */
@Component({
  selector: 'app-current-hour',
  template: `
    <div class="content">
      @if (details(); as details) {
        <div class="card" [attr.data-rating]="details.rating">
          <p class="head">
            <span class="label">{{ texts().currentHour }}</span>
            <span class="day">{{ details.dayName }}</span>
          </p>

          <p class="time from">
            <bdi dir="ltr">{{ details.start }}</bdi>
          </p>
          <div class="gauge" [style.--passed]="details.percent">
            <span class="disc"><img [src]="details.image" alt="" /></span>
            <!-- A spark at the end of the filled part of the ring. -->
            <span class="spark"></span>
          </div>
          <p class="time to">
            <bdi dir="ltr">{{ details.end }}</bdi>
            @if (texts().clockSuffix; as suffix) {
              <small>{{ suffix }}</small>
            }
          </p>

          <div class="planet" aria-live="polite">
            <strong>{{ details.name }}</strong>
            <span class="rating">
              <i aria-hidden="true">{{ details.sign }}</i>
              {{ texts().ratings[details.rating] }}
            </span>
            <span class="left"
              ><span aria-hidden="true">⏳ </span><bdi dir="ltr">{{ details.left }}′</bdi></span
            >
          </div>

          <ol class="upcoming">
            @for (hour of details.upcoming; track $index) {
              <li [attr.data-rating]="hour.rating">
                <bdi dir="ltr">{{ hour.start }}</bdi>
                <img [src]="hour.image" alt="" />
                <span>{{ hour.name }}</span>
                <i aria-hidden="true">{{ hour.sign }}</i>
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
  styleUrls: [
    './current-hour-effects.css',
    './current-hour-look.css',
    './current-hour-tiles.css',
    './current-hour-phone.css',
  ],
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
    // Also after the 12th hour: the order of the planets simply continues into day or night.
    const upcoming = [1, 2, 3, 4].map((step) => {
      const next = planetOfHour(weekday, hour + step, isNight);
      const span = hourSpan(
        (hour + step) % 12,
        hour + step < 12 ? isNight : !isNight,
        this.timeService.sunrise(),
        this.timeService.sunset(),
      )!;
      return {
        start: formatTime(span.startMinute),
        image: planetImage(next),
        name: texts.planets[next],
        rating: PLANET_RATINGS[next],
        sign: RATING_SIGNS[PLANET_RATINGS[next]],
      };
    });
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
      percent: Math.min(100, (elapsed / (endMinute - startMinute)) * 100),
      left: Math.max(0, Math.ceil(endMinute - startMinute - elapsed)),
      upcoming,
    };
  });
}
