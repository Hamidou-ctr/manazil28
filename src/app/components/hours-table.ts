import { Component, ElementRef, computed, inject, signal } from '@angular/core';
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

      <button type="button" class="jump" (click)="showCurrentHour()">
        <span aria-hidden="true">◎</span> {{ texts().currentHour }}
      </button>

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
                <tr>
                  @for (cell of row.cells; track $index) {
                    <td
                      [class.current]="cell.isCurrent"
                      [attr.data-now]="cell.isCurrent ? texts().currentHour : null"
                      [class.today-column]="$index === today()"
                      [class.other]="$index !== weekday()"
                      [attr.data-rating]="cell.rating"
                    >
                      <span class="cell">
                        <span class="when">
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
  styleUrls: ['./hours-table.css', './hours-table-phone.css'],
  host: { class: 'band' },
})
export class HoursTable {
  private readonly languageService = inject(LanguageService);
  protected readonly timeService = inject(TimeService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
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

  /** Scrolls the table to the field of the current hour. */
  protected showCurrentHour(): void {
    // On a phone another weekday may be shown: go back to the current one first.
    this.chosenWeekday.set(null);
    setTimeout(() =>
      this.element.nativeElement
        .querySelector('td.current')
        ?.scrollIntoView?.({ behavior: 'smooth', block: 'center', inline: 'center' }),
    );
  }

  /** For narrow screens. Four characters still tell the Pular days apart. */
  private shortDayName(weekday: number): string {
    // Arabic has no short names; without the article they fit on a phone.
    const name = this.languageService.weekdayName(weekday, 'short').replace(/^ال/, '');
    return this.texts().weekdays ? Array.from(name).slice(0, 4).join('') : name;
  }
}
