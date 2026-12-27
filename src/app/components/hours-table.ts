import { Component, computed, inject, signal } from '@angular/core';
import { Rating } from '../data/translations';
import {
  HOURS,
  PLANET_RATINGS,
  RATING_SIGNS,
  WEEKDAYS,
  calendarDayHours,
  formatTime,
  hourSpan,
  planetOfHour,
} from '../logic/planetary-hours';
import { LanguageService } from '../services/language.service';
import { TimeService } from '../services/time.service';

@Component({
  selector: 'app-hours-table',
  template: `
    <div class="content">
      <h2>{{ texts().planetaryHoursTitle }}</h2>
      <p>{{ texts().planetaryHoursText }}</p>

      <div class="controls">
        <label>
          {{ texts().sunrise }}
          <input
            #sunriseInput
            type="time"
            [value]="timeService.sunrise()"
            (change)="timeService.setSunrise(sunriseInput.value)"
          />
        </label>
        <label>
          {{ texts().sunset }}
          <input
            #sunsetInput
            type="time"
            [value]="timeService.sunset()"
            (change)="timeService.setSunset(sunsetInput.value)"
          />
        </label>
        <button type="button" [attr.aria-pressed]="view() === 'all'" (click)="view.set('all')">
          {{ texts().allColors }}
        </button>
        <button type="button" [attr.aria-pressed]="view() === 'day'" (click)="view.set('day')">
          {{ texts().day }}
        </button>
        <button type="button" [attr.aria-pressed]="view() === 'night'" (click)="view.set('night')">
          {{ texts().night }}
        </button>
      </div>

      <div class="legend">
        @for (rating of ratings; track rating) {
          <span
            ><i [class]="rating">{{ signs[rating] }}</i
            >{{ texts().ratings[rating] }}</span
          >
        }
      </div>

      <div class="scroll" tabindex="0">
        <table>
          @for (section of visibleSections(); track section.label) {
            <tbody>
              <tr class="section">
                <th class="row-name" scope="row">
                  {{ section.label }}
                </th>
                @for (name of section.names; track $index) {
                  <th scope="col">{{ name }}</th>
                }
              </tr>
              @for (row of section.rows; track $index) {
                <tr>
                  <th class="row-name" scope="row">
                    <bdi dir="ltr">{{ row.timeRange }}</bdi> {{ texts().clockSuffix }}
                  </th>
                  @for (cell of row.cells; track $index) {
                    <td [class.current]="cell.isCurrent">
                      <i [class]="cell.rating">{{ signs[cell.rating] }}</i>{{
                        texts().planets[cell.planet]
                      }}
                    </td>
                  }
                </tr>
              }
            </tbody>
          }
        </table>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      background: var(--deep);
    }
    .content {
      display: grid;
      gap: 20px;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: end;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 24px;
    }
    .scroll {
      overflow-x: auto;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      min-width: 760px;
      font-size: 15px;
    }
    th,
    td {
      padding: 9px 10px;
      text-align: start;
      border-bottom: 1px solid #1d4450;
      white-space: nowrap;
    }
    .row-name {
      position: sticky;
      inset-inline-start: 0;
      background: var(--deep);
      width: 150px;
      white-space: nowrap;
    }
    bdi {
      font-variant-numeric: tabular-nums;
    }
    .section th {
      padding-top: 9px;
      border-bottom-width: 3px;
    }
    i {
      font-style: normal;
      font-weight: 600;
      margin-inline-end: 7px;
    }
    .favourable {
      color: #9ddcae;
    }
    .unfavourable {
      color: #ff9c8a;
    }
    .ambivalent {
      color: #9fcdf5;
    }
    .current {
      background: var(--accent);
      color: var(--on-accent);
      font-weight: 600;
    }
    .current i {
      color: inherit;
    }
  `,
  host: { class: 'band' },
})
export class HoursTable {
  private readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);
  protected readonly texts = this.languageService.texts;
  protected readonly signs = RATING_SIGNS;
  protected readonly ratings: Rating[] = ['favourable', 'unfavourable', 'ambivalent'];

  protected readonly dayNames = computed(() =>
    WEEKDAYS.map((weekday) => this.languageService.weekdayName(weekday)),
  );

  protected readonly view = signal<'all' | 'day' | 'night'>('all');
  protected readonly visibleSections = computed(() => {
    const view = this.view();
    if (view !== 'all') {
      return [this.section(view === 'night')];
    }
    const allHours = this.allHours();
    // Ohne gültige Sonnenzeiten gibt es keine Reihenfolge nach Uhrzeit.
    return allHours.rows.length ? [allHours] : [this.section(false), this.section(true)];
  });

  /** Jede Spalte ist ein Kalendertag von 00:00 bis 24:00. */
  private readonly allHours = computed(() => {
    const now = this.timeService.now();
    const minute = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const hours = calendarDayHours(this.timeService.sunrise(), this.timeService.sunset());
    return {
      label: this.texts().hour,
      names: this.dayNames(),
      rows: hours.map(({ hour, isNight, dayOffset, startMinute, endMinute }) => ({
        timeRange: this.timeRange(startMinute, endMinute),
        cells: WEEKDAYS.map((weekday) =>
          this.cell(
            (weekday + 7 + dayOffset) % 7,
            hour,
            isNight,
            weekday === now.getDay() && minute >= startMinute && minute < endMinute,
          ),
        ),
      })),
    };
  });

  private section(isNight: boolean) {
    const current = this.timeService.currentHour();
    return {
      label: isNight ? this.texts().night : this.texts().day,
      names: isNight
        ? WEEKDAYS.map((weekday) => this.languageService.nightName(weekday))
        : this.dayNames(),
      rows: HOURS.map((hour) => {
        const span = hourSpan(hour, isNight, this.timeService.sunrise(), this.timeService.sunset());
        return {
          timeRange: span ? this.timeRange(span.startMinute, span.endMinute) : '–',
          cells: WEEKDAYS.map((weekday) =>
            this.cell(
              weekday,
              hour,
              isNight,
              current?.isNight === isNight && current.weekday === weekday && current.hour === hour,
            ),
          ),
        };
      }),
    };
  }

  private cell(weekday: number, hour: number, isNight: boolean, isCurrent: boolean) {
    const planet = planetOfHour(weekday, hour, isNight);
    return { planet, rating: PLANET_RATINGS[planet], isCurrent };
  }

  private timeRange(startMinute: number, endMinute: number): string {
    return `${formatTime(startMinute + 1440)} – ${formatTime(endMinute + 1440)}`;
  }
}
