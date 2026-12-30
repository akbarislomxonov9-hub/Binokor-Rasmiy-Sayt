'use strict';

import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { formatSom, HARDWARE_ITEMS } from './src/data/hardwareData';
import {
  isValidImageDataUrl,
  isValidTelegramChatId,
  isValidTelegramUsername,
  sanitizePlainText,
  validateStrictOrderCode,
  validateStrictOrderInput,
  validateStrictStatus,
  type OrderStatus,
  type PaymentMethod,
  type UzbekRegion,
} from './src/utils/strictValidation';

interface StoredOrderLine {
  itemId: number;
  name: string;
  unit: string;
  price: number;
  qty: number;
}

interface StoredOrder {
  id: string;
  createdAt: string;
  createdAtIso: string;
  firstName: string;
  lastName: string;
  phone: string;
  region: UzbekRegion;
  address: string;
  payment: PaymentMethod;
  status: OrderStatus;
  items: StoredOrderLine[];
  total: number;
}

interface BotAdminEntry {
  username: string;
  chatId: string;
  role: 'owner' | 'admin';
  active: boolean;
  addedAt: string;
  lastSeenAt?: string;
}

interface SiteSettings {
  brandName: string;
  tagline: string;
  heroKicker: string;
  logoPreset: 'classic' | 'blue' | 'gold' | 'minimal';
  customLogoDataUrl: string;
  primaryRecipientUsername: string;
  primaryRecipientId: string;
  announcement: string;
}

interface ProductOverride {
  price?: number;
  stock?: number;
}

interface PersistentStore {
  orders: StoredOrder[];
  botAdmins: BotAdminEntry[];
  settings: SiteSettings;
  productOverrides: Record<string, ProductOverride>;
  analytics: {
    totalVisits: number;
    uniqueVisitorIds: string[];
    productViews: Record<string, number>;
    productPurchases: Record<string, number>;
    regionCounts: Record<string, number>;
  };
  adminPasscodeHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'binokor-store.json');
const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const WEBHOOK_SECRET = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
const ENV_ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || '').trim();

const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'BINOKOR',
  tagline: 'Zamonaviy qurilish va texnik jihozlar markazi',
  heroKicker: 'RASMIY DO‘KON · TOSHKENT & BARCHA VILOYATLAR',
  logoPreset: 'classic',
  customLogoDataUrl: '',
  primaryRecipientUsername: 'Odilbek_bekmurodov',
  primaryRecipientId: '184068969',
  announcement: 'Barcha viloyatlarga tez yetkazib berish · Har bir xaridga QR chek',
};

const DEFAULT_ADMINS: BotAdminEntry[] = [
  {
    username: 'Odilbek_bekmurodov',
    chatId: '184068969',
    role: 'owner',
    active: true,
    addedAt: new Date().toISOString(),
  },
  {
    username: 'Islomxonow',
    chatId: '',
    role: 'admin',
    active: true,
    addedAt: new Date().toISOString(),
  },
];

function createDefaultStore(): PersistentStore {
  return {
    orders: [],
    botAdmins: DEFAULT_ADMINS.map((a) => ({ ...a })),
    settings: { ...DEFAULT_SETTINGS },
    productOverrides: {},
    analytics: {
      totalVisits: 0,
      uniqueVisitorIds: [],
      productViews: {},
      productPurchases: {},
      regionCounts: {},
    },
    adminPasscodeHash: null,
  };
}

function loadStore(): PersistentStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return createDefaultStore();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistentStore>;
    const base = createDefaultStore();
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : base.orders,
      botAdmins: Array.isArray(parsed.botAdmins) && parsed.botAdmins.length > 0
        ? parsed.botAdmins
        : base.botAdmins,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      productOverrides:
        parsed.productOverrides && typeof parsed.productOverrides === 'object'
          ? parsed.productOverrides
          : {},
      analytics: {
        totalVisits: Number(parsed.analytics?.totalVisits || 0),
        uniqueVisitorIds: Array.isArray(parsed.analytics?.uniqueVisitorIds)
          ? parsed.analytics!.uniqueVisitorIds.slice(-5000)
          : [],
        productViews:
          parsed.analytics?.productViews && typeof parsed.analytics.productViews === 'object'
            ? parsed.analytics.productViews
            : {},
        productPurchases:
          parsed.analytics?.productPurchases && typeof parsed.analytics.productPurchases === 'object'
            ? parsed.analytics.productPurchases
            : {},
        regionCounts:
          parsed.analytics?.regionCounts && typeof parsed.analytics.regionCounts === 'object'
            ? parsed.analytics.regionCounts
            : {},
      },
      adminPasscodeHash:
        typeof parsed.adminPasscodeHash === 'string' && parsed.adminPasscodeHash.includes(':')
          ? parsed.adminPasscodeHash
          : null,
    };
  } catch {
    return createDefaultStore();
  }
}

const store = loadStore();
let writeTimer: NodeJS.Timeout | null = null;

function scheduleSave(): void {
  if (writeTimer) return;
  writeTimer = setTimeout(() => {
    writeTimer = null;
    void (async () => {
      try {
        await fs.promises.mkdir(DATA_DIR, { recursive: true });
        const tmp = `${STORE_PATH}.tmp`;
        await fs.promises.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
        await fs.promises.rename(tmp, STORE_PATH);
      } catch (err) {
        console.error('Store save failed:', err instanceof Error ? err.message : 'unknown');
      }
    })();
  }, 180);
}

// In-memory admin sessions (never exposed in localStorage)
const adminSessions = new Map<string, number>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function hashPasscode(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(secret: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(secret, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function verifyTimingSafeString(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function isAdminSetupRequired(): boolean {
  return !ENV_ADMIN_PASSCODE && !store.adminPasscodeHash;
}

function verifyAdminPasscode(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0) return false;
  if (ENV_ADMIN_PASSCODE) {
    return verifyTimingSafeString(candidate, ENV_ADMIN_PASSCODE);
  }
  if (store.adminPasscodeHash) {
    return verifyScryptHash(candidate, store.adminPasscodeHash);
  }
  return false;
}

function createAdminSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  const match = /^Bearer\s+([a-f0-9]{64})$/i.exec(auth);
  if (!match) {
    res.status(401).json({ ok: false, error: 'Avval admin panelga kiring.' });
    return;
  }
  const token = match[1];
  const exp = adminSessions.get(token);
  if (!exp || exp < Date.now()) {
    adminSessions.delete(token);
    res.status(401).json({ ok: false, error: 'Sessiya tugadi, qayta kiring.' });
    return;
  }
  next();
}

function getEffectiveItem(itemId: number) {
  const base = HARDWARE_ITEMS[itemId];
  if (!base) return null;
  const ov = store.productOverrides[String(itemId)];
  return {
    ...base,
    price: typeof ov?.price === 'number' && ov.price > 0 ? Math.round(ov.price) : base.price,
    stock: typeof ov?.stock === 'number' && ov.stock >= 0 ? Math.round(ov.stock) : base.stock,
  };
}

function generateUniqueOrderId(): string {
  for (let i = 0; i < 20; i++) {
    const id = `BNK-${Math.floor(100000 + Math.random() * 900000)}`;
    if (!store.orders.some((o) => o.id === id)) return id;
  }
  return `BNK-${String(Date.now()).slice(-6)}`;
}

// =====================================================================
// NON-BLOCKING TELEGRAM BOT API HELPER (TIMEOUT + QUEUE — NEVER FREEZES)
// =====================================================================
let botInfoCache: { username?: string; firstName?: string; ok: boolean; checkedAt: number } = {
  ok: false,
  checkedAt: 0,
};

async function telegramRequest(
  method: string,
  body: Record<string, unknown> | FormData,
  timeoutMs = 6500,
): Promise<{ ok: boolean; result?: unknown; description?: string }> {
  if (!BOT_TOKEN) return { ok: false, description: 'TELEGRAM_BOT_TOKEN sozlanmagan' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    const resp = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: isForm ? undefined : { 'Content-Type': 'application/json' },
      body: isForm ? body : JSON.stringify(body),
      signal: ctrl.signal,
    });
    const json = (await resp.json()) as { ok?: boolean; result?: unknown; description?: string };
    return {
      ok: Boolean(json.ok),
      result: json.result,
      description: json.description,
    };
  } catch (err) {
    return {
      ok: false,
      description: err instanceof Error ? err.message : 'Telegram timeout',
    };
  } finally {
    clearTimeout(timer);
  }
}

function formatOrderForTelegram(order: StoredOrder): string {
  const rows = order.items
    .map(
      (l, i) =>
        `${i + 1}. ${l.name} — ${l.qty} ${l.unit} × ${formatSom(l.price)} = ${formatSom(l.price * l.qty)} so‘m`,
    )
    .join('\n');
  return [
    `🏗 ${store.settings.brandName} — BUYURTMA #${order.id}`,
    `Holati: ${order.status}`,
    `Sana: ${order.createdAt}`,
    ``,
    `👤 Xaridor: ${order.firstName} ${order.lastName}`,
    `📞 Telefon: ${order.phone}`,
    `📍 Viloyat: ${order.region}`,
    `🏠 Manzil: ${order.address}`,
    `💳 To‘lov: ${order.payment}`,
    ``,
    `📦 Mahsulotlar:`,
    rows,
    ``,
    `💰 JAMI: ${formatSom(order.total)} so‘m`,
  ].join('\n');
}

function getActiveAdminChatIds(): string[] {
  const ids = new Set<string>();
  for (const a of store.botAdmins) {
    if (a.active && a.chatId && /^-?\d{5,15}$/.test(a.chatId)) {
      ids.add(a.chatId);
    }
  }
  if (store.settings.primaryRecipientId && /^-?\d{5,15}$/.test(store.settings.primaryRecipientId)) {
    ids.add(store.settings.primaryRecipientId);
  }
  return Array.from(ids);
}

function broadcastOrderToAdminsAsync(order: StoredOrder, receiptPngDataUrl?: string): void {
  if (!BOT_TOKEN) return;
  const adminIds = getActiveAdminChatIds();
  if (adminIds.length === 0) return;

  const caption = formatOrderForTelegram(order);

  // Fire-and-forget non-blocking dispatch to each verified admin
  setImmediate(() => {
    void (async () => {
      let photoBuffer: Buffer | null = null;
      if (receiptPngDataUrl && isValidImageDataUrl(receiptPngDataUrl, 2_000_000)) {
        const b64 = receiptPngDataUrl.split(',')[1];
        if (b64) photoBuffer = Buffer.from(b64, 'base64');
      }

      await Promise.allSettled(
        adminIds.map(async (chatId) => {
          if (photoBuffer && caption.length <= 1000) {
            const form = new FormData();
            form.append('chat_id', chatId);
            form.append('caption', caption);
            form.append(
              'photo',
              new Blob([new Uint8Array(photoBuffer)], { type: 'image/png' }),
              `Binokor-${order.id}.png`,
            );
            const sent = await telegramRequest('sendPhoto', form, 9000);
            if (sent.ok) return;
          }
          await telegramRequest('sendMessage', {
            chat_id: chatId,
            text: caption,
            disable_web_page_preview: true,
          });
        }),
      );
    })();
  });
}

function isUsernameAdmin(username: string): BotAdminEntry | undefined {
  const lower = username.trim().replace(/^@+/, '').toLowerCase();
  if (!lower) return undefined;
  return store.botAdmins.find((a) => a.active && a.username.toLowerCase() === lower);
}

function isChatIdAdmin(chatId: string): boolean {
  return store.botAdmins.some((a) => a.active && a.chatId === chatId);
}

async function processTelegramUpdate(update: Record<string, unknown>): Promise<void> {
  const message = (update.message || update.edited_message) as Record<string, unknown> | undefined;
  if (!message) return;

  const chat = message.chat as Record<string, unknown> | undefined;
  const from = message.from as Record<string, unknown> | undefined;
  const chatId = chat?.id !== undefined ? String(chat.id) : '';
  const username = typeof from?.username === 'string' ? from.username : '';
  const text = typeof message.text === 'string' ? message.text.trim() : '';

  if (!chatId || !text) return;

  // Auto-link @Islomxonow, @Odilbek_bekmurodov, or any dashboard-approved admin username on /start
  const matchedAdmin = isUsernameAdmin(username);
  if (matchedAdmin) {
    if (matchedAdmin.chatId !== chatId) {
      matchedAdmin.chatId = chatId;
      matchedAdmin.lastSeenAt = new Date().toISOString();
      scheduleSave();
    } else {
      matchedAdmin.lastSeenAt = new Date().toISOString();
    }
  }

  const lowerText = text.toLowerCase();

  if (lowerText.startsWith('/start')) {
    if (matchedAdmin || isChatIdAdmin(chatId)) {
      await telegramRequest('sendMessage', {
        chat_id: chatId,
        text: [
          `Assalomu alaykum, admin @${username || matchedAdmin?.username || 'Binokor'}!`,
          ``,
          `✅ Siz ${store.settings.brandName} botining tasdiqlangan ADMINIsiz.`,
          `• Har bir yangi buyurtma va QR chek avtomatik shu yerga keladi.`,
          `• Statistika uchun: /stats`,
          `• Oxirgi buyurtmalar uchun: /orders`,
          `• Chekni topish uchun kodni yuboring: BNK-123456`,
        ].join('\n'),
      });
    } else {
      await telegramRequest('sendMessage', {
        chat_id: chatId,
        text: [
          `Assalomu alaykum! ${store.settings.brandName} rasmiy botiga xush kelibsiz.`,
          ``,
          `🔎 Chekingizni tekshirish uchun chek kodini yuboring.`,
          `Masalan: BNK-123456`,
          ``,
          `ℹ️ Yangi buyurtma xabarnomalari faqat tasdiqlangan adminlarga yuboriladi.`,
        ].join('\n'),
      });
    }
    return;
  }

  if (lowerText.startsWith('/stats')) {
    if (!isChatIdAdmin(chatId)) {
      await telegramRequest('sendMessage', {
        chat_id: chatId,
        text: '⛔ Bu buyruq faqat adminlar uchun.',
      });
      return;
    }
    const revenue = store.orders.reduce((s, o) => s + o.total, 0);
    await telegramRequest('sendMessage', {
      chat_id: chatId,
      text: [
        `📊 ${store.settings.brandName} STATISTIKA`,
        `👀 Jami tashriflar: ${store.analytics.totalVisits}`,
        `👤 Noyob foydalanuvchilar: ${store.analytics.uniqueVisitorIds.length}`,
        `📦 Buyurtmalar: ${store.orders.length}`,
        `💰 Jami tushum: ${formatSom(revenue)} so‘m`,
        `🛡 Adminlar: ${store.botAdmins.filter((a) => a.active).length} ta`,
      ].join('\n'),
    });
    return;
  }

  if (lowerText.startsWith('/orders')) {
    if (!isChatIdAdmin(chatId)) {
      await telegramRequest('sendMessage', {
        chat_id: chatId,
        text: '⛔ Bu buyruq faqat adminlar uchun.',
      });
      return;
    }
    const recent = store.orders.slice(0, 5);
    if (recent.length === 0) {
      await telegramRequest('sendMessage', {
        chat_id: chatId,
        text: 'Hozircha buyurtmalar yo‘q.',
      });
      return;
    }
    const summary = recent
      .map(
        (o) =>
          `• #${o.id} — ${o.firstName} ${o.lastName} (${o.region}) · ${formatSom(o.total)} so‘m [${o.status}]`,
      )
      .join('\n');
    await telegramRequest('sendMessage', {
      chat_id: chatId,
      text: `📦 Oxirgi buyurtmalar:\n\n${summary}\n\nTo‘liq chek uchun kodni yuboring (masalan: ${recent[0].id}).`,
    });
    return;
  }

  // Receipt lookup by code (works for ANY user who enters a valid receipt code)
  const codeCheck = validateStrictOrderCode(text);
  if (codeCheck.ok && codeCheck.value) {
    const found = store.orders.find((o) => o.id === codeCheck.value);
    if (!found) {
      await telegramRequest('sendMessage', {
        chat_id: chatId,
        text: `❌ "${codeCheck.value}" kodli chek topilmadi. Kodni tekshirib qayta yuboring.`,
      });
      return;
    }
    await telegramRequest('sendMessage', {
      chat_id: chatId,
      text: formatOrderForTelegram(found),
    });
    return;
  }

  await telegramRequest('sendMessage', {
    chat_id: chatId,
    text: 'Chekni topish uchun kodni yuboring (masalan: BNK-123456).',
  });
}

// Optional non-blocking long polling when token exists and webhook is not explicitly forced
let pollingActive = false;
let pollOffset = 0;

function startSafePollingIfEnabled(): void {
  if (!BOT_TOKEN || pollingActive || process.env.DISABLE_TELEGRAM_POLLING === 'true') return;
  pollingActive = true;
  const loop = async () => {
    while (pollingActive) {
      try {
        const res = await telegramRequest(
          'getUpdates',
          {
            offset: pollOffset,
            timeout: 20,
            allowed_updates: ['message', 'edited_message'],
          },
          26000,
        );
        if (res.ok && Array.isArray(res.result)) {
          for (const rawUpd of res.result as Array<Record<string, unknown>>) {
            const uid = Number(rawUpd.update_id);
            if (!Number.isNaN(uid) && uid >= pollOffset) {
              pollOffset = uid + 1;
            }
            // Non-blocking per-update handler so one slow message never blocks the queue
            void processTelegramUpdate(rawUpd).catch((e) => {
              console.error('Telegram update err:', e instanceof Error ? e.message : 'unknown');
            });
          }
        } else {
          await new Promise((r) => setTimeout(r, 2500));
        }
      } catch {
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  };
  void loop();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '3mb' }));

  // ===================================================================
  // PUBLIC API
  // ===================================================================
  app.get('/api/public-state', (_req, res) => {
    res.json({
      ok: true,
      settings: store.settings,
      productOverrides: store.productOverrides,
      visits: store.analytics.totalVisits,
      uniqueVisitors: store.analytics.uniqueVisitorIds.length,
      ordersCount: store.orders.length,
      adminSetupRequired: isAdminSetupRequired(),
      botConnected: Boolean(BOT_TOKEN),
      webhookPath: '/api/telegram/webhook',
    });
  });

  app.post('/api/analytics/visit', (req, res) => {
    const visitorId = sanitizePlainText(req.body?.visitorId, 64);
    store.analytics.totalVisits += 1;
    if (visitorId && !store.analytics.uniqueVisitorIds.includes(visitorId)) {
      store.analytics.uniqueVisitorIds.push(visitorId);
      if (store.analytics.uniqueVisitorIds.length > 5000) {
        store.analytics.uniqueVisitorIds.shift();
      }
    }
    scheduleSave();
    res.json({
      ok: true,
      totalVisits: store.analytics.totalVisits,
      uniqueVisitors: store.analytics.uniqueVisitorIds.length,
    });
  });

  app.post('/api/analytics/product-view', (req, res) => {
    const id = Number(req.body?.itemId);
    if (Number.isInteger(id) && id >= 0 && id < HARDWARE_ITEMS.length) {
      const k = String(id);
      store.analytics.productViews[k] = (store.analytics.productViews[k] || 0) + 1;
      scheduleSave();
    }
    res.json({ ok: true });
  });

  // Authoritative order creation with strict 'use strict' validation
  app.post('/api/orders', (req, res) => {
    const validated = validateStrictOrderInput(req.body, HARDWARE_ITEMS.length - 1);
    if (!validated.ok || !validated.value) {
      res.status(400).json({ ok: false, error: validated.error, field: validated.field });
      return;
    }

    const v = validated.value;
    const orderLines: StoredOrderLine[] = [];
    let total = 0;

    for (const line of v.items) {
      const item = getEffectiveItem(line.itemId);
      if (!item) {
        res.status(400).json({ ok: false, error: 'Mahsulot topilmadi.' });
        return;
      }
      orderLines.push({
        itemId: item.id,
        name: item.name,
        unit: item.unit,
        price: item.price,
        qty: line.qty,
      });
      total += item.price * line.qty;

      // Update live stock override and purchase leaderboard
      const k = String(item.id);
      const nextStock = Math.max(0, item.stock - line.qty);
      store.productOverrides[k] = {
        ...(store.productOverrides[k] || {}),
        stock: nextStock,
      };
      store.analytics.productPurchases[k] = (store.analytics.productPurchases[k] || 0) + line.qty;
    }

    store.analytics.regionCounts[v.region] = (store.analytics.regionCounts[v.region] || 0) + 1;

    const now = new Date();
    const order: StoredOrder = {
      id: generateUniqueOrderId(),
      createdAt: `${now.toLocaleDateString('uz-UZ')} ${now.toLocaleTimeString('uz-UZ', {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      createdAtIso: now.toISOString(),
      firstName: v.firstName,
      lastName: v.lastName,
      phone: v.phone,
      region: v.region,
      address: v.address,
      payment: v.payment,
      status: 'Yangi',
      items: orderLines,
      total,
    };

    store.orders.unshift(order);
    if (store.orders.length > 500) store.orders.pop();
    scheduleSave();

    // Non-blocking Telegram broadcast ONLY to verified admins
    const receiptPngDataUrl =
      typeof req.body?.receiptPngDataUrl === 'string' ? req.body.receiptPngDataUrl : undefined;
    broadcastOrderToAdminsAsync(order, receiptPngDataUrl);

    res.status(201).json({
      ok: true,
      order,
      botDispatched: Boolean(BOT_TOKEN && getActiveAdminChatIds().length > 0),
    });
  });

  // Public receipt lookup by exact code (BNK-XXXXXX)
  app.get('/api/orders/:code', (req, res) => {
    const check = validateStrictOrderCode(req.params.code);
    if (!check.ok || !check.value) {
      res.status(400).json({ ok: false, error: check.error });
      return;
    }
    const found = store.orders.find((o) => o.id === check.value);
    if (!found) {
      res.status(404).json({ ok: false, error: 'Bunday kodli chek topilmadi.' });
      return;
    }
    res.json({ ok: true, order: found });
  });

  // Fast, non-blocking Telegram Webhook receiver
  app.post('/api/telegram/webhook', (req, res) => {
    if (WEBHOOK_SECRET) {
      const hdr = req.headers['x-telegram-bot-api-secret-token'];
      if (typeof hdr !== 'string' || !verifyTimingSafeString(hdr, WEBHOOK_SECRET)) {
        res.status(401).json({ ok: false });
        return;
      }
    }
    // Respond immediately so Telegram never times out or freezes
    res.status(200).json({ ok: true });
    if (req.body && typeof req.body === 'object') {
      void processTelegramUpdate(req.body as Record<string, unknown>).catch((e) => {
        console.error('Webhook update error:', e instanceof Error ? e.message : 'unknown');
      });
    }
  });

  // ===================================================================
  // ADMIN AUTH & DASHBOARD API
  // ===================================================================
  app.get('/api/admin/status', (_req, res) => {
    res.json({
      ok: true,
      setupRequired: isAdminSetupRequired(),
      envConfigured: Boolean(ENV_ADMIN_PASSCODE),
    });
  });

  // One-time atomic first-run setup when ADMIN_PASSCODE env secret is not set yet
  app.post('/api/admin/setup', (req, res) => {
    if (!isAdminSetupRequired()) {
      res.status(403).json({ ok: false, error: 'Admin paroli allaqachon o‘rnatilgan.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      res.status(400).json({ ok: false, error: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }
    store.adminPasscodeHash = hashPasscode(passcode);
    scheduleSave();
    const token = createAdminSession();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    if (isAdminSetupRequired()) {
      res.status(409).json({ ok: false, setupRequired: true, error: 'Avval admin parolini yarating.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!verifyAdminPasscode(passcode)) {
      res.status(401).json({ ok: false, error: 'Parol noto‘g‘ri.' });
      return;
    }
    const token = createAdminSession();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.replace(/^Bearer\s+/i, '');
    adminSessions.delete(token);
    res.json({ ok: true });
  });

  app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
    if (BOT_TOKEN && Date.now() - botInfoCache.checkedAt > 60_000) {
      const info = await telegramRequest('getMe', {}, 4000);
      if (info.ok && info.result && typeof info.result === 'object') {
        const r = info.result as { username?: string; first_name?: string };
        botInfoCache = {
          ok: true,
          username: r.username,
          firstName: r.first_name,
          checkedAt: Date.now(),
        };
      } else {
        botInfoCache = { ok: false, checkedAt: Date.now() };
      }
    }

    const totalRevenue = store.orders.reduce((s, o) => s + o.total, 0);
    const totalUnitsSold = store.orders.reduce(
      (s, o) => s + o.items.reduce((a, b) => a + b.qty, 0),
      0,
    );

    const productRanking = HARDWARE_ITEMS.map((item) => {
      const eff = getEffectiveItem(item.id)!;
      const views = store.analytics.productViews[String(item.id)] || 0;
      const purchased = store.analytics.productPurchases[String(item.id)] || 0;
      return {
        id: item.id,
        name: item.name,
        categoryLabel: item.categoryLabel,
        price: eff.price,
        stock: eff.stock,
        unit: item.unit,
        views,
        purchased,
        score: purchased * 5 + views,
      };
    }).sort((a, b) => b.score - a.score || b.purchased - a.purchased || b.views - a.views);

    const regionRanking = Object.entries(store.analytics.regionCounts)
      .map(([region, orders]) => ({ region, orders }))
      .sort((a, b) => b.orders - a.orders);

    res.json({
      ok: true,
      metrics: {
        totalVisits: store.analytics.totalVisits,
        uniqueVisitors: store.analytics.uniqueVisitorIds.length,
        totalOrders: store.orders.length,
        totalRevenue,
        totalUnitsSold,
      },
      productRanking,
      regionRanking,
      orders: store.orders.slice(0, 100),
      settings: store.settings,
      botAdmins: store.botAdmins,
      botStatus: {
        tokenConfigured: Boolean(BOT_TOKEN),
        online: botInfoCache.ok,
        username: botInfoCache.username || null,
        webhookPath: '/api/telegram/webhook',
      },
    });
  });

  app.patch('/api/admin/orders/:code', requireAdmin, (req, res) => {
    const codeCheck = validateStrictOrderCode(req.params.code);
    const statusCheck = validateStrictStatus(req.body?.status);
    if (!codeCheck.ok || !codeCheck.value) {
      res.status(400).json({ ok: false, error: codeCheck.error });
      return;
    }
    if (!statusCheck.ok || !statusCheck.value) {
      res.status(400).json({ ok: false, error: statusCheck.error });
      return;
    }
    const found = store.orders.find((o) => o.id === codeCheck.value);
    if (!found) {
      res.status(404).json({ ok: false, error: 'Buyurtma topilmadi.' });
      return;
    }
    found.status = statusCheck.value;
    scheduleSave();
    res.json({ ok: true, order: found });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const b = (req.body || {}) as Record<string, unknown>;
    if (typeof b.brandName === 'string' && sanitizePlainText(b.brandName, 32).length >= 2) {
      store.settings.brandName = sanitizePlainText(b.brandName, 32).toUpperCase();
    }
    if (typeof b.tagline === 'string') {
      store.settings.tagline = sanitizePlainText(b.tagline, 120);
    }
    if (typeof b.heroKicker === 'string') {
      store.settings.heroKicker = sanitizePlainText(b.heroKicker, 90);
    }
    if (typeof b.announcement === 'string') {
      store.settings.announcement = sanitizePlainText(b.announcement, 140);
    }
    if (
      b.logoPreset === 'classic' ||
      b.logoPreset === 'blue' ||
      b.logoPreset === 'gold' ||
      b.logoPreset === 'minimal'
    ) {
      store.settings.logoPreset = b.logoPreset;
    }
    if (b.customLogoDataUrl === '') {
      store.settings.customLogoDataUrl = '';
    } else if (typeof b.customLogoDataUrl === 'string' && isValidImageDataUrl(b.customLogoDataUrl, 900_000)) {
      store.settings.customLogoDataUrl = b.customLogoDataUrl;
    }
    const recUser = isValidTelegramUsername(b.primaryRecipientUsername);
    if (recUser) {
      store.settings.primaryRecipientUsername = recUser;
    }
    const recId = isValidTelegramChatId(b.primaryRecipientId);
    if (recId) {
      store.settings.primaryRecipientId = recId;
    }
    scheduleSave();
    res.json({ ok: true, settings: store.settings });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const id = Number(req.body?.itemId);
    const price = req.body?.price !== undefined ? Number(req.body.price) : undefined;
    const stock = req.body?.stock !== undefined ? Number(req.body.stock) : undefined;
    if (!Number.isInteger(id) || id < 0 || id >= HARDWARE_ITEMS.length) {
      res.status(400).json({ ok: false, error: 'Mahsulot ID noto‘g‘ri.' });
      return;
    }
    const k = String(id);
    const next: ProductOverride = { ...(store.productOverrides[k] || {}) };
    if (price !== undefined && Number.isFinite(price) && price >= 500 && price <= 500_000_000) {
      next.price = Math.round(price);
    }
    if (stock !== undefined && Number.isFinite(stock) && stock >= 0 && stock <= 1_000_000) {
      next.stock = Math.round(stock);
    }
    store.productOverrides[k] = next;
    scheduleSave();
    res.json({ ok: true, productOverrides: store.productOverrides });
  });

  app.post('/api/admin/telegram/admins', requireAdmin, (req, res) => {
    const username = isValidTelegramUsername(req.body?.username);
    const chatId = req.body?.chatId ? isValidTelegramChatId(req.body.chatId) || '' : '';
    if (!username && !chatId) {
      res.status(400).json({ ok: false, error: 'To‘g‘ri Telegram @username yoki ID kiriting.' });
      return;
    }
    const uname = username || `id_${chatId}`;
    const existing = store.botAdmins.find(
      (a) => a.username.toLowerCase() === uname.toLowerCase() || (chatId && a.chatId === chatId),
    );
    if (existing) {
      if (chatId) existing.chatId = chatId;
      existing.active = true;
    } else {
      store.botAdmins.push({
        username: uname,
        chatId,
        role: 'admin',
        active: true,
        addedAt: new Date().toISOString(),
      });
    }
    scheduleSave();
    res.json({ ok: true, botAdmins: store.botAdmins });
  });

  app.delete('/api/admin/telegram/admins/:username', requireAdmin, (req, res) => {
    const target = sanitizePlainText(req.params.username, 40).replace(/^@+/, '').toLowerCase();
    store.botAdmins = store.botAdmins.filter(
      (a) => a.role === 'owner' || a.username.toLowerCase() !== target,
    );
    scheduleSave();
    res.json({ ok: true, botAdmins: store.botAdmins });
  });

  app.post('/api/admin/telegram/webhook', requireAdmin, async (req, res) => {
    if (!BOT_TOKEN) {
      res.status(400).json({ ok: false, error: 'Avval Secrets bo‘limiga TELEGRAM_BOT_TOKEN qo‘shing.' });
      return;
    }
    const appUrl = (process.env.APP_URL || '').trim().replace(/\/$/, '');
    const customUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const candidate = customUrl || (appUrl ? `${appUrl}/api/telegram/webhook` : '');
    if (!candidate) {
      res.status(400).json({ ok: false, error: 'Webhook URL topilmadi.' });
      return;
    }
    let parsed: URL;
    try {
      parsed = new URL(candidate);
    } catch {
      res.status(400).json({ ok: false, error: 'URL noto‘g‘ri.' });
      return;
    }
    if (parsed.protocol !== 'https:') {
      res.status(400).json({ ok: false, error: 'Telegram webhook faqat HTTPS manzilni qabul qiladi.' });
      return;
    }
    const payload: Record<string, unknown> = {
      url: parsed.toString(),
      allowed_updates: ['message', 'edited_message'],
    };
    if (WEBHOOK_SECRET) payload.secret_token = WEBHOOK_SECRET;
    const result = await telegramRequest('setWebhook', payload);
    if (result.ok) pollingActive = false;
    res.json(result);
  });

  // ===================================================================
  // VITE DEV MIDDLEWARE / PRODUCTION STATIC SERVE
  // ===================================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Binokor server running on http://localhost:${PORT}`);
    startSafePollingIfEnabled();
  });
}

void startServer();
