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
        (click)="select(entry.code)"
      >
        {{ entry.name }}
      </button>
    }
  `,
  styleUrl: './language-switcher-effects.css',
})
export class LanguageSwitcher {
  protected readonly languageService = inject(LanguageService);

  /** Changes the language and loads the whole page again. */
  protected select(code: LanguageCode): void {
    // Without a saved choice a reload would bring back the old language.
    if (this.languageService.select(code)) {
      location.reload();
    }
  }
}
