import { Translation } from '../data/translations';

/** Same order as in the Unicode Adlam block from U+1E900. */
const LATIN_LETTERS = [...'adlmbspɓrefioɗƴwnkyujchqgñtŋv'];
const FIRST_CAPITAL_LETTER = 0x1e900;
const DISTANCE_TO_SMALL_LETTERS = 34;
const LONG_A_MARK = '\u{1E944}';
const LONG_VOWEL_MARK = '\u{1E945}';
const DOUBLE_CONSONANT_MARK = '\u{1E946}';

function transliterateWord(word: string): string {
  const letters = [...word.toLowerCase().replace(/^mb/, 'nb')];
  let result = '';
  for (let index = 0; index < letters.length; index++) {
    const letter = letters[index];
    const position = LATIN_LETTERS.indexOf(letter);
    if (position < 0) {
      result += letter;
      continue;
    }
    const offset = index === 0 ? 0 : DISTANCE_TO_SMALL_LETTERS;
    result += String.fromCodePoint(FIRST_CAPITAL_LETTER + position + offset);
    if (letters[index + 1] === letter) {
      index++;
      if (letter === 'a') {
        result += LONG_A_MARK;
      } else if ('eiou'.includes(letter)) {
        result += LONG_VOWEL_MARK;
      } else if (letters[index + 1] && 'aeiou'.includes(letters[index + 1])) {
        result += DOUBLE_CONSONANT_MARK;
      }
    }
  }
  return result;
}

/** Transliterates Pular from Latin into Adlam script. */
export function toAdlam(text: string): string {
  return text.normalize('NFC').split(' ').map(transliterateWord).join(' ');
}

function recordToAdlam<Key extends string>(record: Record<Key, string>): Record<Key, string> {
  const entries = Object.entries<string>(record).map(([key, value]) => [key, toAdlam(value)]);
  return Object.fromEntries(entries) as Record<Key, string>;
}

/**
 * Builds the Adlam version from the Latin Pular version.
 * introduction, planetaryHoursText, allPeriodsTitle, footer and sunTimesError are missing here
 * because they are still in French. Once translated, add them with toAdlam() too.
 */
export function translationToAdlam(pular: Translation): Translation {
  return {
    ...pular,
    languageName: toAdlam(pular.languageName),
    title: toAdlam(pular.title),
    dateLabel: toAdlam(pular.dateLabel),
    today: toAdlam(pular.today),
    planetaryHoursTitle: toAdlam(pular.planetaryHoursTitle),
    sunrise: toAdlam(pular.sunrise),
    sunset: toAdlam(pular.sunset),
    day: toAdlam(pular.day),
    night: toAdlam(pular.night),
    allColors: toAdlam(pular.allColors),
    currentHour: toAdlam(pular.currentHour),
    hour: toAdlam(pular.hour),
    colors: recordToAdlam(pular.colors),
    ratings: recordToAdlam(pular.ratings),
    planets: recordToAdlam(pular.planets),
    spaceNames: recordToAdlam(pular.spaceNames),
    weekdays: pular.weekdays?.map(toAdlam),
    months: pular.months?.map(toAdlam),
  };
}
