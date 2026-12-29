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
      gap: 4px;
      padding: 5px;
      border: 1px solid #5b808855;
      border-radius: 26px;
      background: #071b22b3;
    }
    button {
      min-height: 36px;
      padding: 4px 14px;
      border: 0;
      font-size: 15px;
      transition: background-color 0.15s;
    }
    button[aria-pressed='true'] {
      background: var(--accent);
      color: var(--on-accent);
    }
    /* Phone: three equal columns instead of ragged rows. */
    @media (max-width: 640px) {
      :host {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        inline-size: 100%;
        border-radius: 22px;
      }
      button {
        min-height: 42px;
        padding-inline: 4px;
        border-radius: 16px;
        font-size: 14px;
      }
    }
  `,
  styleUrl: './language-switcher-effects.css',
})
export class LanguageSwitcher {
  protected readonly languageService = inject(LanguageService);
}
