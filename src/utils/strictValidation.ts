'use strict';

export const UZBEK_REGIONS = [
  'Toshkent shahri',
  'Toshkent viloyati',
  'Andijon viloyati',
  'Buxoro viloyati',
  'Farg‘ona viloyati',
  'Jizzax viloyati',
  'Xorazm viloyati',
  'Namangan viloyati',
  'Navoiy viloyati',
  'Qashqadaryo viloyati',
  'Qoraqalpog‘iston Respublikasi',
  'Samarqand viloyati',
  'Sirdaryo viloyati',
  'Surxondaryo viloyati',
] as const;

export type UzbekRegion = (typeof UZBEK_REGIONS)[number];
export type PaymentMethod = 'Naqd' | 'Karta' | 'Nasiya';
export type OrderStatus = 'Yangi' | 'Tasdiqlangan' | 'Yetkazilmoqda' | 'Yakunlandi';

const VALID_PAYMENTS: ReadonlySet<string> = new Set<PaymentMethod>(['Naqd', 'Karta', 'Nasiya']);
const VALID_REGIONS: ReadonlySet<string> = new Set<string>(UZBEK_REGIONS);
const VALID_STATUSES: ReadonlySet<string> = new Set<OrderStatus>([
  'Yangi',
  'Tasdiqlangan',
  'Yetkazilmoqda',
  'Yakunlandi',
]);

// Official Uzbekistan mobile operator codes (9 digits after +998)
const UZ_OPERATOR_PREFIXES: ReadonlySet<string> = new Set([
  '20', '33', '50', '55', '61', '62', '65', '66', '67', '69',
  '70', '71', '72', '73', '74', '75', '76', '77', '78', '79',
  '88', '90', '91', '93', '94', '95', '97', '98', '99',
]);

export interface SafeOrderInput {
  firstName: string;
  lastName: string;
  phone: string;
  region: UzbekRegion;
  address: string;
  payment: PaymentMethod;
  items: Array<{ itemId: number; qty: number }>;
}

export interface ValidationResult<T> {
  ok: boolean;
  value?: T;
  error?: string;
  field?: string;
}

export function sanitizePlainText(input: unknown, maxLen: number): string {
  'use strict';
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function normalizeUzPhone(raw: unknown): string {
  'use strict';
  if (typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  const core = digits.startsWith('998') ? digits.slice(3) : digits;
  const d = core.slice(0, 9);
  let out = '+998';
  if (d.slice(0, 2)) out += ` ${d.slice(0, 2)}`;
  if (d.slice(2, 5)) out += ` ${d.slice(2, 5)}`;
  if (d.slice(5, 7)) out += ` ${d.slice(5, 7)}`;
  if (d.slice(7, 9)) out += ` ${d.slice(7, 9)}`;
  return out;
}

export function validateStrictName(raw: unknown, label: string): ValidationResult<string> {
  'use strict';
  const cleaned = sanitizePlainText(raw, 48);
  if (cleaned.length < 2) {
    return { ok: false, error: `${label} kamida 2 ta harfdan iborat bo‘lishi kerak.` };
  }
  // Allow latin, cyrillic, Uzbek apostrophes, spaces, hyphens
  if (!/^[\p{L}\s'’‘`-]{2,48}$/u.test(cleaned)) {
    return { ok: false, error: `${label} faqat harflardan iborat bo‘lishi kerak.` };
  }
  return { ok: true, value: cleaned };
}

export function validateStrictPhone(raw: unknown): ValidationResult<string> {
  'use strict';
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Telefon raqami kiritilmadi.' };
  }
  const digits = raw.replace(/\D/g, '');
  const full = digits.startsWith('998') ? digits : digits.length === 9 ? `998${digits}` : digits;
  if (full.length !== 12 || !full.startsWith('998')) {
    return { ok: false, error: 'Telefon raqamini to‘liq kiriting: +998 XX XXX XX XX' };
  }
  const prefix = full.slice(3, 5);
  if (!UZ_OPERATOR_PREFIXES.has(prefix)) {
    return { ok: false, error: `Noto‘g‘ri operator kodi (+998 ${prefix}). Haqiqiy O‘zbekiston raqamini kiriting.` };
  }
  return { ok: true, value: normalizeUzPhone(full) };
}

export function validateStrictRegion(raw: unknown): ValidationResult<UzbekRegion> {
  'use strict';
  const cleaned = sanitizePlainText(raw, 64);
  if (!cleaned) {
    return { ok: false, error: 'Iltimos, viloyat yoki shaharni ro‘yxatdan aniq tanlang.' };
  }
  // Accept apostrophe variants by normalizing to canonical UzbekRegion
  const normalized = cleaned.replace(/['’`]/g, '‘');
  for (const r of UZBEK_REGIONS) {
    if (r === cleaned || r.replace(/['’`]/g, '‘') === normalized || r.toLowerCase() === cleaned.toLowerCase()) {
      return { ok: true, value: r };
    }
  }
  if (!VALID_REGIONS.has(cleaned)) {
    return { ok: false, error: 'Viloyat nomi noto‘g‘ri. Faqat O‘zbekistonning rasmiy viloyatlarini tanlang.' };
  }
  return { ok: true, value: cleaned as UzbekRegion };
}

export function validateStrictOrderCode(raw: unknown): ValidationResult<string> {
  'use strict';
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Chek kodi noto‘g‘ri.' };
  }
  const upper = raw.trim().toUpperCase();
  if (/^BNK-\d{6}$/.test(upper)) {
    return { ok: true, value: upper };
  }
  if (/^\d{6}$/.test(upper)) {
    return { ok: true, value: `BNK-${upper}` };
  }
  return { ok: false, error: 'Chek kodi BNK-123456 ko‘rinishida bo‘lishi kerak.' };
}

export function validateStrictPayment(raw: unknown): ValidationResult<PaymentMethod> {
  'use strict';
  if (typeof raw === 'string' && VALID_PAYMENTS.has(raw)) {
    return { ok: true, value: raw as PaymentMethod };
  }
  return { ok: false, error: 'To‘lov turi noto‘g‘ri.' };
}

export function validateStrictStatus(raw: unknown): ValidationResult<OrderStatus> {
  'use strict';
  if (typeof raw === 'string' && VALID_STATUSES.has(raw)) {
    return { ok: true, value: raw as OrderStatus };
  }
  return { ok: false, error: 'Buyurtma holati noto‘g‘ri.' };
}

export function validateStrictOrderInput(
  payload: unknown,
  maxCatalogId: number,
): ValidationResult<SafeOrderInput> {
  'use strict';
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'Buyurtma ma‘lumotlari noto‘g‘ri.' };
  }
  const p = payload as Record<string, unknown>;

  const fn = validateStrictName(p.firstName, 'Ism');
  if (!fn.ok) return { ok: false, error: fn.error, field: 'firstName' };

  const ln = validateStrictName(p.lastName, 'Familya');
  if (!ln.ok) return { ok: false, error: ln.error, field: 'lastName' };

  const ph = validateStrictPhone(p.phone);
  if (!ph.ok) return { ok: false, error: ph.error, field: 'phone' };

  const reg = validateStrictRegion(p.region);
  if (!reg.ok) return { ok: false, error: reg.error, field: 'region' };

  const address = sanitizePlainText(p.address, 180);
  if (address.length < 3) {
    return { ok: false, error: 'Tuman / ko‘cha / mo‘ljalni aniq kiriting (kamida 3 ta belgi).', field: 'address' };
  }

  const pay = validateStrictPayment(p.payment);
  if (!pay.ok) return { ok: false, error: pay.error, field: 'payment' };

  if (!Array.isArray(p.items) || p.items.length === 0 || p.items.length > 60) {
    return { ok: false, error: 'Savatda kamida 1 ta mahsulot bo‘lishi kerak.', field: 'items' };
  }

  const safeItems: Array<{ itemId: number; qty: number }> = [];
  for (const rawItem of p.items) {
    if (!rawItem || typeof rawItem !== 'object') {
      return { ok: false, error: 'Mahsulot qatori noto‘g‘ri.', field: 'items' };
    }
    const row = rawItem as Record<string, unknown>;
    const itemId = Number(row.itemId);
    const qty = Number(row.qty);
    if (!Number.isInteger(itemId) || itemId < 0 || itemId > maxCatalogId) {
      return { ok: false, error: 'Noma‘lum mahsulot ID aniqlandi.', field: 'items' };
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) {
      return { ok: false, error: 'Mahsulot soni 1 dan 999 gacha bo‘lishi kerak.', field: 'items' };
    }
    safeItems.push({ itemId, qty });
  }

  return {
    ok: true,
    value: {
      firstName: fn.value!,
      lastName: ln.value!,
      phone: ph.value!,
      region: reg.value!,
      address,
      payment: pay.value!,
      items: safeItems,
    },
  };
}

export function isValidImageDataUrl(raw: unknown, maxChars = 1_500_000): boolean {
  if (typeof raw !== 'string') return false;
  if (raw.length === 0 || raw.length > maxChars) return false;
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw);
}

export function isValidTelegramUsername(raw: unknown): string | null {
  'use strict';
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^@+/, '');
  if (/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function isValidTelegramChatId(raw: unknown): string | null {
  'use strict';
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const cleaned = String(raw).trim();
  if (/^-?\d{5,15}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}
