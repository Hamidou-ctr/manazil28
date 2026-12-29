import { Component, computed, inject } from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { RATING_SIGNS } from '../logic/planetary-hours';
import { PERIOD_RATINGS, findPeriodIndex, periodRange } from '../logic/star-calendar';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

const STEP = (2 * Math.PI) / STAR_PERIODS.length;
const GAP = 0.014;
const DAY = 24 * 60 * 60 * 1000;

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

/** Where a date sits on the ring. Every period has the same width, whatever its length in days. */
function angleOf(date: Date): number {
  const day = new Date(2026, date.getMonth(), date.getDate());
  const index = findPeriodIndex(day);
  const { start, end } = periodRange(index);
  // The last period runs past New Year.
  const passed = (day.getTime() - start.getTime()) / DAY;
  const length = (end.getTime() - start.getTime()) / DAY + 1;
  const year = 365;
  const fraction = ((passed + year) % year) / ((length + year) % year);
  return (index + fraction) * STEP;
}

@Component({
  selector: 'app-period-ring',
  template: `
    <svg viewBox="-340 -340 680 680" aria-hidden="true" [attr.data-rating]="rating()">
      <defs>
        <radialGradient id="ring-moon" cx="38%" cy="32%" r="75%">
          <stop class="light" offset="0" />
          <stop class="middle" offset="0.6" />
          <stop class="shade" offset="1" />
        </radialGradient>
        <linearGradient id="ring-mixed" x1="0" y1="0" x2="1" y2="1">
          <stop class="mixed-1" offset="0" />
          <stop class="mixed-2" offset="0.3" />
          <stop class="mixed-3" offset="0.55" />
          <stop class="mixed-4" offset="0.78" />
          <stop class="mixed-5" offset="1" />
        </linearGradient>
      </defs>

      <circle class="orbit" r="300" />
      <!-- A comet with a fading tail circles the ring. -->
      <g class="comet">
        <path d="M-118 -275.8A300 300 0 0 1 0 -300" />
        <circle cy="-300" r="4.5" />
      </g>

      @for (segment of segments(); track segment.index) {
        <g
          class="segment"
          [style.animation-delay.ms]="segment.index * 35"
          [class.selected]="segment.selected"
          (click)="timeService.selectPeriod(segment.index)"
        >
          <path [attr.d]="segment.path" [class]="segment.color" />
          @if (segment.color === 'mixed') {
            <path class="half" [attr.d]="segment.halfPath" />
          }
        </g>
      }

      @for (month of months(); track $index) {
        <path class="tick" [attr.d]="month.tick" />
        <text [attr.x]="month.x" [attr.y]="month.y">{{ month.name }}</text>
      }

      <circle class="today" r="7" [attr.cx]="today().x" [attr.cy]="today().y" />

      <circle class="halo" r="196" />
      <circle class="halo late" r="196" />
      <circle
        class="moon"
        r="186"
        [attr.fill]="rating() === 'ambivalent' ? 'url(#ring-mixed)' : 'url(#ring-moon)'"
      />
      <g class="crater">
        <circle cx="-98" cy="-112" r="26" />
        <circle cx="118" cy="-92" r="17" />
        <circle cx="-134" cy="64" r="15" />
        <circle cx="88" cy="128" r="28" />
        <circle cx="-54" cy="142" r="12" />
      </g>
      <circle class="inner-line" r="170" />
    </svg>

    <div class="center" aria-live="polite">
      <span class="number"
        ><bdi dir="ltr">{{ timeService.selectedPeriod() + 1 }} / {{ segments().length }}</bdi></span
      >
      <strong>{{ languageService.texts().colors[color()] }}</strong>
      <b [attr.data-rating]="rating()">
        <i aria-hidden="true">{{ sign() }}</i>{{ languageService.texts().ratings[rating()] }}
      </b>
      <span>{{ languageService.formatPeriod(timeService.selectedPeriod()) }}</span>
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
      max-width: 620px;
      margin-inline: auto;
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
    }
    /* Same meaning as for the hours: green, red and blue. */
    svg[data-rating='favourable'] {
      --light: #d3f6dc;
      --rating: #8fd6a2;
      --shade: #5fb47a;
    }
    svg[data-rating='unfavourable'] {
      --light: var(--bad-light);
      --rating: var(--bad);
      --shade: var(--bad-shade);
    }
    svg[data-rating='ambivalent'] {
      --light: #dcefff;
      --rating: #9fcdf5;
      --shade: #6ea6dc;
    }
    .mixed-1 {
      stop-color: var(--mixed-1);
    }
    .mixed-2 {
      stop-color: var(--mixed-2);
    }
    .mixed-3 {
      stop-color: var(--mixed-3);
    }
    .mixed-4 {
      stop-color: var(--mixed-4);
    }
    .mixed-5 {
      stop-color: var(--mixed-5);
    }
    .light {
      stop-color: var(--light);
    }
    .middle {
      stop-color: var(--rating);
    }
    .shade {
      stop-color: var(--shade);
    }
    .orbit,
    .inner-line {
      fill: none;
      stroke: #7fa0a633;
      stroke-width: 1.5;
      stroke-dasharray: 2 7;
    }
    .inner-line {
      stroke: #071b2240;
    }
    .segment {
      cursor: pointer;
    }
    .segment path {
      fill: var(--deep);
      stroke: #7fa0a699;
      stroke-width: 1.5;
      stroke-linejoin: round;
      transition: filter 0.2s;
    }
    .segment:hover path {
      filter: brightness(1.25);
    }
    .segment path.white,
    .segment path.half {
      fill: var(--ink);
    }
    .segment path.half {
      stroke: none;
    }
    .segment.selected {
      filter: drop-shadow(0 0 10px var(--rating));
    }
    .segment.selected path:first-child {
      stroke: var(--rating);
      stroke-width: 7;
    }
    .tick {
      stroke: #7fa0a6;
      stroke-width: 2;
    }
    text {
      fill: var(--soft);
      font-size: 17px;
      text-anchor: middle;
      dominant-baseline: central;
    }
    .today {
      fill: var(--accent);
      stroke: var(--ink);
      stroke-width: 2.5;
    }
    .moon {
      filter: drop-shadow(0 0 22px var(--rating));
    }
    .crater {
      fill: #00000014;
      stroke: #ffffff30;
      stroke-width: 1.5;
    }
    .center {
      position: absolute;
      inset: 25%;
      display: grid;
      align-content: center;
      justify-items: center;
      gap: 4px;
      text-align: center;
      color: var(--deep);
      pointer-events: none;
    }
    strong {
      font: 700 clamp(30px, 5vw, 58px) / 1.05 var(--title-font);
    }
    b {
      display: inline-flex;
      gap: 6px;
      margin-block: 4px 6px;
      padding: 4px 16px;
      border-radius: 999px;
      background: var(--deep);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.4;
    }
    b[data-rating='favourable'] {
      color: #9ddcae;
    }
    b[data-rating='unfavourable'] {
      color: var(--bad);
    }
    b[data-rating='ambivalent'] {
      color: #9fcdf5;
    }
    i {
      font-style: normal;
    }
    span {
      font-size: 15px;
      font-weight: 600;
      line-height: 1.35;
    }
    .number {
      font-size: 13px;
      font-weight: 400;
    }
    :host-context(html[lang^='fuf']) strong {
      font-size: clamp(19px, 2.6vw, 32px);
    }
    @media (max-width: 640px) {
      :host {
        max-width: 420px;
      }
      text {
        font-size: 24px;
      }
      strong {
        font-size: 30px;
      }
      b {
        margin-block: 0;
        padding: 1px 12px;
        font-size: 13px;
      }
      span {
        font-size: 12px;
      }
    }
    svg[data-rating='ambivalent'] .segment.selected path:first-child {
      stroke: url(#ring-mixed);
    }
    b[data-rating='ambivalent'] {
      background: var(--mixed);
      color: var(--deep);
      box-shadow: 0 0 0 2px var(--deep);
    }
    svg[data-rating='unfavourable'] + .center {
      color: var(--on-bad);
    }
    b[data-rating='unfavourable'] {
      color: var(--on-bad);
    }
    .orbit,
    .inner-line {
      animation: turn 90s linear infinite;
    }
    .inner-line {
      animation-direction: reverse;
      stroke: #ffffff40;
    }
    .comet {
      animation: turn 24s linear infinite;
      pointer-events: none;
    }
    .comet path {
      fill: none;
      stroke: var(--accent);
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-dasharray: 40 6 30 8 20 10 10 200;
      opacity: 0.5;
    }
    .comet circle {
      fill: var(--ink);
      filter: drop-shadow(0 0 8px var(--accent));
    }
    .segment {
      animation: appear 0.6s ease-out both;
    }
    .moon {
      stroke: #ffffff4d;
      stroke-width: 2;
      filter: drop-shadow(0 0 30px var(--rating)) drop-shadow(0 0 8px #ffffff33);
    }
    .halo {
      fill: none;
      stroke: #f6f0e1;
      stroke-width: 1.5;
      opacity: 0;
      pointer-events: none;
      animation: pulse 4s ease-out infinite;
    }
    .halo.late {
      animation-delay: 2s;
    }
    @keyframes turn {
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    @keyframes pulse {
      from {
        opacity: 0.45;
        transform: scale(0.95);
      }
      to {
        opacity: 0;
        transform: scale(1.08);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .orbit,
      .inner-line,
      .comet,
      .segment,
      .halo {
        animation: none;
      }
    }
  `,
})
export class PeriodRing {
  protected readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);

  protected readonly color = computed(() => STAR_PERIODS[this.timeService.selectedPeriod()].color);
  protected readonly rating = computed(() => PERIOD_RATINGS[this.color()]);
  protected readonly sign = computed(() => RATING_SIGNS[this.rating()]);

  protected readonly segments = computed(() =>
    STAR_PERIODS.map((period, index) => {
      const selected = index === this.timeService.selectedPeriod();
      const outer = selected ? 294 : 274;
      const from = index * STEP + GAP;
      const to = (index + 1) * STEP - GAP;
      return {
        index,
        selected,
        color: period.color,
        path: segmentPath(outer, 208, from, to),
        halfPath: segmentPath(outer - (selected ? 4 : 1), 209, from + 0.01, (from + to) / 2),
      };
    }),
  );

  protected readonly months = computed(() =>
    Array.from({ length: 12 }, (_, month) => {
      const angle = angleOf(new Date(2026, month, 1));
      return {
        name: this.languageService.shortMonthName(month),
        tick: `M${point(295, angle)}L${point(305, angle)}`,
        x: (322 * Math.sin(angle)).toFixed(1),
        y: (-322 * Math.cos(angle)).toFixed(1),
      };
    }),
  );

  protected readonly today = computed(() => {
    const angle = angleOf(this.timeService.now());
    return { x: 300 * Math.sin(angle), y: -300 * Math.cos(angle) };
  });
}
