import { Component, computed, inject } from '@angular/core';
import {
  PLANET_RATINGS,
  RATING_SIGNS,
  formatTime,
  planetImage,
  planetOfHour,
} from '../logic/planetary-hours';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

@Component({
  selector: 'app-current-hour',
  template: `
    <div class="content">
      @if (details(); as details) {
        <div class="card" [attr.data-rating]="details.rating">
          <img class="watermark" [src]="details.image" alt="" />
          <span class="symbol"><img [src]="details.image" alt="" /></span>

          <div class="planet" aria-live="polite">
            <p class="label">{{ texts().currentHour }}</p>
            <strong>{{ details.name }}</strong>
            <span class="rating" [class]="details.rating">
              <i aria-hidden="true">{{ details.sign }}</i>{{ texts().ratings[details.rating] }}
            </span>
          </div>

          <div class="when">
            <p class="time">
              <bdi dir="ltr">{{ details.start }} – {{ details.end }}</bdi>
              @if (texts().clockSuffix; as suffix) {
                <small>{{ suffix }}</small>
              }
            </p>
            <p>{{ details.dayName }}</p>
          </div>

          <div class="progress">
            <div class="bar" aria-hidden="true">
              <span [style.inline-size.%]="details.percent"></span>
            </div>
            <p class="next">
              <bdi dir="ltr">{{ details.end }}</bdi>
              <img class="mini" [src]="details.nextImage" alt="" />
              {{ details.nextName }}
            </p>
          </div>
        </div>
      } @else {
        <p class="card">{{ texts().sunTimesError }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .card {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 24px clamp(18px, 3vw, 36px);
      align-items: center;
      padding: clamp(20px, 3vw, 36px);
      border-radius: 28px;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--accent), white 22%),
        var(--accent) 55%,
        color-mix(in srgb, var(--accent), black 12%)
      );
      color: var(--on-accent);
      box-shadow: 0 18px 40px -20px #000a;
    }
    /* Same meaning as in the legend: green, red and blue. */
    .card[data-rating='favourable'] {
      background: linear-gradient(135deg, #b9ebc6, #8fd6a2 55%, #6fc487);
    }
    .card[data-rating='unfavourable'] {
      background: linear-gradient(135deg, var(--bad-light), var(--bad) 55%, var(--bad-shade));
    }
    p.card {
      display: block;
    }
    .symbol {
      display: grid;
      place-items: center;
      inline-size: clamp(100px, 15vw, 170px);
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(circle, #1b4d5c, var(--deep) 75%);
    }
    .planet {
      display: grid;
      justify-items: start;
      gap: 4px;
    }
    .label {
      font-size: 15px;
      font-weight: 600;
    }
    strong {
      font: 700 clamp(36px, 6vw, 68px) / 1.1 var(--title-font);
      overflow-wrap: anywhere;
    }
    .rating {
      display: inline-flex;
      gap: 6px;
      padding: 3px 14px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 600;
      background: var(--deep);
    }
    .rating i {
      font-style: normal;
    }
    .favourable {
      color: #9ddcae;
    }
    .unfavourable {
      color: var(--bad);
    }
    .ambivalent {
      color: #9fcdf5;
    }
    .when {
      text-align: end;
    }
    .time {
      /* Align with the page direction, not with the digits. */
      unicode-bidi: normal;
      font-size: clamp(24px, 3.2vw, 36px);
      font-weight: 600;
      line-height: 1.3;
      font-variant-numeric: tabular-nums;
    }
    small {
      font-size: 0.55em;
      margin-inline-start: 0.3em;
    }
    bdi {
      white-space: nowrap;
    }
    .progress {
      grid-column: 1 / -1;
      display: grid;
      gap: 8px;
    }
    .bar {
      block-size: 8px;
      border-radius: 4px;
      background: #04222a33;
      overflow: hidden;
    }
    .bar span {
      display: block;
      block-size: 100%;
      border-radius: 4px;
      background: var(--on-accent);
    }
    .next {
      justify-self: end;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      font-weight: 600;
    }
    @media (max-width: 640px) {
      .card {
        grid-template-columns: auto minmax(0, 1fr);
        gap: 16px;
        border-radius: 22px;
      }
      .when {
        grid-column: 1 / -1;
        text-align: start;
      }
    }
    .card[data-rating='ambivalent'] {
      background: var(--mixed);
    }
    .rating.ambivalent {
      background: var(--mixed);
      color: var(--deep);
      box-shadow: 0 0 0 2px var(--deep);
    }
    .card[data-rating='unfavourable'] {
      color: var(--on-bad);
    }
    .card[data-rating='unfavourable'] .bar {
      background: #ffffff40;
    }
    .card[data-rating='unfavourable'] .bar span {
      background: var(--on-bad);
    }
    .rating.unfavourable {
      color: var(--on-bad);
    }
    /* Effects: they use the text colour, so they fit every rating. */
    .card {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      border: 1px solid #ffffff59;
      box-shadow:
        0 0 55px -14px var(--glow, var(--accent)),
        inset 0 1px 0 #ffffff80;
    }
    .card[data-rating='favourable'] {
      --glow: #8fd6a2;
    }
    .card[data-rating='unfavourable'] {
      --glow: var(--bad);
    }
    .card[data-rating='ambivalent'] {
      --glow: var(--mixed-4);
    }
    /* A streak of light that crosses the card now and then. */
    .card::after {
      content: '';
      position: absolute;
      inset-block: -20%;
      inset-inline-start: 0;
      inline-size: 22%;
      background: linear-gradient(90deg, transparent, #ffffff52, transparent);
      transform: translateX(-160%) skewX(-18deg);
      pointer-events: none;
      animation: shine 7s ease-in-out infinite;
    }
    .watermark {
      position: absolute;
      z-index: -1;
      inset-inline-end: 24%;
      inset-block-start: 50%;
      translate: 0 -50%;
      inline-size: clamp(180px, 24vw, 300px);
      opacity: 0.2;
      pointer-events: none;
    }
    .symbol {
      position: relative;
      box-shadow: 0 0 30px #ffffffa6;
    }
    /* A dotted orbit with a small moon around the symbol. */
    .symbol::before,
    .symbol::after {
      content: '';
      position: absolute;
      inset: -11px;
      border-radius: 50%;
      animation: turn 30s linear infinite;
    }
    .symbol::before {
      border: 2px dashed currentColor;
      color: var(--ink);
      opacity: 0.85;
    }
    .symbol::after {
      inset: -16px;
      background: radial-gradient(circle 6px at 50% 6px, var(--deep) 95%, transparent);
      animation-duration: 8s;
    }
    .bar {
      overflow: visible;
    }
    .bar span {
      position: relative;
    }
    .bar span::after {
      content: '';
      position: absolute;
      inset-inline-end: -9px;
      inset-block-start: 50%;
      inline-size: 18px;
      block-size: 18px;
      margin-block-start: -9px;
      border: 3px solid var(--ink);
      border-radius: 50%;
      background: var(--deep);
      animation: beat 2s ease-out infinite;
    }
    .next {
      margin-block-start: 4px;
      padding: 4px 16px;
      border-radius: 999px;
      background: #ffffff38;
    }
    @keyframes turn {
      to {
        rotate: 360deg;
      }
    }
    @keyframes shine {
      0%,
      60% {
        transform: translateX(-160%) skewX(-18deg);
      }
      100% {
        transform: translateX(620%) skewX(-18deg);
      }
    }
    @keyframes beat {
      from {
        box-shadow: 0 0 0 0 #ffffffcc;
      }
      to {
        box-shadow: 0 0 0 10px #ffffff00;
      }
    }
    .symbol img {
      inline-size: 90%;
    }
    .mini {
      inline-size: 32px;
    }
  `,
  styleUrl: './current-hour-effects.css',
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
    // Also right after the 12th hour: the order of the planets simply continues.
    const next = planetOfHour(weekday, hour + 1, isNight);
    const now = this.timeService.now();
    const minute = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const elapsed = (minute - startMinute + 1440) % 1440;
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
      nextImage: planetImage(next),
      nextName: texts.planets[next],
    };
  });
}
