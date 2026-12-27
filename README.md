# Manazil28

Mehrsprachiger Sternkalender mit Planetenstunden, gebaut mit Angular 22.

## Starten

```bash
npm install
npm start
```

Danach http://localhost:4200 öffnen. Benötigt Node.js 22.22.3 oder neuer (Version 22), 24.15 oder neuer (Version 24) oder ab 26.

| Befehl | Zweck |
|---|---|
| `npm start` | Entwicklungsserver |
| `npm test` | Tests |
| `npm run build` | Fertige Seite in `dist/manazil28/browser` |

## Wo ändere ich was?

| Was | Datei |
|---|---|
| Texte und Sprachen | `src/app/data/translations.ts` |
| Die 28 Zeiträume und Farben | `src/app/data/star-periods.ts` |
| Günstig, ungünstig, gemischt je Planet | `src/app/logic/planetary-hours.ts` |
| Farben und Schriften der Seite | `src/styles.css` |
| Bereiche der Seite | `src/app/components/` |

Die Adlam-Version entsteht automatisch aus dem Pular-Block (`fuf`). Korrekturen nur dort eintragen.

## Noch offen

- Pular-Texte von Muttersprachlern prüfen lassen, lange Sätze sind noch auf Französisch
- Bedeutung von Weiß, Schwarz und Gemischt ergänzen
- Sonnenaufgang und Sonnenuntergang werden von Hand eingegeben
