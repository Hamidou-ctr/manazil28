import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Planet, SpaceBody, Translation } from '../data/translations';
import { dateOfDay, dayAtPoint, yearPosition } from '../logic/year-position';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

interface Body {
  id: Planet | SpaceBody;
  /** Long and short radius of the orbit. */
  long: number;
  short: number;
  size: number;
  /** Seconds for one orbit, and where on the orbit the body starts (0 to 1). */
  seconds: number;
  start: number;
  /** Colour of the tail. */
  color: string;
}

const BODIES: Body[] = [
  {
    id: 'mercury',

    long: 110,
    short: 78,
    size: 26,
    seconds: 12,
    start: 0.1,
    color: '#d5cabd',
  },
  {
    id: 'venus',

    long: 155,
    short: 107,
    size: 36,
    seconds: 18,
    start: 0.55,
    color: '#f6c56b',
  },
  { id: 'earth', long: 205, short: 137, size: 40, seconds: 26, start: 0.82, color: '#6ec1ff' },
  {
    id: 'mars',

    long: 255,
    short: 166,
    size: 30,
    seconds: 36,
    start: 0.3,
    color: '#ff7a48',
  },
  {
    id: 'jupiter',

    long: 320,
    short: 200,
    size: 70,
    seconds: 60,
    start: 0.68,
    color: '#e9b98a',
  },
  {
    id: 'saturn',

    long: 390,
    short: 234,
    size: 86,
    seconds: 85,
    start: 0.05,
    color: '#f7e2a0',
  },
  { id: 'uranus', long: 440, short: 262, size: 48, seconds: 110, start: 0.45, color: '#a8eef2' },
  { id: 'neptune', long: 478, short: 284, size: 46, seconds: 140, start: 0.9, color: '#6f9dff' },
  { id: 'pluto', long: 520, short: 316, size: 22, seconds: 170, start: 0.2, color: '#d9c3ae' },
];

function nameOf(texts: Translation, id: Planet | SpaceBody): string {
  return { ...texts.planets, ...texts.spaceNames }[id];
}

function media(query: string): boolean {
  return globalThis.matchMedia?.(query).matches ?? false;
}

/** The sun with the planets circling around it. Not to scale. */
@Component({
  selector: 'app-solar-system',
  template: `
    <div class="content">
      <svg aria-hidden="true" #sky [attr.viewBox]="view().box" [style.font-size.px]="view().font">
        @for (star of view().stars; track $index) {
          <circle
            class="star"
            [attr.cx]="star.x"
            [attr.cy]="star.y"
            [attr.r]="star.r"
            [style.animation-delay.s]="star.delay"
          />
        }
        @for (comet of view().comets; track $index) {
          <g [class]="$index ? 'comet late' : 'comet'">
            <path [attr.d]="comet + 'l60 30'" stroke-width="1.5" opacity="0.35" />
            <path [attr.d]="comet + 'm25 12l35 18'" stroke-width="3" opacity="0.7" />
            <path [attr.d]="comet + 'm60 30l1 0'" stroke-width="7" />
          </g>
        }
        <ellipse
          class="belt"
          [attr.cx]="view().x"
          [attr.cy]="view().y"
          [attr.rx]="view().belt[0]"
          [attr.ry]="view().belt[1]"
        />
        <ellipse
          class="belt fine"
          [attr.cx]="view().x"
          [attr.cy]="view().y"
          [attr.rx]="view().belt[0] + 8"
          [attr.ry]="view().belt[1] + 6"
        />
        @for (orbit of view().orbits; track orbit.id) {
          <path class="orbit" [attr.d]="orbit.path" />
          @if (orbit.id !== 'earth' || playing()) {
            <path class="trail" [style.color]="orbit.color" [attr.d]="orbit.path" pathLength="1000">
              <animate
                attributeName="stroke-dashoffset"
                from="90"
                to="-910"
                [attr.dur]="orbit.seconds + 's'"
                repeatCount="indefinite"
              />
            </path>
          }
        }
        <!-- The part of the year that has passed, and the months. -->
        @if (!playing()) {
          <path class="passed" [attr.d]="earth().passed" />
        }
        @for (month of months(); track $index) {
          <text class="month" [attr.x]="month.x" [attr.y]="month.y">{{ month.name }}</text>
        }
        <path class="reach" [attr.d]="earth().orbit" (click)="pick($event)" />
        <image
          href="planets/hd/sun.svg"
          [attr.x]="view().x - 100"
          [attr.y]="view().y - 100"
          width="200"
          height="200"
        />
        <text [attr.x]="view().x" [attr.y]="view().y + 80 + view().font * 0.6">
          {{ texts().planets.sun }}
        </text>
        @if (current() === 'sun') {
          <circle class="now" [attr.cx]="view().x" [attr.cy]="view().y" r="82" />
        }
        @for (body of view().planets; track body.id) {
          <g>
            <image
              [attr.href]="'planets/hd/' + body.id + '.svg'"
              [attr.x]="-body.size / 2"
              [attr.y]="-body.size / 2"
              [attr.width]="body.size"
              [attr.height]="body.size"
            />
            @if (current() === body.id) {
              <circle class="now" [attr.r]="body.size / 2 + 4" />
            }
            <text [attr.y]="body.size / 2 + view().font * 0.8">{{ name(texts(), body.id) }}</text>
            <animateMotion
              [attr.dur]="body.seconds + 's'"
              [attr.path]="body.path"
              repeatCount="indefinite"
            ></animateMotion>
          </g>
        }
        <!-- Circles like the others until a day is chosen; drag it to choose one. -->
        <g
          class="earth"
          [attr.transform]="playing() ? null : 'translate(' + earth().x + ' ' + earth().y + ')'"
          (pointerdown)="grab($event)"
          (pointermove)="drag($event)"
        >
          @if (playing()) {
            <animateMotion
              [attr.dur]="earth().seconds + 's'"
              [attr.path]="earth().loop"
              repeatCount="indefinite"
            />
          }
          <circle r="44" fill="transparent" />
          <image
            href="planets/hd/earth.svg"
            [attr.x]="-earth().size / 2"
            [attr.y]="-earth().size / 2"
            [attr.width]="earth().size"
            [attr.height]="earth().size"
          />
          <text [attr.y]="earth().size / 2 + view().font * 0.8">
            {{ texts().spaceNames.earth }}
          </text>
          @if (current() === 'moon') {
            <circle class="now" r="20">
              <animateMotion dur="9s" repeatCount="indefinite" [attr.path]="moonPath" />
            </circle>
          }
          <g>
            <image href="planets/hd/moon.svg" x="-14" y="-14" width="28" height="28" />
            <text class="small" [attr.y]="14 + view().font * 0.7">{{ texts().planets.moon }}</text>
            <animateMotion dur="9s" repeatCount="indefinite" [attr.path]="moonPath" />
          </g>
        </g>
      </svg>

      <div class="year">
        <button
          type="button"
          class="play"
          [attr.aria-label]="texts().spaceNames.earth"
          [attr.aria-pressed]="playing()"
          (click)="playing.set(!playing())"
        >
          {{ playing() ? '❚❚' : '▶' }}
        </button>
        <output>{{ earth().label }}</output>
        <input
          #slider
          type="range"
          min="0"
          [max]="earth().days - 1"
          [value]="earth().day"
          [attr.aria-label]="texts().dateLabel"
          [attr.aria-valuetext]="earth().label"
          (input)="choose(+slider.value)"
        />
        <button type="button" (click)="today()">{{ texts().today }}</button>
      </div>
    </div>
  `,
  styleUrl: './solar-system-effects.css',
  styles: `
    :host {
      display: block;
      padding-inline: 8px;
    }
    .content {
      max-width: 1700px;
    }
    svg {
      display: block;
      inline-size: 100%;
      max-block-size: max(94vh, 480px);
      border: 1px solid #1d4450;
      border-radius: 28px;
    }
    .orbit {
      fill: none;
      stroke: #9fcdf5;
      stroke-opacity: 0.22;
    }
    .small {
      font-size: 0.8em;
    }
    .passed {
      fill: none;
      stroke: #6ec1ff;
      stroke-width: 3px;
      stroke-linecap: round;
    }
    .month {
      font-size: 0.65em;
      dominant-baseline: central;
      fill: #9fcdf5;
    }
    .reach {
      fill: none;
      stroke: transparent;
      stroke-width: 56px;
      cursor: pointer;
    }
    .earth {
      cursor: grab;
      touch-action: none;
    }
    .year {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      padding: 14px 8px 0;
    }
    .play {
      inline-size: 46px;
      padding: 0;
      border-radius: 50%;
    }
    output {
      min-inline-size: 11em;
      font: 700 22px var(--title-font);
    }
    input {
      flex: 1 1 220px;
      min-inline-size: 0;
      accent-color: var(--accent);
    }
    text {
      fill: var(--ink);
      text-anchor: middle;
      paint-order: stroke;
      stroke: #050816;
      stroke-width: 4px;
    }
  `,
  host: { class: 'band' },
})
export class SolarSystem {
  protected readonly texts = inject(LanguageService).texts;
  protected readonly timeService = inject(TimeService);
  private readonly languageService = inject(LanguageService);
  protected readonly current = computed(() => this.timeService.currentHour()?.planet);
  protected readonly name = nameOf;
  protected readonly moonPath = 'M58 0A58 58 0 1 1 -58 0A58 58 0 1 1 58 0';
  private readonly sky = viewChild.required<ElementRef<SVGSVGElement>>('sky');
  /** On narrow screens the orbits stand upright, so the planets stay large enough. */
  private readonly narrow = signal(media('(max-width: 640px)'));

  protected readonly view = computed(() => {
    const narrow = this.narrow();
    const [width, height, font] = narrow ? [680, 1224, 30] : [1120, 800, 21];
    const [x, y] = [width / 2, height / 2];
    const orbits = BODIES.map((body) => {
      // Stretched a little, to make room for the large bodies.
      const [rx, ry] = narrow ? [body.short, body.long * 1.07] : [body.long, body.short * 1.14];
      // The path begins where the body starts, which spreads the bodies around the sun.
      const angle = body.start * 2 * Math.PI;
      const [dx, dy] = [rx * Math.cos(angle), ry * Math.sin(angle)];
      const half = `A${rx} ${ry} 0 1 1`;
      const path = `M${x + dx} ${y + dy}${half} ${x - dx} ${y - dy}${half} ${x + dx} ${y + dy}`;
      return { ...body, size: body.size * 1.4, path };
    });
    // Scattered evenly, but the same on every visit.
    const stars = Array.from({ length: 110 }, (_, i) => ({
      x: (i * 379 + 53) % width,
      y: (i * i * 131 + i * 29) % height,
      r: i % 9 === 0 ? 2.2 : 0.6 + (i % 3) * 0.3,
      delay: -(i % 13) / 3,
    }));
    const comets = [`M${width * 0.04} ${height * 0.06}`, `M${width * 0.45} ${height * 0.62}`];
    const belt = narrow ? [184, 308] : [288, 210];
    const planets = orbits.filter((orbit) => orbit.id !== 'earth');
    return { box: `0 0 ${width} ${height}`, font, x, y, orbits, planets, stars, comets, belt };
  });

  private readonly orbit = computed(() => this.view().orbits.find((o) => o.id === 'earth')!);

  /** Where the earth stands on the chosen day. */
  protected readonly earth = computed(() => {
    const { x, y } = this.view();
    const { long, short, size, seconds, path } = this.orbit();
    const [rx, ry] = this.radii(long, short);
    const date = this.timeService.selectedDate();
    const { year, day, days } = yearPosition(date);
    const angle = (day / days) * 2 * Math.PI;
    const ex = x + rx * Math.sin(angle);
    const ey = y - ry * Math.cos(angle);
    const month = Number(date.slice(5, 7)) - 1;
    const dayOfMonth = Number(date.slice(8));
    return {
      seconds,
      loop: path,
      x: ex,
      y: ey,
      size,
      day,
      days,
      label: `${this.languageService.formatDayAndMonth(new Date(year, month, dayOfMonth))} ${year}`,
      orbit: `M${x} ${y - ry}A${rx} ${ry} 0 1 1 ${x} ${y + ry}A${rx} ${ry} 0 1 1 ${x} ${y - ry}`,
      passed: `M${x} ${y - ry}A${rx} ${ry} 0 ${day * 2 > days ? 1 : 0} 1 ${ex} ${ey}`,
    };
  });

  protected readonly months = computed(() => {
    const { x, y } = this.view();
    const [rx, ry] = this.radii(this.orbit().long, this.orbit().short);
    const { year, days } = yearPosition(this.timeService.selectedDate());
    return Array.from({ length: 12 }, (_, month) => {
      const { day } = yearPosition(`${year}-${month + 1}-1`);
      const angle = (day / days) * 2 * Math.PI;
      return {
        name: this.languageService.shortMonthName(month),
        x: x + rx * Math.sin(angle),
        y: y - ry * Math.cos(angle),
      };
    });
  });

  /** The earth circles until a day is chosen, here or elsewhere on the page. */
  protected readonly playing = linkedSignal<string, boolean>({
    source: () => this.timeService.selectedDate(),
    computation: (_, previous) =>
      previous === undefined && !media('(prefers-reduced-motion: reduce)'),
  });

  protected today(): void {
    this.playing.set(false);
    this.timeService.selectToday();
  }

  private radii(long: number, short: number): [number, number] {
    return this.narrow() ? [short, long * 1.07] : [long, short * 1.14];
  }

  protected choose(day: number): void {
    const { year } = yearPosition(this.timeService.selectedDate());
    this.playing.set(false);
    this.timeService.selectDate(dateOfDay(year, day));
  }

  /** Chooses the day at the place of the pointer. */
  protected pick(event: MouseEvent): void {
    const matrix = this.sky().nativeElement.getScreenCTM();
    if (!matrix) {
      return;
    }
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const { x, y } = this.view();
    const [rx, ry] = this.radii(this.orbit().long, this.orbit().short);
    const { year } = yearPosition(this.timeService.selectedDate());
    this.choose(dayAtPoint(year, point.x - x, point.y - y, rx, ry));
  }

  protected grab(event: PointerEvent): void {
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    // Stops the earth under the pointer.
    this.pick(event);
  }

  protected drag(event: PointerEvent): void {
    if ((event.currentTarget as Element).hasPointerCapture(event.pointerId)) {
      this.pick(event);
    }
  }

  constructor() {
    afterNextRender(() => {
      globalThis
        .matchMedia?.('(max-width: 640px)')
        .addEventListener('change', (event) => this.narrow.set(event.matches));
      if (media('(prefers-reduced-motion: reduce)')) {
        this.sky().nativeElement.pauseAnimations();
      }
    });
  }
}
