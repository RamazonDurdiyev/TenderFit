/**
 * Keyword dictionary for classifying lot titles. There is no category field in
 * the source, so this is the only classification signal.
 *
 * Terms are lower-case stems matched at the START of a word, in Uzbek Latin,
 * Uzbek Cyrillic and Russian. `strong` terms are unambiguous and win over
 * exclusions; `weak` terms (e.g. "стол", "шкаф") need the exclusions to drop
 * look-alikes such as canteens or electrical cabinets.
 *
 * Phase 1 (spike) copy. Phase 2 promotes this into the domain package and adds
 * manual-review tests.
 */

export interface CategoryDefinition {
  id: string;
  labelUz: string;
  strong: string[];
  weak: string[];
  exclude: string[];
  /** Terms sent to the source's `Keyword` filter to narrow deal downloads. */
  serverKeywords: string[];
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'furniture',
    labelUz: 'Mebel',
    strong: ['mebel', 'мебел', 'мебл'],
    weak: [
      // Uzbek Latin
      'stol', 'stul', 'shkaf', 'kreslo', 'divan', 'parta', 'javon', 'karavot', 'krovat', 'tumba',
      'stellaj', 'stelaj', "o'rindiq", 'garderob', 'taburet', 'skameyka',
      // Uzbek Cyrillic
      'жавон', 'каравот', 'ўриндиқ', 'уриндик',
      // Russian
      'стол', 'стул', 'шкаф', 'кресл', 'диван', 'парта', 'парты', 'кроват', 'тумб', 'стеллаж',
      'гардероб', 'табурет', 'скамь', 'скамей', 'банкетк',
    ],
    exclude: [
      // canteens, cutlery, carpentry services
      'столов', 'stolov', 'столяр', 'oshxona xizmat',
      // electrical / server / lab cabinets and appliances
      'электр', 'elektr', 'щит', 'коммутац', 'серверн', 'server', 'телекоммуникац', 'сушильн',
      'холодильн', 'вытяжн', 'boshqaruv shkaf', 'шкаф управлен', 'шкафа управлен',
      // medical tables / chairs, sport
      'операцион', 'стоматолог', 'stomatolog', 'гинеколог', 'коляск', 'tennis', 'теннис',
    ],
    serverKeywords: [
      'mebel', 'мебел', 'stol', 'стол', 'stul', 'стул', 'shkaf', 'шкаф', 'kreslo', 'кресл',
      'divan', 'диван', 'parta', 'парта', 'кроват', 'karavot', 'стеллаж', 'javon',
    ],
  },
  // Comparators: measured only so a better demo category can be suggested.
  {
    id: 'computers',
    labelUz: 'Kompyuter texnikasi',
    strong: ['kompyuter', 'компьютер', 'компютер', 'ноутбук', 'noutbuk', 'оргтехник', 'printer', 'принтер', 'моноблок', 'monoblok'],
    weak: ['монитор', 'monitor', 'сервер'],
    exclude: ['мониторинг', 'monitoring'],
    serverKeywords: [],
  },
  {
    id: 'stationery',
    labelUz: 'Kanselyariya',
    strong: ['kanselyar', 'kantselyar', 'канцеляр', 'канцтовар'],
    weak: ["qog'oz", 'qogoz', 'бумаг', 'қоғоз'],
    exclude: [],
    serverKeywords: [],
  },
  {
    id: 'construction',
    labelUz: "Qurilish va ta'mirlash",
    strong: ["ta'mir", 'tamir', 'таъмир', 'ремонт', 'qurilish', 'қурилиш', 'строител', 'реконструкц', 'rekonstruk'],
    weak: [],
    exclude: [],
    serverKeywords: [],
  },
  {
    id: 'food',
    labelUz: 'Oziq-ovqat',
    strong: ['oziq-ovqat', 'озиқ-овқат', 'продукты питания', 'продуктов питания', 'ovqatlanish', 'овқатланиш', 'питани'],
    weak: ['go\'sht', 'мясо', 'гўшт', 'non ', 'хлеб', 'сут', 'молок'],
    exclude: [],
    serverKeywords: [],
  },
  {
    id: 'medical',
    labelUz: 'Tibbiy buyumlar',
    strong: ['tibbiy', 'тиббий', 'медицин', 'лекарств', 'препарат', 'dori-darmon', 'дори-дармон'],
    weak: ['dori', 'дори', 'реагент', 'reagent'],
    exclude: [],
    serverKeywords: [],
  },
];
