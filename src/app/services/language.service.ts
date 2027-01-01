import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { LanguageCode, TRANSLATIONS, Translation } from '../data/translations';
import { translationToAdlam } from '../logic/adlam';
import { periodRange } from '../logic/star-calendar';
import { readStored, writeStored } from './storage';

const ALL_TRANSLATIONS: Record<LanguageCode, Translation> = {
  ...TRANSLATIONS,
  'fuf-Adlm': translationToAdlam(TRANSLATIONS.fuf),
};
const RIGHT_TO_LEFT: LanguageCode[] = ['ar', 'fuf-Adlm'];
const STORAGE_KEY = 'manazil28.language';

function isLanguageCode(value: string | null): value is LanguageCode {
  return value !== null && Object.hasOwn(ALL_TRANSLATIONS, value);
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages = (Object.keys(ALL_TRANSLATIONS) as LanguageCode[]).map((code) => ({
    code,
    name: ALL_TRANSLATIONS[code].languageName,
  }));

  readonly language = signal<LanguageCode>(this.initialLanguage());
  readonly texts = computed(() => ALL_TRANSLATIONS[this.language()]);

  /** Arabic with the same digits as the other languages. */
  private readonly locale = computed(() =>
    this.language() === 'ar' ? 'ar-u-nu-latn' : this.language(),
  );

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    effect(() => {
      root.lang = this.language();
      root.dir = RIGHT_TO_LEFT.includes(this.language()) ? 'rtl' : 'ltr';
    });
  }

  /** Returns false if the choice could not be saved for the next visit. */
  select(language: LanguageCode): boolean {
    this.language.set(language);
    return writeStored(STORAGE_KEY, language);
  }

  formatDayAndMonth(date: Date): string {
    const months = this.texts().months;
    if (months) {
      return `${date.getDate()} ${months[date.getMonth()]}`;
    }
    return new Intl.DateTimeFormat(this.locale(), { day: 'numeric', month: 'long' }).format(date);
  }

  shortMonthName(month: number): string {
    const months = this.texts().months;
    if (months) {
      return Array.from(months[month]).slice(0, 3).join('');
    }
    return new Intl.DateTimeFormat(this.locale(), { month: 'short' }).format(
      new Date(2026, month, 1),
    );
  }

  formatPeriod(index: number): string {
    const { start, end } = periodRange(index);
    return `${this.formatDayAndMonth(start)} – ${this.formatDayAndMonth(end)}`;
  }

  /** For narrow places. Arabic goes without the article; four letters still tell Pular days apart. */
  shortWeekdayName(weekday: number): string {
    const name = this.weekdayName(weekday, 'short').replace(/^ال/, '');
    return this.texts().weekdays ? Array.from(name).slice(0, 4).join('') : name;
  }

  weekdayName(weekday: number, width: 'long' | 'short' = 'long'): string {
    const weekdays = this.texts().weekdays;
    if (weekdays) {
      return weekdays[weekday % 7];
    }
    // 1 February 2026 is a Sunday.
    const date = new Date(2026, 1, 1 + (weekday % 7));
    return new Intl.DateTimeFormat(this.locale(), { weekday: width }).format(date);
  }

  /** In Arabic a night is named after the following day, otherwise we show both days. */
  nightName(eveningWeekday: number): string {
    if (this.language() === 'ar') {
      return `ليلة ${this.weekdayName(eveningWeekday + 1).replace(/^يوم /, '')}`;
    }
    return `${this.weekdayName(eveningWeekday, 'short')} / ${this.weekdayName(eveningWeekday + 1, 'short')}`;
  }

  private initialLanguage(): LanguageCode {
    const stored = readStored(STORAGE_KEY);
    if (isLanguageCode(stored)) {
      return stored;
    }
    const preferred = (navigator.languages ?? []).map((language) => language.split('-')[0]);
    return preferred.find(isLanguageCode) ?? 'en';
  }
}
