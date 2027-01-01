import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { STAR_PERIODS } from '../data/star-periods';
import { Planet, SpaceBody, Translation } from '../data/translations';
import { dayAfter, daysOfYear, passedPartOfYear, pointOnOrbit } from '../logic/earth-day';
import { findPeriodIndex, periodRange } from '../logic/star-calendar';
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

    long: 135,
    short: 95,
    size: 26,
    seconds: 12,
    start: 0.1,
    color: '#d5cabd',
  },
  {
    id: 'venus',

    long: 188,
    short: 130,
    size: 36,
    seconds: 18,
    start: 0.55,
    color: '#f6c56b',
  },
  { id: 'earth', long: 248, short: 170, size: 40, seconds: 26, start: 0.75, color: '#6ec1ff' },
  {
    id: 'mars',

    long: 300,
    short: 198,
    size: 30,
    seconds: 36,
    start: 0.3,
    color: '#ff7a48',
  },
  {
    id: 'jupiter',

    long: 356,
    short: 228,
    size: 70,
    seconds: 60,
    start: 0.68,
    color: '#e9b98a',
  },
  {
    id: 'saturn',

    long: 412,
    short: 256,
    size: 86,
    seconds: 85,
    start: 0.05,
    color: '#f7e2a0',
  },
  { id: 'uranus', long: 456, short: 280, size: 48, seconds: 110, start: 0.45, color: '#a8eef2' },
  { id: 'neptune', long: 490, short: 298, size: 46, seconds: 140, start: 0.9, color: '#6f9dff' },
  { id: 'pluto', long: 515, short: 314, size: 22, seconds: 170, start: 0.2, color: '#d9c3ae' },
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
        <defs>
          @for (body of view().orbits; track body.id) {
            <radialGradient [attr.id]="'halo-' + body.id">
              <stop offset="35%" [attr.stop-color]="body.color" stop-opacity="0.55" />
              <stop offset="100%" [attr.stop-color]="body.color" stop-opacity="0" />
            </radialGradient>
          }
          <radialGradient id="corona">
            <stop offset="30%" stop-color="#fff2b0" stop-opacity="0.95" />
            <stop offset="55%" stop-color="#ffb13b" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#ff5a1f" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="milk">
            <stop offset="0%" stop-color="#cfd8ff" stop-opacity="0.22" />
            <stop offset="55%" stop-color="#9a7ce8" stop-opacity="0.1" />
            <stop offset="100%" stop-color="#9a7ce8" stop-opacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          fill="url(#milk)"
          [attr.cx]="view().x"
          [attr.cy]="view().y"
          [attr.rx]="view().x * 1.35"
          [attr.ry]="view().x * 0.34"
          [attr.transform]="'rotate(-28 ' + view().x + ' ' + view().y + ')'"
        />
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
          <path class="orbit" [style.stroke]="orbit.color" [attr.d]="orbit.path" />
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
        <!-- The 28 stations of the moon around everything; today's one shines. -->
        @for (station of stations(); track $index) {
          <g [attr.transform]="station.place">
            <circle
              [class]="'station ' + station.color"
              [class.today]="station.today"
              [attr.r]="station.today ? 17 : 8"
            />
            @if (station.today) {
              <text class="number">{{ $index + 1 }}</text>
            }
          </g>
        }
        <!-- The months, each at the place where the earth is on its first day. -->
        @for (month of months(); track $index) {
          <text class="month" [attr.x]="month.x" [attr.y]="month.y">{{ month.name }}</text>
        }
        <circle class="corona" [attr.cx]="view().x" [attr.cy]="view().y" r="160" />
        <circle class="rays" [attr.cx]="view().x" [attr.cy]="view().y" r="104" />
        <circle class="rays back" [attr.cx]="view().x" [attr.cy]="view().y" r="124" />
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
        @for (body of view().orbits; track body.id) {
          <g>
            <circle [attr.r]="body.size * 0.95" [attr.fill]="'url(#halo-' + body.id + ')'" />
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
            @if (body.id === 'earth') {
              @if (current() === 'moon') {
                <circle class="now" r="20">
                  <animateMotion dur="9s" repeatCount="indefinite" [attr.path]="moonPath" />
                </circle>
              }
              <g>
                <image href="planets/hd/moon.svg" x="-14" y="-14" width="28" height="28" />
                <text class="small" [attr.y]="14 + view().font * 0.7">
                  {{ texts().planets.moon }}
                </text>
                <animateMotion dur="9s" repeatCount="indefinite" [attr.path]="moonPath" />
              </g>
              <rect
                class="day-back"
                x="-28"
                [attr.y]="body.size / 2 + view().font * 1.25"
                width="56"
                [attr.height]="view().font * 1.05"
                [attr.rx]="view().font * 0.52"
              />
              <text class="day" [attr.y]="body.size / 2 + view().font * 2.05">
                {{ earthDay() }}
              </text>
            }
            <animateMotion
              [attr.dur]="body.seconds + 's'"
              [attr.path]="body.path"
              repeatCount="indefinite"
            ></animateMotion>
          </g>
        }
      </svg>
    </div>
  `,
  styleUrls: ['./solar-system-effects.css', './solar-system-look.css'],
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
      /* border: 1px solid #1d4450; */
      border-radius: 28px;
    }
    .orbit {
      fill: none;
      /* stroke: #9fcdf5; */
      stroke-opacity: 0.22;
    }
    .day {
      font-size: 0.85em;
      font-weight: 700;
      /* fill: #9fdcff; */
    }
    .month {
      font-size: 0.65em;
      font-weight: 600;
      dominant-baseline: central;
      /* fill: #9fdcff; */
    }
    .small {
      font-size: 0.8em;
    }
    text {
      fill: var(--ink);
      text-anchor: middle;
      paint-order: stroke;
      /*  stroke: #050816; */
      stroke-width: 4px;
    }
  `,
  host: { class: 'band' },
})
export class SolarSystem {
  protected readonly texts = inject(LanguageService).texts;
  private readonly timeService = inject(TimeService);
  private readonly languageService = inject(LanguageService);
  protected readonly current = computed(() => this.timeService.currentHour()?.planet);
  protected readonly name = nameOf;
  protected readonly moonPath = 'M58 0A58 58 0 1 1 -58 0A58 58 0 1 1 58 0';
  private readonly sky = viewChild.required<ElementRef<SVGSVGElement>>('sky');
  /** On narrow screens the orbits stand upright, so the planets stay large enough. */
  private readonly narrow = signal(media('(max-width: 640px)'));

  protected readonly view = computed(() => {
    const narrow = this.narrow();
    const [width, height, font] = narrow ? [680, 1224, 35] : [1120, 800, 25];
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
    const belt = narrow ? [213, 351] : [328, 243];
    return { box: `0 0 ${width} ${height}`, font, x, y, orbits, stars, comets, belt };
  });

  private readonly year = computed(() => this.timeService.now().getFullYear());
  /** The day that belongs to the place where the earth is right now. */
  protected readonly earthDay = signal(1);

  protected readonly months = computed(() => {
    const narrow = this.narrow();
    const { x, y, orbits } = this.view();
    const { long, short } = orbits.find((orbit) => orbit.id === 'earth')!;
    const [rx, ry] = narrow ? [short, long * 1.07] : [long, short * 1.14];
    const year = this.year();
    return Array.from({ length: 12 }, (_, month) => {
      const point = pointOnOrbit(passedPartOfYear(new Date(year, month, 1)), rx, ry);
      return { name: this.languageService.shortMonthName(month), x: x + point.x, y: y + point.y };
    });
  });

  /** Each station sits where the earth is when it begins. */
  protected readonly stations = computed(() => {
    const narrow = this.narrow();
    const { x, y } = this.view();
    const [rx, ry] = narrow ? [325, 590] : [546, 378];
    const today = findPeriodIndex(this.timeService.now());
    return STAR_PERIODS.map(({ color }, index) => {
      const point = pointOnOrbit(passedPartOfYear(periodRange(index).start), rx, ry);
      return { color, today: index === today, place: `translate(${x + point.x} ${y + point.y})` };
    });
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const sky = this.sky().nativeElement;
      const { seconds } = BODIES.find((body) => body.id === 'earth')!;
      // The earth sets off from where it is today.
      sky.setCurrentTime?.(passedPartOfYear(this.timeService.now()) * seconds);
      const follow = () =>
        this.earthDay.set(dayAfter(sky.getCurrentTime?.() ?? 0, seconds, daysOfYear(this.year())));
      follow();
      const timer = setInterval(follow, 50);
      destroyRef.onDestroy(() => clearInterval(timer));

      globalThis
        .matchMedia?.('(max-width: 640px)')
        .addEventListener('change', (event) => this.narrow.set(event.matches));
      if (media('(prefers-reduced-motion: reduce)')) {
        sky.pauseAnimations();
      }
    });
  }
}
