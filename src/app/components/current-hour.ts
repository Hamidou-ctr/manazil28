import { Component, computed, inject } from '@angular/core';
import { PLANET_RATINGS, formatTime } from '../logic/planetary-hours';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

@Component({
  selector: 'app-current-hour',
  template: `
    <div class="content" aria-live="polite">
      @if (details(); as details) {
        <strong>{{ details.planet }}</strong>
        <div>
          <p>{{ texts().currentHour }} · {{ details.rating }}</p>
          <p>
            {{ details.dayName }} · {{ texts().hour }} {{ details.hour }} ·
            <bdi dir="ltr">{{ details.timeRange }}</bdi>
          </p>
        </div>
      } @else {
        <p>{{ texts().sunTimesError }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      background: var(--accent);
      color: var(--on-accent);
    }
    .content {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 8px clamp(20px, 5vw, 72px);
      align-items: center;
    }
    strong {
      font: 700 clamp(40px, 8vw, 84px) / 1.05 var(--title-font);
    }
    p {
      font-size: 17px;
    }
    bdi {
      white-space: nowrap;
    }
    @media (max-width: 640px) {
      .content {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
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
    return {
      planet: texts.planets[current.planet],
      rating: texts.ratings[PLANET_RATINGS[current.planet]],
      dayName: current.isNight
        ? `${this.languageService.nightName(current.weekday)} · ${texts.night}`
        : `${this.languageService.weekdayName(current.weekday)} · ${texts.day}`,
      hour: current.hour + 1,
      timeRange: `${formatTime(current.startMinute)} – ${formatTime(current.endMinute)}`,
    };
  });
}
