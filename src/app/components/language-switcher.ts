import { Component, inject } from '@angular/core';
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
        {{ entry.name }}
      </button>
    }
  `,
  styleUrl: './language-switcher-effects.css',
})
export class LanguageSwitcher {
  protected readonly languageService = inject(LanguageService);
}
