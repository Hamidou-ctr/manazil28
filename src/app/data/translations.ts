/** A new language: add its code here and translate a block below. The button appears automatically. */
export type TranslatedLanguage = 'ar' | 'en' | 'de' | 'fr' | 'es' | 'pt' | 'tr' | 'fuf';

/** 'fuf-Adlm' is transliterated automatically from 'fuf' (see logic/adlam.ts). */
export type LanguageCode = TranslatedLanguage | 'fuf-Adlm';

export type Planet = 'saturn' | 'jupiter' | 'mars' | 'sun' | 'venus' | 'mercury' | 'moon';
/** Shown only in the solar system. */
export type SpaceBody = 'earth' | 'uranus' | 'neptune' | 'pluto';
export type PeriodColor = 'white' | 'black' | 'mixed';
export type Rating = 'favourable' | 'unfavourable' | 'ambivalent';

export interface Translation {
  languageName: string;
  title: string;
  introduction: string;
  dateLabel: string;
  today: string;
  planetaryHoursTitle: string;
  planetaryHoursText: string;
  sunrise: string;
  sunset: string;
  day: string;
  night: string;
  allPeriodsTitle: string;
  footer: string;
  allColors: string;
  currentHour: string;
  hour: string;
  /** Word after a clock time, for languages that need one. */
  clockSuffix?: string;
  sunTimesError: string;
  colors: Record<PeriodColor, string>;
  ratings: Record<Rating, string>;
  planets: Record<Planet, string>;
  spaceNames: Record<SpaceBody, string>;
  /** Only for languages the browser does not know. Starts with Sunday. */
  weekdays?: string[];
  /** Only for languages the browser does not know. Starts with January. */
  months?: string[];
}

export const TRANSLATIONS: Record<TranslatedLanguage, Translation> = {
  ar: {
    languageName: 'العربية',
    title: 'تقويم النجوم والساعات الفلكية',
    introduction: 'ثمانٍ وعشرون فترة في السنة، ولكل ساعة كوكبها. اختر تاريخًا أو اضغط على الدائرة.',
    dateLabel: 'التاريخ',
    today: 'اليوم',
    planetaryHoursTitle: 'ساعات الكواكب',
    planetaryHoursText:
      'يُقسم النهار والليل إلى اثنتي عشرة ساعة متساوية لكل منهما. أدخل وقت الشروق والغروب في مدينتك.',
    sunrise: 'الشروق',
    sunset: 'الغروب',
    day: 'النهار',
    night: 'الليل',
    allPeriodsTitle: 'الفترات الثماني والعشرون',
    footer: 'تقويم تقليدي، وليس تنبؤًا علميًا.',
    allColors: 'الكل',
    currentHour: 'الساعة الآن',
    hour: 'الساعة',
    sunTimesError: 'يجب أن يكون الشروق قبل الغروب.',
    colors: { white: 'أبيض', black: 'أسود', mixed: 'مختلط' },
    ratings: { favourable: 'سعد', unfavourable: 'نحس', ambivalent: 'ممتزج' },
    planets: {
      saturn: 'زحل',
      jupiter: 'المشتري',
      mars: 'المريخ',
      sun: 'الشمس',
      venus: 'الزهرة',
      mercury: 'عطارد',
      moon: 'القمر',
    },
    spaceNames: { earth: 'الأرض', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' },
  },
  en: {
    languageName: 'English',
    title: 'Star calendar and planetary hours',
    introduction:
      'The year in 28 periods, and a planet for every hour. Pick a date or tap the ring.',
    dateLabel: 'Date',
    today: 'Today',
    planetaryHoursTitle: 'Planetary hours',
    planetaryHoursText:
      'Day and night are each divided into twelve equal hours. Enter sunrise and sunset for your city.',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    day: 'Day',
    night: 'Night',
    allPeriodsTitle: 'All 28 periods',
    footer: 'A traditional calendar, not a scientific forecast.',
    allColors: 'All',
    currentHour: 'Current hour',
    hour: 'Hour',
    sunTimesError: 'Sunrise must be before sunset.',
    colors: { white: 'White', black: 'Black', mixed: 'Mixed' },
    ratings: { favourable: 'Favourable', unfavourable: 'Unfavourable', ambivalent: 'Mixed' },
    planets: {
      saturn: 'Saturn',
      jupiter: 'Jupiter',
      mars: 'Mars',
      sun: 'Sun',
      venus: 'Venus',
      mercury: 'Mercury',
      moon: 'Moon',
    },
    spaceNames: { earth: 'Earth', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' },
  },
  de: {
    languageName: 'Deutsch',
    title: 'Sternkalender und Planetenstunden',
    introduction:
      'Das Jahr in 28 Zeiträumen und ein Planet für jede Stunde. Wähle ein Datum oder tippe auf den Ring.',
    dateLabel: 'Datum',
    today: 'Heute',
    planetaryHoursTitle: 'Planetenstunden',
    planetaryHoursText:
      'Tag und Nacht werden jeweils in zwölf gleich lange Stunden geteilt. Gib Sonnenaufgang und Sonnenuntergang für deine Stadt ein.',
    sunrise: 'Sonnenaufgang',
    sunset: 'Sonnenuntergang',
    day: 'Tag',
    night: 'Nacht',
    allPeriodsTitle: 'Alle 28 Zeiträume',
    footer: 'Ein traditioneller Kalender, keine wissenschaftliche Vorhersage.',
    allColors: 'Alle',
    currentHour: 'Aktuelle Stunde',
    hour: 'Stunde',
    clockSuffix: 'Uhr',
    sunTimesError: 'Der Sonnenaufgang muss vor dem Sonnenuntergang liegen.',
    colors: { white: 'Weiß', black: 'Schwarz', mixed: 'Gemischt' },
    ratings: { favourable: 'Günstig', unfavourable: 'Ungünstig', ambivalent: 'Gemischt' },
    planets: {
      saturn: 'Saturn',
      jupiter: 'Jupiter',
      mars: 'Mars',
      sun: 'Sonne',
      venus: 'Venus',
      mercury: 'Merkur',
      moon: 'Mond',
    },
    spaceNames: { earth: 'Erde', uranus: 'Uranus', neptune: 'Neptun', pluto: 'Pluto' },
  },
  fr: {
    languageName: 'Français',
    title: 'Calendrier des étoiles et heures planétaires',
    introduction:
      'L’année en 28 périodes et une planète pour chaque heure. Choisissez une date ou touchez l’anneau.',
    dateLabel: 'Date',
    today: 'Aujourd’hui',
    planetaryHoursTitle: 'Heures planétaires',
    planetaryHoursText:
      'Le jour et la nuit sont divisés chacun en douze heures égales. Indiquez le lever et le coucher du soleil dans votre ville.',
    sunrise: 'Lever du soleil',
    sunset: 'Coucher du soleil',
    day: 'Jour',
    night: 'Nuit',
    allPeriodsTitle: 'Les 28 périodes',
    footer: 'Un calendrier traditionnel, pas une prévision scientifique.',
    allColors: 'Toutes',
    currentHour: 'Heure actuelle',
    hour: 'Heure',
    sunTimesError: 'Le lever du soleil doit précéder le coucher.',
    colors: { white: 'Blanc', black: 'Noir', mixed: 'Mixte' },
    ratings: { favourable: 'Favorable', unfavourable: 'Défavorable', ambivalent: 'Mixte' },
    planets: {
      saturn: 'Saturne',
      jupiter: 'Jupiter',
      mars: 'Mars',
      sun: 'Soleil',
      venus: 'Vénus',
      mercury: 'Mercure',
      moon: 'Lune',
    },
    spaceNames: { earth: 'Terre', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluton' },
  },
  es: {
    languageName: 'Español',
    title: 'Calendario de estrellas y horas planetarias',
    introduction:
      'El año en 28 períodos y un planeta para cada hora. Elige una fecha o toca el anillo.',
    dateLabel: 'Fecha',
    today: 'Hoy',
    planetaryHoursTitle: 'Horas planetarias',
    planetaryHoursText:
      'El día y la noche se dividen cada uno en doce horas iguales. Indica la salida y la puesta del sol en tu ciudad.',
    sunrise: 'Salida del sol',
    sunset: 'Puesta del sol',
    day: 'Día',
    night: 'Noche',
    allPeriodsTitle: 'Los 28 períodos',
    footer: 'Un calendario tradicional, no una predicción científica.',
    allColors: 'Todos',
    currentHour: 'Hora actual',
    hour: 'Hora',
    sunTimesError: 'La salida del sol debe ser anterior a la puesta.',
    colors: { white: 'Blanco', black: 'Negro', mixed: 'Mixto' },
    ratings: { favourable: 'Favorable', unfavourable: 'Desfavorable', ambivalent: 'Mixto' },
    planets: {
      saturn: 'Saturno',
      jupiter: 'Júpiter',
      mars: 'Marte',
      sun: 'Sol',
      venus: 'Venus',
      mercury: 'Mercurio',
      moon: 'Luna',
    },
    spaceNames: { earth: 'Tierra', uranus: 'Urano', neptune: 'Neptuno', pluto: 'Plutón' },
  },
  pt: {
    languageName: 'Português',
    title: 'Calendário das estrelas e horas planetárias',
    introduction:
      'O ano em 28 períodos e um planeta para cada hora. Escolha uma data ou toque no anel.',
    dateLabel: 'Data',
    today: 'Hoje',
    planetaryHoursTitle: 'Horas planetárias',
    planetaryHoursText:
      'O dia e a noite são divididos em doze horas iguais cada um. Indique o nascer e o pôr do sol na sua cidade.',
    sunrise: 'Nascer do sol',
    sunset: 'Pôr do sol',
    day: 'Dia',
    night: 'Noite',
    allPeriodsTitle: 'Os 28 períodos',
    footer: 'Um calendário tradicional, não uma previsão científica.',
    allColors: 'Todos',
    currentHour: 'Hora atual',
    hour: 'Hora',
    sunTimesError: 'O nascer do sol deve ser antes do pôr do sol.',
    colors: { white: 'Branco', black: 'Preto', mixed: 'Misto' },
    ratings: { favourable: 'Favorável', unfavourable: 'Desfavorável', ambivalent: 'Misto' },
    planets: {
      saturn: 'Saturno',
      jupiter: 'Júpiter',
      mars: 'Marte',
      sun: 'Sol',
      venus: 'Vênus',
      mercury: 'Mercúrio',
      moon: 'Lua',
    },
    spaceNames: { earth: 'Terra', uranus: 'Urano', neptune: 'Netuno', pluto: 'Plutão' },
  },
  tr: {
    languageName: 'Türkçe',
    title: 'Yıldız takvimi ve gezegen saatleri',
    introduction:
      'Yılın 28 dönemi ve her saatin bir gezegeni. Bir tarih seçin veya halkaya dokunun.',
    dateLabel: 'Tarih',
    today: 'Bugün',
    planetaryHoursTitle: 'Gezegen saatleri',
    planetaryHoursText:
      'Gündüz ve gece ayrı ayrı on iki eşit saate bölünür. Şehriniz için gün doğumu ve gün batımını girin.',
    sunrise: 'Gün doğumu',
    sunset: 'Gün batımı',
    day: 'Gündüz',
    night: 'Gece',
    allPeriodsTitle: '28 dönemin tümü',
    footer: 'Geleneksel bir takvimdir, bilimsel bir tahmin değildir.',
    allColors: 'Tümü',
    currentHour: 'Şu anki saat',
    hour: 'Saat',
    sunTimesError: 'Gün doğumu gün batımından önce olmalıdır.',
    colors: { white: 'Beyaz', black: 'Siyah', mixed: 'Karışık' },
    ratings: { favourable: 'Uğurlu', unfavourable: 'Uğursuz', ambivalent: 'Karışık' },
    planets: {
      saturn: 'Satürn',
      jupiter: 'Jüpiter',
      mars: 'Mars',
      sun: 'Güneş',
      venus: 'Venüs',
      mercury: 'Merkür',
      moon: 'Ay',
    },
    spaceNames: { earth: 'Dünya', uranus: 'Uranüs', neptune: 'Neptün', pluto: 'Plüton' },
  },
  // Pular (Fuuta Jaloo): draft, to be checked by native speakers. Months from Unicode CLDR.
  // The long sentences are still in French.
  fuf: {
    languageName: 'Pular',
    title: 'Koode hitaande nden',
    introduction:
      'L’année en 28 périodes et une planète pour chaque heure. Choisissez une date ou touchez l’anneau.',
    dateLabel: 'Ñalnde',
    today: 'Hannde',
    planetaryHoursTitle: 'Njamdi koode',
    planetaryHoursText:
      'Le jour et la nuit sont divisés chacun en douze heures égales. Indiquez le lever et le coucher du soleil dans votre ville.',
    sunrise: 'Fuɗugol naange',
    sunset: 'Mutugol naange',
    day: 'Ñalorma',
    night: 'Jemma',
    allPeriodsTitle: 'Les 28 périodes',
    footer: 'Un calendrier traditionnel, pas une prévision scientifique.',
    allColors: 'Fow',
    currentHour: 'Jooni',
    hour: 'Njamdi',
    sunTimesError: 'Le lever du soleil doit précéder le coucher.',
    colors: { white: 'Rawnuɗun', black: 'Ɓawluɗun', mixed: 'Jillondirɗun' },
    ratings: { favourable: 'Moƴƴun', unfavourable: 'Bonɗun', ambivalent: 'Jillondirɗun' },
    planets: {
      saturn: 'Saturn',
      jupiter: 'Jupiter',
      mars: 'Mars',
      sun: 'Naange',
      venus: 'Venus',
      mercury: 'Merkur',
      moon: 'Lewru',
    },
    spaceNames: { earth: 'Leydi', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluton' },
    weekdays: ['Alahadi', 'Altine', 'Talaata', 'Alarba', 'Alkamiisa', 'Aljumaa', 'Asewe'],
    months: [
      'Siilo',
      'Colto',
      'Mbooyo',
      'Seeto',
      'Duujo',
      'Korso',
      'Morso',
      'Juko',
      'Silto',
      'Yarko',
      'Jolo',
      'Bowto',
    ],
  },
};
