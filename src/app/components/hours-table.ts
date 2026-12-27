import { Component, computed, inject, signal } from '@angular/core';
import { Rating } from '../data/translations';
import {
  HOURS,
  PLANET_RATINGS,
  RATING_SIGNS,
  WEEKDAYS,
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
        <button type="button" [attr.aria-pressed]="!showNight()" (click)="chosenView.set('day')">
          {{ texts().day }}
        </button>
        <button type="button" [attr.aria-pressed]="showNight()" (click)="chosenView.set('night')">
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
          <thead>
            <tr>
              <th class="row-name" scope="col">{{ texts().hour }}</th>
              @for (name of columnNames(); track $index) {
                <th scope="col">{{ name }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr>
                <th class="row-name" scope="row">{{ $index + 1 }}</th>
                @for (cell of row; track $index) {
                  <td [class.current]="cell.isCurrent">
                    <i [class]="cell.rating">{{ signs[cell.rating] }}</i>{{
                      texts().planets[cell.planet]
                    }}
                  </td>
                }
              </tr>
            }
          </tbody>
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
      width: 58px;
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

  /** null bedeutet: Tag oder Nacht passend zur Uhrzeit zeigen. */
  protected readonly chosenView = signal<'day' | 'night' | null>(null);
  protected readonly showNight = computed(() => {
    const view = this.chosenView();
    return view ? view === 'night' : (this.timeService.currentHour()?.isNight ?? false);
  });

  protected readonly columnNames = computed(() =>
    WEEKDAYS.map((weekday) =>
      this.showNight()
        ? this.languageService.nightName(weekday)
        : this.languageService.weekdayName(weekday),
    ),
  );

  protected readonly rows = computed(() => {
    const isNight = this.showNight();
    const current = this.timeService.currentHour();
    return HOURS.map((hour) =>
      WEEKDAYS.map((weekday) => {
        const planet = planetOfHour(weekday, hour, isNight);
        return {
          planet,
          rating: PLANET_RATINGS[planet],
          isCurrent:
            current?.isNight === isNight && current.weekday === weekday && current.hour === hour,
        };
      }),
    );
  });
}
