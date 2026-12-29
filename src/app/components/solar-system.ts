import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Planet } from '../data/translations';
import { LanguageService } from '../services/language.service';

interface Body {
  id: string;
  /** Set for the bodies that have a name in every language. */
  name?: Planet;
  /** Long and short radius of the orbit. */
  long: number;
  short: number;
  size: number;
  /** Seconds for one orbit, and where on the orbit the body starts (0 to 1). */
  seconds: number;
  start: number;
}

const BODIES: Body[] = [
  { id: 'mercury', name: 'mercury', long: 110, short: 78, size: 26, seconds: 12, start: 0.1 },
  { id: 'venus', name: 'venus', long: 155, short: 107, size: 36, seconds: 18, start: 0.55 },
  { id: 'earth', long: 205, short: 137, size: 40, seconds: 26, start: 0.82 },
  { id: 'mars', name: 'mars', long: 255, short: 166, size: 30, seconds: 36, start: 0.3 },
  { id: 'jupiter', name: 'jupiter', long: 320, short: 200, size: 70, seconds: 60, start: 0.68 },
  { id: 'saturn', name: 'saturn', long: 390, short: 234, size: 86, seconds: 85, start: 0.05 },
  { id: 'uranus', long: 440, short: 262, size: 48, seconds: 110, start: 0.45 },
  { id: 'neptune', long: 478, short: 284, size: 46, seconds: 140, start: 0.9 },
];

function media(query: string): boolean {
  return globalThis.matchMedia?.(query).matches ?? false;
}

/** The sun with the planets circling around it. Not to scale. */
@Component({
  selector: 'app-solar-system',
  template: `
    <div class="content" aria-hidden="true">
      <svg #sky [attr.viewBox]="view().box" [style.font-size.px]="view().font">
        @for (orbit of view().orbits; track orbit.id) {
          <path class="orbit" [attr.d]="orbit.path" />
        }
        <image
          href="planets/sun.svg"
          [attr.x]="view().x - 75"
          [attr.y]="view().y - 75"
          width="150"
          height="150"
        />
        @for (body of view().orbits; track body.id) {
          <g>
            <image
              [attr.href]="'planets/' + body.id + '.svg'"
              [attr.x]="-body.size / 2"
              [attr.y]="-body.size / 2"
              [attr.width]="body.size"
              [attr.height]="body.size"
            />
            @if (body.name) {
              <text [attr.y]="body.size / 2 + view().font * 0.8">
                {{ texts().planets[body.name] }}
              </text>
            }
            @if (body.id === 'earth') {
              <image href="planets/moon.svg" x="-9" y="-9" width="18" height="18">
                <animateMotion
                  dur="5s"
                  repeatCount="indefinite"
                  path="M30 0A30 30 0 1 1 -30 0A30 30 0 1 1 30 0"
                />
              </image>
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
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      inline-size: 100%;
      border: 1px solid #1d4450;
      border-radius: 28px;
      background: radial-gradient(circle, #1b2350, #0a0f2a 60%, #050816);
    }
    .orbit {
      fill: none;
      stroke: #9fcdf5;
      stroke-opacity: 0.3;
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
  private readonly sky = viewChild.required<ElementRef<SVGSVGElement>>('sky');
  /** On narrow screens the orbits stand upright, so the planets stay large enough. */
  private readonly narrow = signal(media('(max-width: 640px)'));

  protected readonly view = computed(() => {
    const narrow = this.narrow();
    const [width, height, font] = narrow ? [640, 1040, 26] : [1040, 640, 18];
    const [x, y] = [width / 2, height / 2];
    const orbits = BODIES.map((body) => {
      const [rx, ry] = narrow ? [body.short, body.long] : [body.long, body.short];
      // The path begins where the body starts, which spreads the bodies around the sun.
      const angle = body.start * 2 * Math.PI;
      const [dx, dy] = [rx * Math.cos(angle), ry * Math.sin(angle)];
      const half = `A${rx} ${ry} 0 1 1`;
      const path = `M${x + dx} ${y + dy}${half} ${x - dx} ${y - dy}${half} ${x + dx} ${y + dy}`;
      return { ...body, size: narrow ? body.size * 1.2 : body.size, path };
    });
    return { box: `0 0 ${width} ${height}`, font, x, y, orbits };
  });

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
