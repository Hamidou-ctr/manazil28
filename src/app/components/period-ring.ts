import { Component, computed, inject } from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { PERIOD_RATINGS } from '../logic/star-calendar';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

const STEP = (2 * Math.PI) / STAR_PERIODS.length;
const GAP = 0.012;

function point(radius: number, angle: number): string {
  return `${(radius * Math.sin(angle)).toFixed(1)} ${(-radius * Math.cos(angle)).toFixed(1)}`;
}

/** SVG path for a ring segment between two radii and two angles. */
function segmentPath(outer: number, inner: number, from: number, to: number): string {
  return (
    `M${point(outer, from)}A${outer} ${outer} 0 0 1 ${point(outer, to)}` +
    `L${point(inner, to)}A${inner} ${inner} 0 0 0 ${point(inner, from)}Z`
  );
}

@Component({
  selector: 'app-period-ring',
  template: `
    <svg viewBox="-300 -300 600 600" aria-hidden="true" [attr.data-rating]="rating()">
      @for (segment of segments(); track segment.index) {
        <g (click)="timeService.selectPeriod(segment.index)">
          <path
            [attr.d]="segment.path"
            [class]="segment.color"
            [class.selected]="segment.selected"
          />
          @if (segment.color === 'mixed') {
            <path class="half" [attr.d]="segment.halfPath" />
          }
        </g>
      }
      <circle class="moon" r="188" />
      <g class="crater">
        <circle cx="-98" cy="-112" r="26" />
        <circle cx="118" cy="-92" r="17" />
        <circle cx="-134" cy="64" r="15" />
        <circle cx="88" cy="134" r="28" />
        <circle cx="-54" cy="146" r="12" />
      </g>
    </svg>
    <div class="center" aria-live="polite">
      <strong>{{ languageService.texts().colors[color()] }}</strong>
      <b>{{ languageService.texts().ratings[rating()] }}</b>
      <span>{{ languageService.formatPeriod(timeService.selectedPeriod()) }}</span>
      <span>{{ timeService.selectedPeriod() + 1 }} / {{ segments().length }}</span>
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
      max-width: 580px;
      margin-inline: auto;
    }
    svg {
      display: block;
      width: 100%;
    }
    g {
      cursor: pointer;
    }
    path {
      fill: var(--deep);
      stroke: #7fa0a6;
      stroke-width: 1.5;
    }
    path.white,
    path.half {
      fill: var(--ink);
    }
    /* Same meaning as for the hours: green, red and blue. */
    svg[data-rating='favourable'] {
      --rating: #8fd6a2;
    }
    svg[data-rating='unfavourable'] {
      --rating: #ff7a66;
    }
    svg[data-rating='ambivalent'] {
      --rating: #9fcdf5;
    }
    .moon {
      fill: var(--rating);
    }
    path.selected {
      stroke: var(--rating);
      stroke-width: 7;
    }
    path.half {
      stroke: none;
    }
    .crater {
      fill: #0000001a;
      cursor: default;
    }
    .center {
      position: absolute;
      inset: 27%;
      display: grid;
      place-content: center;
      gap: 2px;
      text-align: center;
      color: var(--deep);
      pointer-events: none;
    }
    strong {
      font: 700 clamp(24px, 4.4vw, 44px) / 1.1 var(--title-font);
    }
    b {
      font-size: 17px;
      font-weight: 600;
    }
    span {
      font-size: 14px;
      line-height: 1.35;
    }
    :host-context(html[lang^='fuf']) strong {
      font-size: clamp(19px, 2.6vw, 32px);
    }
    @media (max-width: 640px) {
      :host {
        max-width: 400px;
      }
      strong {
        font-size: 28px;
      }
    }
  `,
})
export class PeriodRing {
  protected readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);

  protected readonly color = computed(() => STAR_PERIODS[this.timeService.selectedPeriod()].color);

  protected readonly rating = computed(() => PERIOD_RATINGS[this.color()]);

  protected readonly segments = computed(() =>
    STAR_PERIODS.map((period, index) => {
      const selected = index === this.timeService.selectedPeriod();
      const outer = selected ? 294 : 276;
      const from = index * STEP + GAP;
      const to = (index + 1) * STEP - GAP;
      return {
        index,
        selected,
        color: period.color,
        path: segmentPath(outer, 206, from, to),
        halfPath: segmentPath(outer - (selected ? 4 : 1), 207, from + 0.01, (from + to) / 2),
      };
    }),
  );
}
