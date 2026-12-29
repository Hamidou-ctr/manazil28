import { Component, computed, inject, signal } from '@angular/core';
import { Rating } from '../data/translations';
import {
  HOURS,
  PLANET_RATINGS,
  PLANET_IMAGES,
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
        <div class="views">
          <button type="button" [attr.aria-pressed]="view() === 'all'" (click)="view.set('all')">
            {{ texts().allColors }}
          </button>
          <button type="button" [attr.aria-pressed]="view() === 'day'" (click)="view.set('day')">
            {{ texts().day }}
          </button>
          <button
            type="button"
            [attr.aria-pressed]="view() === 'night'"
            (click)="view.set('night')"
          >
            {{ texts().night }}
          </button>
        </div>
      </div>

      <div class="legend">
        @for (rating of ratings; track rating) {
          <span [attr.data-rating]="rating"
            ><i aria-hidden="true">{{ signs[rating] }}</i
            >{{ texts().ratings[rating] }}</span
          >
        }
      </div>

      <div class="picker">
        @for (name of visibleSections()[0].names; track $index) {
          <button
            type="button"
            [class.today]="$index === today()"
            [attr.aria-pressed]="$index === weekday()"
            (click)="chosenWeekday.set($index)"
          >
            {{ name.short }}
          </button>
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
                  <th
                    scope="col"
                    [class.today]="$index === today()"
                    [class.other]="$index !== weekday()"
                  >
                    {{ name.long }}
                  </th>
                }
              </tr>
              @for (row of section.rows; track $index) {
                <tr [style.animation-delay.ms]="$index * 25">
                  <th class="row-name" scope="row" [class.night]="row.isNight">
                    <img class="daytime" [src]="row.isNight ? images.moon : images.sun" alt="" />
                    <bdi dir="ltr"
                      ><span>{{ row.start }}</span
                      ><span class="dash"> – </span><span>{{ row.end }}</span></bdi
                    >
                    <span class="suffix">{{ texts().clockSuffix }}</span>
                  </th>
                  @for (cell of row.cells; track $index) {
                    <td
                      [class.current]="cell.isCurrent"
                      [class.today-column]="$index === today()"
                      [class.other]="$index !== weekday()"
                      [attr.data-rating]="cell.rating"
                    >
                      <span class="cell">
                        <span class="when">
                          <img [src]="row.isNight ? images.moon : images.sun" alt="" />
                          <bdi dir="ltr">{{ row.start }}–{{ row.end }}</bdi>
                        </span>
                        <img class="symbol" [src]="images[cell.planet]" alt="" />
                        <span class="name">{{ texts().planets[cell.planet] }}</span>
                        <i aria-hidden="true">{{ signs[cell.rating] }}</i>
                        <span class="hidden">{{ texts().ratings[cell.rating] }}</span>
                      </span>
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
      background: #071b22a6;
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
    .views {
      display: flex;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: var(--background);
    }
    .views button {
      min-height: 36px;
      padding-inline: 20px;
      border: 0;
    }
    .views button[aria-pressed='false']:hover {
      background: var(--lift);
    }
    /* Same meaning as for the card of the current hour: green, red and blue. */
    [data-rating='favourable'] {
      --rating: #8fd6a2;
    }
    [data-rating='unfavourable'] {
      --rating: var(--bad);
    }
    [data-rating='ambivalent'] {
      --rating: #9fcdf5;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 20px;
    }
    .legend span {
      display: inline-flex;
      gap: 8px;
      padding: 3px 14px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--rating) 14%, transparent);
    }
    i {
      font-style: normal;
      font-weight: 600;
      color: var(--rating, inherit);
    }
    .legend i {
      color: var(--rating);
    }
    .scroll {
      overflow-x: auto;
      padding: 8px;
      border: 1px solid #1d4450;
      border-radius: 24px;
      background: var(--background);
    }
    table {
      border-collapse: separate;
      border-spacing: 4px;
      width: 100%;
      min-width: 760px;
      font-size: 21px;
    }
    th,
    td {
      padding: 6px;
      text-align: start;
      white-space: nowrap;
      border-radius: 10px;
    }
    td {
      background: color-mix(in srgb, var(--rating) 11%, transparent);
    }
    .cell {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .symbol {
      inline-size: 2.2em;
      block-size: 2.2em;
    }
    .cell i {
      margin-inline-start: auto;
    }
    .hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .row-name {
      position: sticky;
      inset-inline-start: 0;
      z-index: 1;
      background: var(--background);
      width: 150px;
    }
    .suffix {
      margin-inline-start: 0.3em;
      font-size: 0.8em;
      font-weight: 400;
      color: var(--soft);
    }
    bdi {
      font-variant-numeric: tabular-nums;
    }
    .section th {
      font-weight: 600;
      padding-block: 10px;
      border-bottom: 2px solid #1d4450;
      border-radius: 10px 10px 0 0;
    }
    .section th.today {
      background: var(--ink);
      color: var(--deep);
      border-color: var(--ink);
    }
    .picker {
      display: none;
    }
    td.current {
      background: var(--rating);
      color: var(--on-accent);
      font-weight: 600;
      box-shadow: 0 0 16px -2px var(--rating);
    }
    td.current i {
      color: inherit;
    }
    /* Phone: one weekday in large type, switched with the buttons. */
    @media (max-width: 640px) {
      .picker {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
      }
      .picker button {
        min-height: 52px;
        padding: 4px 0;
        border-radius: 14px;
        font-size: 20px;
        line-height: 1.3;
      }
      .picker button.today {
        border: 2px solid var(--accent);
      }
      .scroll {
        padding: 2px;
        border-radius: 18px;
      }
      table {
        min-width: 0;
        font-size: 24px;
      }
      th,
      td {
        padding: 12px 8px;
        white-space: normal;
      }
      .row-name {
        position: static;
        width: 1%;
        white-space: nowrap;
      }
      .other {
        display: none;
      }
    }
    td[data-rating='ambivalent'] {
      background: var(--mixed-soft);
    }
    /* White reads better than blue on the colourful background. */
    td[data-rating='ambivalent']:not(.current) i {
      color: var(--ink);
    }
    td.current[data-rating='ambivalent'] {
      background: var(--mixed);
    }
    .legend span[data-rating='ambivalent'],
    .legend span[data-rating='ambivalent'] i {
      color: var(--deep);
    }
    .legend span[data-rating='ambivalent'] {
      background: var(--mixed);
    }
    td.current[data-rating='unfavourable'] {
      color: var(--on-bad);
    }
    td[data-rating='unfavourable'] i {
      color: var(--on-bad);
    }
    td[data-rating='unfavourable']:not(.current) {
      background: color-mix(in srgb, var(--bad) 45%, transparent);
    }
    .legend span[data-rating='unfavourable'],
    .legend span[data-rating='unfavourable'] i {
      color: var(--on-bad);
    }
    .legend span[data-rating='unfavourable'] {
      background: var(--bad);
    }
  `,
  styleUrls: ['./hours-table-effects.css', './hours-table-look.css'],
  host: { class: 'band' },
})
export class HoursTable {
  private readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);
  protected readonly texts = this.languageService.texts;
  protected readonly signs = RATING_SIGNS;
  protected readonly images = PLANET_IMAGES;
  protected readonly ratings: Rating[] = ['favourable', 'unfavourable', 'ambivalent'];

  protected readonly dayNames = computed(() =>
    WEEKDAYS.map((weekday) => ({
      long: this.languageService.weekdayName(weekday),
      short: this.shortDayName(weekday),
    })),
  );

  /** null means: follow the current day. */
  protected readonly chosenWeekday = signal<number | null>(null);
  protected readonly weekday = computed(() => {
    const today = this.timeService.now().getDay();
    const current = this.view() === 'all' ? today : this.timeService.currentHour()?.weekday;
    return this.chosenWeekday() ?? current ?? today;
  });
  /** Column to highlight: today, or in the night view the evening the night began. */
  protected readonly today = computed(() => {
    const now = this.timeService.now().getDay();
    return this.view() === 'night' ? (this.timeService.currentHour()?.weekday ?? now) : now;
  });
  protected readonly view = signal<'all' | 'day' | 'night'>('all');
  protected readonly visibleSections = computed(() => {
    const view = this.view();
    if (view !== 'all') {
      return [this.section(view === 'night')];
    }
    const allHours = this.allHours();
    // Without valid sun times there is no order by clock time.
    return allHours.rows.length ? [allHours] : [this.section(false), this.section(true)];
  });

  /** Each column is a calendar day from 00:00 to 24:00. */
  private readonly allHours = computed(() => {
    const now = this.timeService.now();
    const minute = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const hours = calendarDayHours(this.timeService.sunrise(), this.timeService.sunset());
    return {
      label: this.texts().hour,
      names: this.dayNames(),
      rows: hours.map(({ hour, isNight, dayOffset, startMinute, endMinute }) => ({
        ...this.times(startMinute, endMinute),
        isNight,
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
        ? WEEKDAYS.map((weekday) => ({
            long: this.languageService.nightName(weekday),
            short:
              this.languageService.language() === 'ar'
                ? this.shortDayName(weekday + 1)
                : `${this.shortDayName(weekday)} ${this.shortDayName(weekday + 1)}`,
          }))
        : this.dayNames(),
      rows: HOURS.map((hour) => {
        const span = hourSpan(hour, isNight, this.timeService.sunrise(), this.timeService.sunset());
        return {
          ...(span ? this.times(span.startMinute, span.endMinute) : { start: '–', end: '' }),
          isNight,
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

  private times(startMinute: number, endMinute: number) {
    return { start: formatTime(startMinute + 1440), end: formatTime(endMinute + 1440) };
  }

  /** For narrow screens. Four characters still tell the Pular days apart. */
  private shortDayName(weekday: number): string {
    const name = this.languageService.weekdayName(weekday, 'short');
    return this.texts().weekdays ? Array.from(name).slice(0, 4).join('') : name;
  }
}
