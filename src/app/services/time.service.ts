import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { findCurrentHour } from '../logic/planetary-hours';
import { findPeriodIndex } from '../logic/star-calendar';
import { STAR_PERIODS } from '../data/star-periods';
import { readStored, writeStored } from './storage';

function toInputDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Clock time, selected date and sun times for the whole page. */
@Injectable({ providedIn: 'root' })
export class TimeService {
  readonly now = signal(new Date());
  /** null means: follow the current date. */
  private readonly chosenDate = signal<string | null>(null);

  readonly sunrise = signal(readStored('manazil28.sunrise') ?? '06:00');
  readonly sunset = signal(readStored('manazil28.sunset') ?? '18:00');

  readonly selectedDate = computed(() => this.chosenDate() ?? toInputDate(this.now()));
  readonly selectedPeriod = computed(() => {
    const [year, month, day] = this.selectedDate().split('-').map(Number);
    return findPeriodIndex(new Date(year, month - 1, day));
  });
  readonly currentHour = computed(() => findCurrentHour(this.now(), this.sunrise(), this.sunset()));

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 20_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  selectDate(date: string): void {
    this.chosenDate.set(date || null);
  }

  /** Moves the chosen date forwards or backwards by whole days. */
  shiftDate(days: number): void {
    const [year, month, day] = this.selectedDate().split('-').map(Number);
    this.chosenDate.set(toInputDate(new Date(year, month - 1, day + days)));
  }

  selectToday(): void {
    this.chosenDate.set(null);
  }

  selectPeriod(index: number): void {
    const { startMonth, startDay } = STAR_PERIODS[index];
    const year = Number(this.selectedDate().split('-')[0]);
    this.chosenDate.set(toInputDate(new Date(year, startMonth - 1, startDay)));
  }

  setSunrise(time: string): void {
    this.sunrise.set(time);
    writeStored('manazil28.sunrise', time);
  }

  setSunset(time: string): void {
    this.sunset.set(time);
    writeStored('manazil28.sunset', time);
  }
}
