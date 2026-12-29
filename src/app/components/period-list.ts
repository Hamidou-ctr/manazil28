import { Component, computed, inject, signal } from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { PeriodColor } from '../data/translations';
import { RATING_SIGNS } from '../logic/planetary-hours';
import { PERIOD_RATINGS, findPeriodIndex, periodProgress } from '../logic/star-calendar';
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
            [class.today]="period.index === todayIndex()"
            [attr.data-rating]="period.rating"
            [attr.aria-pressed]="period.index === timeService.selectedPeriod()"
            [style.animation-delay.ms]="$index * 30"
            (click)="timeService.selectPeriod(period.index)"
          >
            <span class="top">
              <span class="moon" [class]="period.color"></span>
              <span class="number">{{ period.index + 1 }}</span>
              @if (period.index === todayIndex()) {
                <span class="badge">{{ texts().today }}</span>
              }
            </span>
            <span class="dates">{{ languageService.formatPeriod(period.index) }}</span>
            @if (period.index === todayIndex()) {
              <span class="passed" aria-hidden="true">
                <span [style.inline-size.%]="passed()"></span>
              </span>
            }
            <span class="bottom">
              <span>{{ texts().colors[period.color] }}</span>
              <span class="rating">
                <i aria-hidden="true">{{ signs[period.rating] }}</i>{{
                  texts().ratings[period.rating]
                }}
              </span>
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
      gap: 20px;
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
    }
    small {
      font-size: 12px;
      opacity: 0.75;
    }
    .list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
      gap: 12px;
    }
    /* Same meaning as for the hours: green, red and blue. */
    [data-rating='favourable'] {
      --rating: #8fd6a2;
    }
    [data-rating='unfavourable'] {
      --rating: var(--bad);
    }
    [data-rating='ambivalent'] {
      --rating: #9fcdf5;
    }
    .period {
      display: grid;
      align-content: space-between;
      gap: 10px;
      padding: 14px 16px;
      text-align: start;
      border: 1px solid #1d4450;
      border-inline-start: 5px solid var(--rating);
      border-radius: 16px;
      background: var(--deep);
      transition:
        transform 0.15s,
        background-color 0.15s;
    }
    .period:hover {
      transform: translateY(-2px);
    }
    .period.today {
      border-color: var(--rating);
    }
    .period[aria-pressed='true'] {
      background: var(--rating);
      border-color: var(--rating);
      color: var(--deep);
      box-shadow: 0 0 22px -6px var(--rating);
    }
    .period[aria-pressed='true'] .moon {
      border-color: var(--deep);
    }
    .top,
    .bottom {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .bottom {
      flex-wrap: wrap;
      justify-content: space-between;
      font-size: 14px;
    }
    .moon {
      flex: none;
      inline-size: 26px;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 2px solid var(--ink);
    }
    .white {
      background: var(--ink);
    }
    .black {
      background: var(--deep);
    }
    .mixed {
      background: linear-gradient(90deg, var(--ink) 50%, var(--deep) 50%);
    }
    .number {
      font: 700 24px / 1 var(--title-font);
    }
    .badge {
      margin-inline-start: auto;
      padding: 1px 10px;
      border-radius: 999px;
      background: var(--ink);
      color: var(--deep);
      font-size: 12px;
      font-weight: 600;
    }
    .dates {
      font-size: 17px;
      font-weight: 600;
      line-height: 1.35;
    }
    .rating {
      display: inline-flex;
      gap: 6px;
      padding: 1px 10px;
      border-radius: 999px;
      background: var(--deep);
      color: var(--rating);
      font-weight: 600;
    }
    i {
      font-style: normal;
    }
    /* A coloured stripe instead of the single-colour border. */
    .period[data-rating='ambivalent'] {
      border-inline-start-color: transparent;
      background:
        var(--mixed) left / 5px 100% no-repeat border-box,
        var(--deep);
    }
    :host-context([dir='rtl']) .period[data-rating='ambivalent'] {
      background-position: right, left;
    }
    .period[data-rating='ambivalent'] .rating {
      background: var(--mixed);
      color: var(--deep);
    }
    .period[aria-pressed='true'][data-rating='ambivalent'] {
      border-color: transparent;
      background: var(--mixed) border-box;
    }
    .period[aria-pressed='true'][data-rating='ambivalent'] .rating {
      background: var(--deep);
      color: var(--ink);
    }
    .period[data-rating='unfavourable'] .rating {
      background: var(--bad);
      color: var(--on-bad);
    }
    .period[aria-pressed='true'][data-rating='unfavourable'] {
      color: var(--on-bad);
    }
    .period[aria-pressed='true'][data-rating='unfavourable'] .moon {
      border-color: var(--on-bad);
    }
    .period[aria-pressed='true'][data-rating='unfavourable'] .rating {
      background: var(--deep);
    }
  `,
  styleUrl: './period-list-effects.css',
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
    return STAR_PERIODS.map(({ color }, index) => ({
      color,
      index,
      rating: PERIOD_RATINGS[color],
    })).filter((period) => filter === null || period.color === filter);
  });
}
