/**
 * The single source of Uzbek (Latin) UI text. Components must not contain
 * user-facing string literals.
 *
 * Verdict reasons, evidence and checklist items are NOT here: they arrive
 * already rendered from the backend (`reasonUz`, `textUz`).
 */

export const uz = {
  app: {
    name: 'TenderFit',
    tagline: 'Bu tenderga kirsam arziydimi?',
    disclaimer: 'Bu tavsiya. Yakuniy qaror sizniki.',
    dataAsOf: (date: string) => `Ma'lumotlar holati: ${date}`,
  },
  nav: {
    lots: 'Lotlar',
    profile: 'Profil',
  },
  verdict: {
    KIR: 'KIR',
    EHTIYOT_BOL: "EHTIYOT BO'L",
    KIRMA: 'KIRMA',
  },
  verdictHint: {
    KIR: 'Asosiy shartlar sizga mos.',
    EHTIYOT_BOL: "Ishtirok etishdan oldin ogohlantirishlarni ko'rib chiqing.",
    KIRMA: "Kamida bitta jiddiy to'siq bor.",
  },
  signalStatus: {
    GOOD: 'Yaxshi',
    WARN: 'Ogohlantirish',
    BLOCK: "To'siq",
    UNKNOWN: "Ma'lumot yetarli emas",
  },
  signalTitle: {
    category: 'Toifa',
    timeLeft: 'Qolgan vaqt',
    budget: 'Lot qiymati',
    region: 'Hudud',
    competition: 'Raqobat',
    buyerConcentration: 'Buyurtmachi va yetkazib beruvchilar',
  },
  competition: {
    label: 'Raqobat darajasi',
    past: 'past',
    orta: "o'rta",
    yuqori: 'yuqori',
  },
  common: {
    sampleSize: (n: number) => `n = ${n}`,
    sources: 'Manbalar',
    moreSources: (n: number) => `Yana ${n} ta manba`,
    lotPage: 'Lot sahifasi',
    retry: 'Qayta urinish',
    loadMore: "Ko'proq",
    back: 'Lotlarga qaytish',
    currencySom: "so'm",
    regionUnknown: "Hudud noma'lum",
  },
  timeLeft: {
    closed: 'Yopilgan',
    daysHours: (d: number, h: number) => `${d} kun ${h} soat`,
    hours: (h: number) => `${h} soat`,
  },
  profile: {
    title: 'Profil',
    intro: "Toifa, hudud va maksimal shartnoma qiymatini kiriting. Ma'lumotlar faqat shu brauzerda saqlanadi.",
    categories: 'Toifa',
    categoriesHelp: 'Kamida bitta toifani tanlang',
    regions: 'Hududlar',
    regionsHelp: 'Ishlay oladigan hududlaringiz (ixtiyoriy)',
    maxContractValue: 'Maksimal shartnoma qiymati',
    maxContractValueHelp: "So'mda, siz bajara oladigan eng katta shartnoma",
    save: 'Saqlash',
    clear: 'Tozalash',
    saved: 'Profil saqlandi',
    errors: {
      categoriesRequired: 'Kamida bitta toifani tanlang',
      categoriesTooMany: "Ko'pi bilan 10 ta toifa",
      valueRequired: "Musbat qiymat kiriting",
      valueTooLarge: 'Qiymat juda katta',
    },
  },
  lots: {
    title: 'Ochiq lotlar',
    referenceLabel: 'Lot havolasi yoki raqami',
    referencePlaceholder: 'https://etender.uzex.uz/lot/529731 yoki 529731',
    referenceSubmit: "Ko'rish",
    referenceInvalid: "Havola yoki lot raqami noto'g'ri",
    filterCategory: 'Toifa',
    filterRegion: 'Hudud',
    filterAll: 'Barchasi',
    resetFilters: 'Filtrlarni tozalash',
    noProfile: "Har bir lot uchun hukmni ko'rish uchun profilni to'ldiring.",
    fillProfile: "Profilni to'ldirish",
    empty: 'Mos lot topilmadi',
    emptyHint: "Filtrlarni o'zgartirib ko'ring.",
    total: (n: number) => `${n} ta lot`,
    buyer: 'Buyurtmachi',
    budget: 'Qiymati',
    timeLeft: 'Qolgan vaqt',
  },
  lot: {
    verdictTitle: 'Hukm',
    signalsTitle: 'Sabablar',
    noProfile: "Hukmni ko'rish uchun avval profilni to'ldiring.",
    deposit: 'Zakalat',
    depositCheck: 'Lot sahifasida tekshiring',
    similarDealsTitle: (total: number, months: number) => `O'xshash o'tgan bitimlar (${total} ta, so'nggi ${months} oy)`,
    similarDealsEmpty: 'O\'xshash bitimlar topilmadi',
    dealWinner: "G'olib",
    dealBuyer: 'Buyurtmachi',
    dealStartCost: "Boshlang'ich narx",
    dealCost: 'Bitim narxi',
    dealParticipants: (n: number) => `${n} ishtirokchi`,
    checklistTitle: "Umumiy tayyorgarlik ro'yxati",
    checklistNote: "Bu ro'yxat umumiy, aynan shu lotga xos emas.",
  },
  errors: {
    network: "Server bilan aloqa yo'q. Internet yoki serverni tekshiring.",
    timeout: 'Server javob bermadi. Qayta urinib ko\'ring.',
    noData: "Ma'lumotlar hali yuklanmagan.",
    lotNotFound: 'Lot topilmadi.',
    invalidReference: "Havola yoki lot raqami noto'g'ri.",
    validation: "Profil ma'lumotlari noto'g'ri. Profilni yangilang.",
    generic: "Kutilmagan xatolik yuz berdi.",
    pageNotFound: 'Sahifa topilmadi.',
  },
} as const;

export type Uz = typeof uz;
