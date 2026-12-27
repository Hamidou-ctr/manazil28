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

      <div class="picker">
        @for (name of visibleSections()[0].names; track $index) {
          <button
            type="button"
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
                  <th scope="col" [class.other]="$index !== weekday()">{{ name.long }}</th>
                }
              </tr>
              @for (row of section.rows; track $index) {
                <tr>
                  <th class="row-name" scope="row">
                    <bdi dir="ltr"
                      ><span>{{ row.start }}</span
                      ><span class="dash"> – </span><span>{{ row.end }}</span></bdi
                    >
                    <span class="suffix">{{ texts().clockSuffix }}</span>
                  </th>
                  @for (cell of row.cells; track $index) {
                    <td
                      [class.current]="cell.isCurrent"
                      [class.other]="$index !== weekday()"
                      [attr.data-rating]="cell.rating"
                    >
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
    .suffix {
      margin-inline-start: 0.3em;
    }
    bdi {
      font-variant-numeric: tabular-nums;
    }
    .section th {
      padding-top: 9px;
      border-bottom-width: 3px;
    }
    .picker {
      display: none;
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
    /* Same colours as the card of the current hour. */
    .current {
      color: var(--on-accent);
      font-weight: 600;
    }
    .current[data-rating='favourable'] {
      background: #8fd6a2;
    }
    .current[data-rating='unfavourable'] {
      background: #ff7a66;
    }
    .current[data-rating='ambivalent'] {
      background: #9fcdf5;
    }
    .current i {
      color: inherit;
    }
    /* Phone: one weekday in large type, switched with the buttons. */
    @media (max-width: 640px) {
      .picker {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 4px;
      }
      .picker button {
        min-height: 52px;
        padding: 4px 0;
        border-radius: 12px;
        font-size: 14px;
        line-height: 1.3;
      }
      table {
        min-width: 0;
        font-size: 18px;
      }
      th,
      td {
        padding: 12px 6px;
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
