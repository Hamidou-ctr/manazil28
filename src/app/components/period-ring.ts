import { Component, computed, inject } from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { RATING_SIGNS } from '../logic/planetary-hours';
import {
  PERIOD_RATINGS,
  findPeriodIndex,
  periodProgress,
  periodRange,
} from '../logic/star-calendar';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

const STEP = (2 * Math.PI) / STAR_PERIODS.length;

function point(radius: number, angle: number): string {
  return `${(radius * Math.sin(angle)).toFixed(1)} ${(-radius * Math.cos(angle)).toFixed(1)}`;
}

/** Where a date sits on the wheel. Every period has the same width, whatever its length in days. */
function angleOf(date: Date): number {
  return (findPeriodIndex(date) + periodProgress(date)) * STEP;
}

/** The wheel of the 28 periods: one little moon for each, and the chosen one large in the middle. */
@Component({
  selector: 'app-period-ring',
  template: `
    <svg viewBox="-345 -345 690 690" aria-hidden="true" [attr.data-rating]="rating()">
      <defs>
        <radialGradient id="ring-light" cx="35%" cy="30%" r="75%">
          <stop offset="0" stop-color="#ffffff" />
          <stop offset="0.6" stop-color="#f3ead2" />
          <stop offset="1" stop-color="#b9ad8e" />
        </radialGradient>
        <radialGradient id="ring-dark" cx="35%" cy="30%" r="75%">
          <stop offset="0" stop-color="#34405f" />
          <stop offset="1" stop-color="#070b18" />
        </radialGradient>
        <linearGradient id="ring-rainbow" x1="0" y1="0" x2="1" y2="1">
          <stop class="mixed-1" offset="0" />
          <stop class="mixed-2" offset="0.3" />
          <stop class="mixed-3" offset="0.55" />
          <stop class="mixed-4" offset="0.78" />
          <stop class="mixed-5" offset="1" />
        </linearGradient>
        <radialGradient id="ring-cloud">
          <stop class="cloud" offset="0.35" stop-opacity="0.45" />
          <stop class="cloud" offset="1" stop-opacity="0" />
        </radialGradient>
      </defs>

      <circle r="300" fill="url(#ring-cloud)" />
      <circle class="track" r="258" />
      <circle class="track fine" r="228" />
      <circle class="track year" r="298" />
      <path class="passed" [attr.d]="today().arc" />

      @for (month of months(); track $index) {
        <path class="tick" [attr.d]="month.tick" />
        <text class="month" [attr.x]="month.x" [attr.y]="month.y">{{ month.name }}</text>
      }

      @for (moon of moons(); track moon.index) {
        <g
          class="bead"
          [class]="moon.color"
          [class.selected]="moon.selected"
          [attr.transform]="moon.place"
          [attr.data-rating]="moon.rating"
          (click)="timeService.selectPeriod(moon.index)"
        >
          <g class="body" [style.animation-delay.ms]="moon.index * 40">
            @if (moon.selected) {
              <circle class="halo" r="29" />
            }
            <circle class="ball" r="22" />
            @if (moon.color === 'mixed') {
              <path class="half" d="M0 -22A22 22 0 0 0 0 22Z" />
            }
            <circle class="crater" cx="-9" cy="-9" r="5" />
            <circle class="crater" cx="10" cy="8" r="4" />
            <circle class="rim" r="22" />
            <text class="number">{{ moon.index + 1 }}</text>
          </g>
        </g>
      }

      <circle class="today" r="8" [attr.cx]="today().x" [attr.cy]="today().y" />

      <!-- The chosen moon: fully lit, dark, or half and half. -->
      <circle class="glow" cy="-88" r="84" />
      <image href="planets/hd/moon.svg" x="-95" y="-183" width="190" height="190" />
      @if (color() === 'black') {
        <circle class="shadow" cy="-88" r="80" />
      } @else if (color() === 'mixed') {
        <path class="shadow" d="M0 -168A80 80 0 0 1 0 -8Z" />
      }
    </svg>

    <div class="center" aria-live="polite">
      <span class="number"
        ><bdi dir="ltr">{{ timeService.selectedPeriod() + 1 }} / {{ moons().length }}</bdi></span
      >
      <strong>{{ languageService.texts().colors[color()] }}</strong>
      <b [attr.data-rating]="rating()">
        <i aria-hidden="true">{{ sign() }}</i>{{ languageService.texts().ratings[rating()] }}
      </b>
      <!-- Two lines, so that the dates do not reach the moons of the ring. -->
      <span
        ><bdi>{{ dates().start }} –</bdi><br /><bdi>{{ dates().end }}</bdi></span
      >
    </div>
  `,
  styleUrl: './period-ring-effects.css',
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
      max-width: 640px;
      margin-inline: auto;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
    }
    .center {
      position: absolute;
      inset: 51% 22% 14%;
      display: grid;
      align-content: start;
      justify-items: center;
      gap: 3px;
      text-align: center;
      pointer-events: none;
    }
    strong {
      font: 700 clamp(36px, 4.2vw, 62px) / 1.05 var(--title-font);
      text-shadow: 0 0 24px #ffffff66;
    }
    b {
      display: inline-flex;
      gap: 6px;
      margin-block: 3px;
      padding: 4px 16px;
      border-radius: 999px;
      font-size: 21px;
      line-height: 1.4;
      color: var(--deep);
    }
    b[data-rating='favourable'] {
      background: #8fd6a2;
    }
    b[data-rating='unfavourable'] {
      background: var(--bad);
      color: var(--on-bad);
    }
    b[data-rating='ambivalent'] {
      background: var(--mixed);
    }
    i {
      font-style: normal;
    }
    span {
      font-size: 21px;
      font-weight: 600;
      line-height: 1.35;
    }
    .number {
      font-size: 18px;
      color: var(--soft);
    }
    :host-context(html[lang^='fuf']) strong {
      font-size: clamp(25px, 2.4vw, 38px);
    }
    @media (max-width: 640px) {
      :host {
        max-width: 440px;
      }
      strong {
        font-size: 28px;
      }
      b {
        margin-block: 0;
        padding: 0 10px;
        font-size: 15px;
      }
      .center {
        inset-block-start: 49.5%;
        gap: 0;
      }
      span {
        font-size: 14px;
        line-height: 1.15;
      }
      .number {
        font-size: 14px;
      }
    }
  `,
})
export class PeriodRing {
  protected readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);

  protected readonly dates = computed(() => {
    const { start, end } = periodRange(this.timeService.selectedPeriod());
    return {
      start: this.languageService.formatDayAndMonth(start),
      end: this.languageService.formatDayAndMonth(end),
    };
  });

  protected readonly color = computed(() => STAR_PERIODS[this.timeService.selectedPeriod()].color);
  protected readonly rating = computed(() => PERIOD_RATINGS[this.color()]);
  protected readonly sign = computed(() => RATING_SIGNS[this.rating()]);

  protected readonly moons = computed(() =>
    STAR_PERIODS.map((period, index) => {
      const angle = (index + 0.5) * STEP;
      return {
        index,
        color: period.color,
        rating: PERIOD_RATINGS[period.color],
        selected: index === this.timeService.selectedPeriod(),
        place: `translate(${point(258, angle)})`,
      };
    }),
  );

  protected readonly months = computed(() =>
    Array.from({ length: 12 }, (_, month) => {
      const angle = angleOf(new Date(2026, month, 1));
      return {
        name: this.languageService.shortMonthName(month),
        tick: `M${point(299, angle)}L${point(307, angle)}`,
        x: (324 * Math.sin(angle)).toFixed(1),
        y: (-324 * Math.cos(angle)).toFixed(1),
      };
    }),
  );

  /** The part of the year up to today, as an arc that ends in a shining point. */
  protected readonly today = computed(() => {
    const angle = angleOf(this.timeService.now());
    return {
      x: 298 * Math.sin(angle),
      y: -298 * Math.cos(angle),
      arc: `M${point(298, 0)}A298 298 0 ${angle > Math.PI ? 1 : 0} 1 ${point(298, angle)}`,
    };
  });
}
