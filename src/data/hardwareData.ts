export type HardwareCategory = 'elektr' | 'santexnika' | 'qurilish' | 'asbob';

export interface HardwareItem {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  price: number; // in so'm
  stock: number;
  unit: string;
  lowStock: boolean;
  category: HardwareCategory;
  categoryLabel: string;
  color: string; // hero background tint matching the tool
  accent: string;
  specLine1: string;
  specLine2: string;
  warranty: string;
  origin: string;
  durability: number; // 0-100 animated bar
  popularity: number; // 0-100 animated bar
  description: string;
  sku: string;
  keywords: string[];
  altSuggestion?: string;
}

export const HARDWARE_ITEMS: HardwareItem[] = [
  // 0..4: Elektr (original screenshot row 1)
  {
    id: 0,
    slug: 'rozetka',
    name: 'Rozetka',
    shortName: 'ROZETKA',
    price: 18000,
    stock: 39,
    unit: 'ta',
    lowStock: false,
    category: 'elektr',
    categoryLabel: 'Elektr',
    color: '#c4cdd4',
    accent: '#c6df6b',
    specLine1: '16A · 250V · Yerga ulangan',
    specLine2: 'Yashirin o‘rnatish · Oq korpus',
    warranty: '2 yil kafolat',
    origin: 'Turkiya / Standart',
    durability: 92,
    popularity: 88,
    description: 'Ishonchli mis kontaktli, issiqqa chidamli korpusli devor rozetkasi.',
    sku: 'BNK-EL-001',
    keywords: ['rozetka', 'razetka', 'socket', 'shtek'],
  },
  {
    id: 1,
    slug: 'led-lampa',
    name: 'LED lampa',
    shortName: 'LED LAMPA',
    price: 9500,
    stock: 58,
    unit: 'ta',
    lowStock: false,
    category: 'elektr',
    categoryLabel: 'Elektr',
    color: '#dcd29d',
    accent: '#f5dc6e',
    specLine1: '12W · E27 · 4000K iliq oq',
    specLine2: '30 000 soat xizmat muddati',
    warranty: '1 yil kafolat',
    origin: 'O‘zbekiston',
    durability: 89,
    popularity: 96,
    description: 'Kam elektr sarflaydigan, ko‘zni charchatmaydigan yorqin LED lampa.',
    sku: 'BNK-EL-002',
    keywords: ['led', 'lampa', 'lampochka', 'chiroq', 'bulb'],
  },
  {
    id: 2,
    slug: 'avtomat-16a',
    name: 'Avtomat 16A',
    shortName: 'AVTOMAT 16A',
    price: 38000,
    stock: 24,
    unit: 'ta',
    lowStock: false,
    category: 'elektr',
    categoryLabel: 'Elektr',
    color: '#aeb9c7',
    accent: '#d9483b',
    specLine1: '1P · 16A · C toifa · 6kA',
    specLine2: 'DIN reyka uchun avtomatik uzgich',
    warranty: '3 yil kafolat',
    origin: 'Germaniya tex.',
    durability: 96,
    popularity: 91,
    description: 'Qisqa tutashuv va ortiqcha yuklamadan tarmoqni darhol himoya qiladi.',
    sku: 'BNK-EL-003',
    keywords: ['avtomat', 'aftomat', '16a', 'uzgich', 'breaker'],
  },
  {
    id: 3,
    slug: 'vvg-kabel',
    name: 'VVG kabel',
    shortName: 'VVG KABEL',
    price: 19500,
    stock: 175,
    unit: 'm',
    lowStock: false,
    category: 'elektr',
    categoryLabel: 'Elektr',
    color: '#e0a97b',
    accent: '#f27c22',
    specLine1: '3×2.5 mm² · Mis tomir',
    specLine2: 'Ikki qavat PVX izolyatsiya',
    warranty: '10 yil xizmat',
    origin: 'O‘zbekiston',
    durability: 97,
    popularity: 94,
    description: 'Uy va sanoat tarmoqlari uchun chidamli mis kabel (metrda sotiladi).',
    sku: 'BNK-EL-004',
    keywords: ['vvg', 'kabel', 'sim', 'kabell', 'cable'],
  },
  {
    id: 4,
    slug: 'izolenta',
    name: 'Izolenta',
    shortName: 'IZOLENTA',
    price: 5000,
    stock: 44,
    unit: 'ta',
    lowStock: false,
    category: 'elektr',
    categoryLabel: 'Elektr',
    color: '#8db4df',
    accent: '#2877d6',
    specLine1: '19 mm × 20 m · Ko‘k PVX',
    specLine2: 'Kuchli yopishuv · Namlikdan himoya',
    warranty: 'Sertifikatlangan',
    origin: 'Xitoy / Pro',
    durability: 84,
    popularity: 90,
    description: 'Sim ulanishlarini xavfsiz izolyatsiya qiluvchi cho‘ziluvchan lenta.',
    sku: 'BNK-EL-005',
    keywords: ['izolenta', 'izalyenta', 'lenta', 'skotch', 'tape'],
  },

  // 5..9: Santexnika va mahkamlash (original screenshot row 2)
  {
    id: 5,
    slug: 'smesitel',
    name: 'Smesitel',
    shortName: 'SMESITEL',
    price: 200000,
    stock: 5,
    unit: 'ta',
    lowStock: true,
    category: 'santexnika',
    categoryLabel: 'Santexnika',
    color: '#9db4bd',
    accent: '#f27b65',
    specLine1: 'Zanglamas xrom · Keramik kartrij',
    specLine2: 'Oshxona va vanna uchun universal',
    warranty: '3 yil kafolat',
    origin: 'Turkiya',
    durability: 95,
    popularity: 89,
    description: 'Silliq buriluvchi, tomchilamaydigan premium xrom smesitel.',
    sku: 'BNK-SN-006',
    keywords: ['smesitel', 'smestel', 'jumrak', 'kran', 'faucet'],
  },
  {
    id: 6,
    slug: 'sharli-kran',
    name: 'Sharli kran',
    shortName: 'SHARLI KRAN',
    price: 38000,
    stock: 19,
    unit: 'ta',
    lowStock: false,
    category: 'santexnika',
    categoryLabel: 'Santexnika',
    color: '#d3b27d',
    accent: '#d93f2e',
    specLine1: 'Latun korpus · 1/2" rezba',
    specLine2: 'Bosimga chidamli · Qizil dastak',
    warranty: '2 yil kafolat',
    origin: 'Italiya dizayn',
    durability: 94,
    popularity: 87,
    description: 'Issiq va sovuq suv tizimlarida suvni ishonchli to‘suvchi sharli kran.',
    sku: 'BNK-SN-007',
    keywords: ['sharli', 'sharli kran', 'ventel', 'ventil'],
  },
  {
    id: 7,
    slug: 'ppr-truba',
    name: 'PPR truba',
    shortName: 'PPR TRUBA',
    price: 10000,
    stock: 120,
    unit: 'm',
    lowStock: false,
    category: 'santexnika',
    categoryLabel: 'Santexnika',
    color: '#9bc4b0',
    accent: '#238a57',
    specLine1: 'Ø20 mm · PN20 · Polipropilen',
    specLine2: 'Issiq va sovuq suv quvuri',
    warranty: '25 yil xizmat',
    origin: 'O‘zbekiston',
    durability: 96,
    popularity: 92,
    description: 'Zanglamaydigan va payvandlanuvchi uzoq muddatli PPR quvur.',
    sku: 'BNK-SN-008',
    keywords: ['ppr', 'truba', 'quvur', 'pipe'],
  },
  {
    id: 8,
    slug: 'silikon',
    name: 'Silikon',
    shortName: 'SILIKON',
    price: 28000,
    stock: 30,
    unit: 'ta',
    lowStock: false,
    category: 'santexnika',
    categoryLabel: 'Santexnika',
    color: '#93bfb6',
    accent: '#2c8f73',
    specLine1: '280 ml · Sanitariya germetigi',
    specLine2: 'Mog‘or va namlikka qarshi',
    warranty: '18 oy saqlash',
    origin: 'Turkiya',
    durability: 88,
    popularity: 85,
    description: 'Vanna, rakovina va oyna choklarini mahkam yopuvchi oq silikon.',
    sku: 'BNK-SN-009',
    keywords: ['silikon', 'germetik', 'silicone', 'kley'],
  },
  {
    id: 9,
    slug: 'samorez',
    name: 'Samorez',
    shortName: 'SAMOREZ',
    price: 30000,
    stock: 25,
    unit: 'kg',
    lowStock: false,
    category: 'santexnika',
    categoryLabel: 'Mahkamlash',
    color: '#88a7d0',
    accent: '#2f65b3',
    specLine1: '3.5×45 mm · Po‘lat qotishma',
    specLine2: 'Yog‘och va gipsokarton uchun',
    warranty: 'Zangga chidamli',
    origin: 'Rossiya / Pro',
    durability: 93,
    popularity: 95,
    description: 'O‘tkir uchli, zangga chidamli mustahkam samorezlar to‘plami.',
    sku: 'BNK-SN-010',
    keywords: ['samorez', 'shurup', 'vint', 'mix'],
  },

  // 10..14: Qurilish va asboblar (original screenshot row 3)
  {
    id: 10,
    slug: 'sement-m400',
    name: 'Sement M400',
    shortName: 'SEMENT M400',
    price: 65000,
    stock: 35,
    unit: 'qop',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Qurilish',
    color: '#c8bea7',
    accent: '#1b634e',
    specLine1: '50 kg qop · Portlend sement',
    specLine2: 'Poydevor, styajka va suvoq uchun',
    warranty: 'GOST standart',
    origin: 'Ohangaron / Qizilqum',
    durability: 95,
    popularity: 99,
    description: 'Tez qotuvchi, yuqori mustahkamlikka ega klassik M400 sementi.',
    sku: 'BNK-QR-011',
    keywords: ['sement', 'm400', 'm4', 'tsement', 'cement', 'qop'],
    altSuggestion: 'Sement M500, 50 kg',
  },
  {
    id: 11,
    slug: 'emal-boyoq',
    name: 'Emal bo‘yoq',
    shortName: 'EMAL BO‘YOQ',
    price: 85000,
    stock: 16,
    unit: 'ta',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Bo‘yoq',
    color: '#d99993',
    accent: '#e03e2f',
    specLine1: '2.7 kg banka · Yaltiroq qizil',
    specLine2: 'Yog‘och va metall yuzalar uchun',
    warranty: '5 yil rang',
    origin: 'O‘zbekiston',
    durability: 90,
    popularity: 84,
    description: 'Ob-havoga chidamli, tekis yotuvchi va tez quriydigan emal bo‘yoq.',
    sku: 'BNK-QR-012',
    keywords: ['emal', 'boyoq', "bo'yoq", 'kraska', 'paint', 'banka'],
  },
  {
    id: 12,
    slug: 'bolga',
    name: 'Bolg‘a',
    shortName: 'BOLG‘A',
    price: 55000,
    stock: 7,
    unit: 'ta',
    lowStock: true,
    category: 'asbob',
    categoryLabel: 'Asbob',
    color: '#a3b3a6',
    accent: '#f27b65',
    specLine1: '500 g · Temir bosh · Mix sug‘urgich',
    specLine2: 'Sirpanmaydigan ergonomik dasta',
    warranty: 'Umrbod po‘lat',
    origin: 'Usta Pro',
    durability: 98,
    popularity: 93,
    description: 'Usta uchun qulay muvozanatga ega, zarbaga chidamli klassik bolg‘a.',
    sku: 'BNK-AS-013',
    keywords: ['bolga', "bolg'a", 'hammer'],
  },
  {
    id: 13,
    slug: 'ruletka',
    name: 'Ruletka',
    shortName: 'RULETKA',
    price: 35000,
    stock: 12,
    unit: 'ta',
    lowStock: false,
    category: 'asbob',
    categoryLabel: 'Asbob',
    color: '#e6c96c',
    accent: '#f2be1a',
    specLine1: '15 m · Po‘lat lenta · Stop-tugma',
    specLine2: 'Zarbaga chidamli sariq korpus',
    warranty: '1 yil kafolat',
    origin: 'Usta Pro',
    durability: 91,
    popularity: 92,
    description: 'Aniq o‘lchov beruvchi, magnit ilgakli professional qurilish ruletkasi.',
    sku: 'BNK-AS-014',
    keywords: ['ruletka', 'metr', 'o‘lchagich'],
  },
  {
    id: 14,
    slug: 'qolqop',
    name: 'Qo‘lqop',
    shortName: 'QO‘LQOP',
    price: 4000,
    stock: 80,
    unit: 'juft',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Himoya',
    color: '#d99e77',
    accent: '#f26a21',
    specLine1: 'Qalin trikotaj · Rezina qoplama',
    specLine2: 'Qurilish va xo‘jalik ishlari uchun',
    warranty: 'Sifatli ip',
    origin: 'O‘zbekiston',
    durability: 86,
    popularity: 97,
    description: 'Qo‘lni ishqalanishdan himoya qiluvchi, qulay nafas oluvchi ishchi qo‘lqop.',
    sku: 'BNK-QR-015',
    keywords: ['qolqop', "qo'lqop", 'perchatka', 'glove'],
  },

  // 15..24: 10 additional real hardware & construction items
  {
    id: 15,
    slug: 'sement-m500',
    name: 'Sement M500',
    shortName: 'SEMENT M500',
    price: 74000,
    stock: 28,
    unit: 'qop',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Qurilish',
    color: '#9eb8a8',
    accent: '#155c44',
    specLine1: '50 kg qop · Yuqori markali M500',
    specLine2: 'Beton ustun va og‘ir konstruksiya',
    warranty: 'GOST standart',
    origin: 'Qizilqum',
    durability: 99,
    popularity: 93,
    description: 'Eng mustahkam beton qorishmalari uchun premium M500 portlend sementi.',
    sku: 'BNK-QR-016',
    keywords: ['m500', 'sement m500', 'm5'],
  },
  {
    id: 16,
    slug: 'perforator',
    name: 'Perforator',
    shortName: 'PERFORATOR',
    price: 890000,
    stock: 6,
    unit: 'ta',
    lowStock: true,
    category: 'asbob',
    categoryLabel: 'Elektr asbob',
    color: '#7da59e',
    accent: '#f27b65',
    specLine1: '850W · SDS-Plus · 3.2 J zarba',
    specLine2: 'Keys + 3 ta burg‘u jamlanmada',
    warranty: '18 oy kafolat',
    origin: 'Binokor Pro',
    durability: 97,
    popularity: 90,
    description: 'Beton va g‘ishtni oson teshib o‘tuvchi kuchli professional perforator.',
    sku: 'BNK-AS-017',
    keywords: ['perforator', 'perf', 'teshgich'],
  },
  {
    id: 17,
    slug: 'bolgarka',
    name: 'Bolgarka 125',
    shortName: 'BOLGARKA 125',
    price: 420000,
    stock: 11,
    unit: 'ta',
    lowStock: false,
    category: 'asbob',
    categoryLabel: 'Elektr asbob',
    color: '#889aa8',
    accent: '#ff8a2b',
    specLine1: '950W · Ø125 mm disk · 11 000 ayl/min',
    specLine2: 'Himoya qopqog‘i va yon dasta',
    warranty: '1 yil kafolat',
    origin: 'Binokor Pro',
    durability: 95,
    popularity: 92,
    description: 'Armatura, plitka va yog‘ochni aniq kesuvchi burchakli maydalagich.',
    sku: 'BNK-AS-018',
    keywords: ['bolgarka', 'ushm', '125', 'kesgich'],
  },
  {
    id: 18,
    slug: 'shurupovyort',
    name: 'Shurupovyort',
    shortName: 'SHURUPOVYORT',
    price: 540000,
    stock: 9,
    unit: 'ta',
    lowStock: false,
    category: 'asbob',
    categoryLabel: 'Elektr asbob',
    color: '#91a8be',
    accent: '#2889d6',
    specLine1: '18V Li-Ion · 2 ta akkumulyator',
    specLine2: 'LED chiroq · 42 Nm moment',
    warranty: '1 yil kafolat',
    origin: 'Binokor Pro',
    durability: 94,
    popularity: 96,
    description: 'Mebel va gipsokarton o‘rnatishda simsiz ishlash uchun qulay drel-shurupovyort.',
    sku: 'BNK-AS-019',
    keywords: ['drel', 'shurupovyort', 'shurup', 'akkumulyator'],
  },
  {
    id: 19,
    slug: 'kafel',
    name: 'Kafel 30×60',
    shortName: 'KAFEL 30×60',
    price: 115000,
    stock: 46,
    unit: 'm²',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Qurilish',
    color: '#b7c7be',
    accent: '#1f6e54',
    specLine1: '30×60 sm · Keramogranit · Mat',
    specLine2: 'Namlik va yeyilishga chidamli',
    warranty: '15 yil sirt',
    origin: 'Samarqand',
    durability: 96,
    popularity: 88,
    description: 'Oshxona va hammom devorlari uchun zamonaviy geometrik naqshli kafel.',
    sku: 'BNK-QR-020',
    keywords: ['kafel', 'plitka', 'keramika'],
  },
  {
    id: 20,
    slug: 'gipsokarton',
    name: 'Gipsokarton',
    shortName: 'GIPSOKARTON',
    price: 42000,
    stock: 52,
    unit: 'list',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Qurilish',
    color: '#b8c4bc',
    accent: '#4d7c5b',
    specLine1: '12.5 mm · 120×250 sm · Namga chidamli',
    specLine2: 'Devor va shift qoplamasi uchun',
    warranty: 'GOST standart',
    origin: 'O‘zbekiston',
    durability: 87,
    popularity: 91,
    description: 'Tez va tekis devor tiklash uchun yengil, silliq gipsokarton listi.',
    sku: 'BNK-QR-021',
    keywords: ['gipsokarton', 'gips', 'list', 'knauf'],
  },
  {
    id: 21,
    slug: 'rotband',
    name: 'Rotband 30 kg',
    shortName: 'ROTBAND',
    price: 48000,
    stock: 41,
    unit: 'qop',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Qurilish',
    color: '#d4beb2',
    accent: '#d9693d',
    specLine1: '30 kg qop · Gipsli suvoq',
    specLine2: 'Yorilmaydi · Silliq yuza beradi',
    warranty: 'Sifat kafolati',
    origin: 'Knauf / Usta',
    durability: 92,
    popularity: 93,
    description: 'Ichki devor va shiftlarni silliqlash uchun ideal gipsli suvoq aralashmasi.',
    sku: 'BNK-QR-022',
    keywords: ['rotband', 'suvoq', 'shpaklyovka'],
  },
  {
    id: 22,
    slug: 'valik-toplam',
    name: 'Valik to‘plam',
    shortName: 'VALIK',
    price: 32000,
    stock: 22,
    unit: 'ta',
    lowStock: false,
    category: 'asbob',
    categoryLabel: 'Bo‘yoq asbob',
    color: '#c9b39d',
    accent: '#e65b2b',
    specLine1: '25 sm valik + cho‘tka + lotok',
    specLine2: 'Emulsiya va emal uchun',
    warranty: 'Qayta yuviladigan',
    origin: 'Usta Pro',
    durability: 85,
    popularity: 86,
    description: 'Tez va bir tekis bo‘yash uchun to‘liq valik, vannacha va cho‘tka jamlanmasi.',
    sku: 'BNK-AS-023',
    keywords: ['valik', 'chotka', 'cho‘tka', 'boyoq'],
  },
  {
    id: 23,
    slug: 'kaska',
    name: 'Kaska (himoya)',
    shortName: 'KASKA',
    price: 45000,
    stock: 18,
    unit: 'ta',
    lowStock: false,
    category: 'qurilish',
    categoryLabel: 'Himoya',
    color: '#ead376',
    accent: '#f0b911',
    specLine1: 'ABS plastik · Sozlanadigan kamar',
    specLine2: 'Qurilish maydoni uchun xavfsizlik',
    warranty: 'CE sertifikat',
    origin: 'Xavfsizlik Pro',
    durability: 98,
    popularity: 83,
    description: 'Boshni zarba va tushuvchi buyumlardan himoya qiluvchi yengil sariq kaska.',
    sku: 'BNK-QR-024',
    keywords: ['kaska', 'dubulg‘a', 'himoya', 'helmet'],
  },
  {
    id: 24,
    slug: 'anker-bolt',
    name: 'Anker bolt',
    shortName: 'ANKER BOLT',
    price: 22000,
    stock: 64,
    unit: 'paket',
    lowStock: false,
    category: 'santexnika',
    categoryLabel: 'Mahkamlash',
    color: '#9aaab8',
    accent: '#41617c',
    specLine1: 'M10×100 mm · 10 dona paketda',
    specLine2: 'Ruxlangan po‘lat · Beton uchun',
    warranty: 'Zangga chidamli',
    origin: 'Binokor Pro',
    durability: 97,
    popularity: 85,
    description: 'Og‘ir eshik, konditsioner va metall konstruksiyalarni mahkamlash uchun.',
    sku: 'BNK-SN-025',
    keywords: ['anker', 'bolt', 'duzel', 'dyubel'],
  },
];

export const HARDWARE_COUNT = HARDWARE_ITEMS.length;

export function formatSom(amount: number): string {
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function modItem(idx: number): number {
  const n = HARDWARE_ITEMS.length;
  return ((idx % n) + n) % n;
}

const UZ_NUM_WORDS: Record<string, number> = {
  bir: 1,
  bitta: 1,
  ikki: 2,
  ikkita: 2,
  uch: 3,
  uchta: 3,
  tort: 4,
  "to'rt": 4,
  'to‘rt': 4,
  tortta: 4,
  "to'rtta": 4,
  'to‘rtta': 4,
  besh: 5,
  beshta: 5,
  olti: 6,
  oltita: 6,
  yetti: 7,
  yettita: 7,
  sakkiz: 8,
  sakkizta: 8,
  toqqiz: 9,
  "to'qqiz": 9,
  'to‘qqiz': 9,
  toqqizta: 9,
  "to'qqizta": 9,
  on: 10,
  "o'n": 10,
  'o‘n': 10,
  onta: 10,
  "o'nta": 10,
  'o‘nta': 10,
  yigirma: 20,
  yigirmata: 20,
  ottiz: 30,
  "o'ttiz": 30,
  qirq: 40,
  ellik: 50,
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[‘’`ʻʼ]/g, "'")
    .replace(/[«»",.!?;:()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ParsedOrderLine {
  itemId: number;
  qty: number;
}

export function parseUzbekOrder(rawText: string): ParsedOrderLine[] {
  const cleaned = rawText
    .toLowerCase()
    .replace(/[‘’`ʻʼ]/g, "'")
    .replace(/[«»"]/g, ' ');

  const clauses = cleaned
    .split(/[,;]+|\bva\b/)
    .map((c) => normalizeText(c))
    .filter(Boolean);

  const results: ParsedOrderLine[] = [];

  for (const clause of clauses) {
    const tokens = clause.split(' ').filter(Boolean);
    let qty = 1;
    let foundQty = false;

    for (const tok of tokens) {
      if (/^\d+$/.test(tok)) {
        const n = parseInt(tok, 10);
        if (n > 0 && n <= 500) {
          qty = n;
          foundQty = true;
          break;
        }
      }
      if (UZ_NUM_WORDS[tok] !== undefined) {
        qty = UZ_NUM_WORDS[tok];
        foundQty = true;
        break;
      }
    }

    let bestItem: HardwareItem | null = null;
    let bestLen = 0;
    for (const item of HARDWARE_ITEMS) {
      for (const kw of item.keywords) {
        const nkw = normalizeText(kw);
        if (clause.includes(nkw) && nkw.length > bestLen) {
          bestLen = nkw.length;
          bestItem = item;
        }
      }
    }

    if (bestItem) {
      results.push({ itemId: bestItem.id, qty: foundQty ? qty : 1 });
    }
  }

  const merged = new Map<number, number>();
  for (const r of results) {
    merged.set(r.itemId, (merged.get(r.itemId) ?? 0) + r.qty);
  }
  return Array.from(merged.entries()).map(([itemId, qty]) => ({ itemId, qty }));
}

export const QUICK_VOICE_EXAMPLES = [
  '«Akmal akaga o‘nta avtomat»',
  '«ikkita bolg‘a, bitta ruletka»',
  '«yana beshta qo‘lqop»',
  '«bitta perforator, uchta kaska»',
];

export const INSIDE_STEPS = [
  {
    num: '01',
    titleLines: ['Aniq narx', 'va qoldiq'],
    captionLines: ['Har bir jihoz aniq narxda.', 'Ombor real vaqtda yangilanadi.'],
    ry: 0,
  },
  {
    num: '02',
    titleLines: ['Texnik', 'kafolat'],
    captionLines: ['Sinovdan o‘tgan material.', 'Usta uchun tayyor.'],
    ry: 180,
  },
  {
    num: '03',
    titleLines: ['Tez chek', 'va QR kod'],
    captionLines: ['Chek mashinadek chop etiladi.', 'Tortib yirtib yuklab oling.'],
    ry: 360,
  },
  {
    num: '04',
    titleLines: [],
    captionLines: ['Binokor — ishonchli tanlov.', 'Har kuni omborda mavjud.'],
    ry: 720,
  },
];
