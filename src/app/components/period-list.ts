import { Component, computed, inject, signal } from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { PeriodColor } from '../data/translations';
import { RATING_SIGNS } from '../logic/planetary-hours';
import {
  PERIOD_RATINGS,
  findPeriodIndex,
  periodProgress,
  periodRange,
} from '../logic/star-calendar';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

@Component({
  selector: 'app-period-list',
  template: `
    <div class="content">
      <h2>{{ texts().allPeriodsTitle }}</h2>

      <div class="filters">
        <button
          type="button"
          [attr.aria-pressed]="colorFilter() === null"
          (click)="colorFilter.set(null)"
        >
          {{ texts().allColors }}
          <small>{{ total }}</small>
        </button>
        @for (color of colors; track color) {
          <button
            type="button"
            [attr.aria-pressed]="colorFilter() === color"
            (click)="colorFilter.set(color)"
          >
            <span class="moon" [class]="color"></span>
            {{ texts().colors[color] }}
            <small>{{ counts[color] }}</small>
          </button>
        }
      </div>

      <div class="list">
        @for (period of periods(); track period.index) {
          <button
            type="button"
            class="period"
            [class]="period.color"
            [class.today]="period.index === todayIndex()"
            [attr.data-rating]="period.rating"
            [attr.aria-pressed]="period.index === timeService.selectedPeriod()"
            [style.animation-delay.ms]="$index * 30"
            (click)="timeService.selectPeriod(period.index)"
          >
            <span class="number">{{ period.index + 1 }}</span>
            @if (period.index === todayIndex()) {
              <span class="badge">{{ texts().today }}</span>
            }
            <!-- Around today's moon a ring shows how much of the period has passed. -->
            <span class="orbit" [style.--passed]="period.index === todayIndex() ? passed() : null">
              <span class="orb"><img src="planets/hd/moon.svg" alt="" /></span>
            </span>
            <span class="dates">
              <span>{{ period.start }}</span>
              <i aria-hidden="true">↓</i>
              <span>{{ period.end }}</span>
            </span>
            <span class="color">{{ texts().colors[period.color] }}</span>
            <span class="rating">
              <i aria-hidden="true">{{ signs[period.rating] }}</i>{{
                texts().ratings[period.rating]
              }}
            </span>
          </button>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .content {
      display: grid;
      gap: 22px;
    }
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .filters button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .filters .moon {
      inline-size: 16px;
      aspect-ratio: 1;
      border: 2px solid var(--ink);
      border-radius: 50%;
    }
    .filters .white {
      background: var(--ink);
    }
    .filters .black {
      background: var(--deep);
    }
    .filters .mixed {
      background: linear-gradient(90deg, var(--ink) 50%, var(--deep) 50%);
    }
    small {
      font-size: 19px;
      opacity: 0.75;
    }
  `,
  styleUrls: ['./period-list-effects.css', './period-list-phone.css', './period-list-today.css'],
  host: { class: 'band' },
})
export class PeriodList {
  protected readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);
  protected readonly texts = this.languageService.texts;
  protected readonly signs = RATING_SIGNS;

  protected readonly colors: PeriodColor[] = ['white', 'black', 'mixed'];
  protected readonly total = STAR_PERIODS.length;
  protected readonly counts = Object.fromEntries(
    this.colors.map((color) => [color, STAR_PERIODS.filter((p) => p.color === color).length]),
  ) as Record<PeriodColor, number>;
  protected readonly colorFilter = signal<PeriodColor | null>(null);
  protected readonly todayIndex = computed(() => findPeriodIndex(this.timeService.now()));
  protected readonly passed = computed(() => periodProgress(this.timeService.now()) * 100);
  protected readonly periods = computed(() => {
    const filter = this.colorFilter();
    return STAR_PERIODS.map(({ color }, index) => {
      const { start, end } = periodRange(index);
      return {
        color,
        index,
        rating: PERIOD_RATINGS[color],
        start: this.languageService.formatDayAndMonth(start),
        end: this.languageService.formatDayAndMonth(end),
      };
    }).filter((period) => filter === null || period.color === filter);
  });
}
