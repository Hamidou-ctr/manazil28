import { Component, inject } from '@angular/core';
import { CurrentHour } from './components/current-hour';
import { HoursTable } from './components/hours-table';
import { LanguageSwitcher } from './components/language-switcher';
import { PeriodList } from './components/period-list';
import { PeriodRing } from './components/period-ring';
import { LanguageService } from './services/language.service';
import { TimeService } from './services/time.service';

@Component({
  imports: [LanguageSwitcher, PeriodRing, CurrentHour, HoursTable, PeriodList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly texts = inject(LanguageService).texts;
  protected readonly timeService = inject(TimeService);
}
