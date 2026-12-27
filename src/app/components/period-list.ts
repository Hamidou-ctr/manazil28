import { Component, computed, inject, signal } from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { PeriodColor } from '../data/translations';
import { PERIOD_RATINGS } from '../logic/star-calendar';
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
        </button>
        @for (color of colors; track color) {
          <button
            type="button"
            [attr.aria-pressed]="colorFilter() === color"
            (click)="colorFilter.set(color)"
          >
            {{ texts().colors[color] }}
          </button>
        }
      </div>

      <div class="list">
        @for (period of periods(); track period.index) {
          <button
            type="button"
            class="period"
            [attr.data-rating]="ratings[period.color]"
            [attr.aria-pressed]="period.index === timeService.selectedPeriod()"
            (click)="timeService.selectPeriod(period.index)"
          >
            <span class="swatch" [class]="period.color"></span>
            <span>{{ period.index + 1 }}</span>
            <span>{{ languageService.formatPeriod(period.index) }}</span>
            <span>{{ texts().colors[period.color] }}</span>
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
    .list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
      gap: 2px 28px;
    }
    .period {
      display: grid;
      grid-template-columns: 28px 30px minmax(0, 1fr) auto;
      gap: 10px;
      align-items: center;
      text-align: start;
      border: 0;
      border-radius: 8px;
      padding: 8px;
    }
    .period[aria-pressed='true'] {
      color: var(--on-accent);
    }
    .period[aria-pressed='true'][data-rating='favourable'] {
      background: #8fd6a2;
    }
    .period[aria-pressed='true'][data-rating='unfavourable'] {
      background: #ff7a66;
    }
    .period[aria-pressed='true'][data-rating='ambivalent'] {
      background: #9fcdf5;
    }
    .swatch {
      width: 26px;
      height: 26px;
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
  `,
  host: { class: 'band' },
})
export class PeriodList {
  protected readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);
  protected readonly texts = this.languageService.texts;

  protected readonly ratings = PERIOD_RATINGS;
  protected readonly colors: PeriodColor[] = ['white', 'black', 'mixed'];
  protected readonly colorFilter = signal<PeriodColor | null>(null);
  protected readonly periods = computed(() => {
    const filter = this.colorFilter();
    return STAR_PERIODS.map(({ color }, index) => ({ color, index })).filter(
      (period) => filter === null || period.color === filter,
    );
  });
}
