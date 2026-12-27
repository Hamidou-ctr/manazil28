# Manazil28

Multilingual star calendar with planetary hours, built with Angular 22.

## Getting started

```bash
npm install
npm start
```

Then open http://localhost:4200. Requires Node.js 22.22.3 or newer (version 22), 24.15 or newer (version 24), or 26 and up.

| Command | Purpose |
|---|---|
| `npm start` | Development server |
| `npm test` | Tests |
| `npm run build` | Production build in `dist/manazil28/browser` |

## Where do I change what?

| What | File |
|---|---|
| Texts and languages | `src/app/data/translations.ts` |
| The 28 periods and colours | `src/app/data/star-periods.ts` |
| Favourable, unfavourable, mixed per planet | `src/app/logic/planetary-hours.ts` |
| Colours and fonts of the page | `src/styles.css` |
| Sections of the page | `src/app/components/` |

The Adlam version is generated automatically from the Pular block (`fuf`). Make corrections only there.

## Still open

- Have the Pular texts checked by native speakers; long sentences are still in French
- Add the meaning of white, black and mixed
- Sunrise and sunset are entered by hand
