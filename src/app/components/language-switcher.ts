import { Component, inject } from '@angular/core';
import { LanguageCode } from '../data/translations';
import { LanguageService } from '../services/language.service';

@Component({
  selector: 'app-language-switcher',
  template: `
    @for (entry of languageService.languages; track entry.code) {
      <button
        type="button"
        [lang]="entry.code"
        [attr.aria-pressed]="entry.code === languageService.language()"
        (click)="languageService.select(entry.code)"
      >
        <span class="sign" aria-hidden="true">{{ signs[entry.code] }}</span>
        <span class="name">{{ entry.name }}</span>
      </button>
    }
  `,
  styleUrl: './language-switcher-effects.css',
})
export class LanguageSwitcher {
  protected readonly languageService = inject(LanguageService);
  /** A short sign for each language, in its own script. */
  protected readonly signs: Record<LanguageCode, string> = {
    ar: 'ع',
    en: 'En',
    de: 'De',
    fr: 'Fr',
    es: 'Es',
    pt: 'Pt',
    tr: 'Tr',
    fuf: 'Pu',
    'fuf-Adlm': '𞤆',
  };
}
