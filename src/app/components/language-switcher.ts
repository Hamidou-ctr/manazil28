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
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    button {
      padding: 4px 13px;
      font-size: 15px;
    }
  `,
})
export class LanguageSwitcher {
  protected readonly languageService = inject(LanguageService);
}
