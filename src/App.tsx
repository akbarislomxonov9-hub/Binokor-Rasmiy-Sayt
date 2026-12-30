import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Hammer,
  Layers,
  Lock,
  Mic,
  Pause,
  Play,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  AdminDashboardModal,
  type PublicSiteSettings,
} from './components/AdminDashboardModal';
import { AnimatedToolSvg, WarehouseFloorSvg } from './components/AnimatedToolSvg';
import { BinokorLogoMark } from './components/BinokorLogo';
import { BinokorOpeningHero } from './components/BinokorOpeningHero';
import { BuilderCalculatorSection } from './components/BuilderCalculatorSection';
import { MastersDeliverySection } from './components/MastersDeliverySection';
import {
  type CompletedOrder,
  ReceiptPrinterModal,
} from './components/ReceiptPrinterModal';
import { ShowroomSection } from './components/ShowroomSection';
import {
  formatSom,
  HARDWARE_COUNT,
  HARDWARE_ITEMS,
  INSIDE_STEPS,
  modItem,
  parseUzbekOrder,
  QUICK_VOICE_EXAMPLES,
  type HardwareCategory,
} from './data/hardwareData';
import { getProductStudioPhoto, STUDIO_PHOTOS } from './data/productPhotos';
import { clamp, easeGlide, easeInOutSine, lerp, mulberry32 } from './engine/easing';
import { Hardware3DEngine, type ToolScreenState } from './engine/hardware3d';

type PaymentMethod = 'Naqd' | 'Karta' | 'Nasiya';
type FilterMode = 'all' | HardwareCategory | 'low';
type NavSection =
  | 'vitrin'
  | 'dokon'
  | 'tafsilot'
  | 'showroom'
  | 'kalkulyator'
  | 'toplam'
  | 'ustalar'
  | 'xizmatlar';

const HERO_BG_SLIDES = [
  { src: STUDIO_PHOTOS.showroom, label: 'Showroom' },
  { src: STUDIO_PHOTOS.powerTools, label: 'Asboblar' },
  { src: STUDIO_PHOTOS.electricKit, label: 'Elektr' },
  { src: STUDIO_PHOTOS.plumbingSet, label: 'Santexnika' },
  { src: STUDIO_PHOTOS.materials, label: 'Materiallar' },
];

const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  brandName: 'BINOKOR',
  tagline: 'Qurilish va texnik jihozlar markazi',
  heroKicker: 'BINOKOR · PRO QURILISH VA TEXNIK JIHOZLAR',
  logoPreset: 'classic',
  customLogoDataUrl: '',
  primaryRecipientUsername: 'Odilbek_bekmurodov',
  primaryRecipientId: '184068969',
  announcement: '',
};

interface CartLine {
  itemId: number;
  qty: number;
  note?: string;
}

interface StormSeed {
  angle: number;
  phase: number;
  spin: number;
  sizeFactor: number;
  itemId: number;
}

const ARC_SLOTS = [
  { dx: 0, dy: 0, h: 350, rz: 0, ry: 0 },
  { dx: 270, dy: 28, h: 255, rz: 4, ry: 18 },
  { dx: 500, dy: 56, h: 220, rz: 8, ry: 28 },
  { dx: 710, dy: 96, h: 195, rz: 12, ry: 38 },
  { dx: 900, dy: 140, h: 170, rz: 15, ry: 46 },
];

function sampleArc(k: number) {
  const s = k < 0 ? -1 : 1;
  const ak = Math.min(Math.abs(k), 4);
  const i0 = Math.min(Math.floor(ak), ARC_SLOTS.length - 2);
  const f = ak - i0;
  const a = ARC_SLOTS[i0];
  const b = ARC_SLOTS[i0 + 1];
  const u = Math.min(window.innerWidth / 1440, window.innerHeight / 900);
  const isPhone = window.innerWidth < 820;
  const pu = isPhone ? Math.min(window.innerWidth / 520, window.innerHeight / 900) : u;
  const spread = isPhone ? 0.92 : 1;
  const op = ak <= 2.9 ? 1 : ak >= 3.7 ? 0 : 1 - (ak - 2.9) / 0.8;

  return {
    dx: s * lerp(a.dx, b.dx, f) * pu * spread,
    dy: lerp(a.dy, b.dy, f) * pu,
    h: lerp(a.h, b.h, f) * pu,
    rz: s * lerp(a.rz, b.rz, f),
    ry: s * lerp(a.ry, b.ry, f),
    op,
    z: -ak * 40 * pu,
  };
}

function getHeroState(
  itemIndex: number,
  pos: number,
  nowMs: number,
  reducedMotion: boolean,
  vw: number,
  heroH: number,
): ToolScreenState {
  let k = itemIndex - (((pos % HARDWARE_COUNT) + HARDWARE_COUNT) % HARDWARE_COUNT);
  if (k > HARDWARE_COUNT / 2) k -= HARDWARE_COUNT;
  if (k < -HARDWARE_COUNT / 2) k += HARDWARE_COUNT;

  const isPhone = vw < 820;
  const u = isPhone ? Math.min(vw / 520, heroH / 900) : Math.min(vw / 1440, heroH / 900);
  const cx = vw / 2;
  const cy = isPhone ? heroH * 0.39 : heroH / 2 - 74 * u;
  const slot = sampleArc(k);
  const b = reducedMotion ? 0 : Math.sin((nowMs / 3400) * Math.PI * 2 + itemIndex * 1.15);

  return {
    x: cx + slot.dx,
    y: cy + slot.dy - (0.5 * b + 0.5) * 10 * u,
    h: slot.h,
    rz: slot.rz + b * 2.2,
    ry: slot.ry + (reducedMotion ? 0 : Math.sin(nowMs * 0.001 + itemIndex) * 14),
    rx: reducedMotion ? 0 : Math.cos(nowMs * 0.0008 + itemIndex) * 5,
    z: slot.z,
    op: slot.op,
    sx: 1,
    sy: 1,
    shadow: 0.9,
  };
}

function lerpToolState(a: ToolScreenState, b: ToolScreenState, t: number): ToolScreenState {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    h: lerp(a.h, b.h, t),
    rz: lerp(a.rz, b.rz, t),
    ry: lerp(a.ry, b.ry, t),
    rx: lerp(a.rx, b.rx, t),
    z: lerp(a.z, b.z, t),
    op: lerp(a.op, b.op, t),
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    shadow: lerp(a.shadow, b.shadow, t),
  };
}

export default function App() {
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Core UI state
  const [activeIdx, setActiveIdx] = useState(1); // LED lampa
  const [autoplay, setAutoplay] = useState(!reducedMotion);
  const [insideStep, setInsideStep] = useState(0);
  const [navActive, setNavActive] = useState<NavSection>('vitrin');
  const [navDark, setNavDark] = useState(false);
  const [navHidden, setNavHidden] = useState(true);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stockMap, setStockMap] = useState<Record<number, number>>(() => {
    const m: Record<number, number> = {};
    for (const it of HARDWARE_ITEMS) m[it.id] = it.stock;
    return m;
  });

  // POS / Receipt state (pre-seeded matching user's screenshot: 3x Sement M400 + 1x VVG kabel = 214 500)
  const [activeCustomer, setActiveCustomer] = useState<0 | 1>(0);
  const [customers, setCustomers] = useState<[CartLine[], CartLine[]]>([
    [
      { itemId: 10, qty: 3 },
      { itemId: 3, qty: 1 },
    ],
    [],
  ]);
  const [payment, setPayment] = useState<PaymentMethod>('Naqd');
  const [voiceText, setVoiceText] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('Endi siz ayting: xaridorga nima kerak?');
  const [listening, setListening] = useState(false);
  const [basketBump, setBasketBump] = useState(false);

  // Checkout / Thermal Receipt Printer Modal + Order History + Admin Dashboard
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<CompletedOrder | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [siteSettings, setSiteSettings] = useState<PublicSiteSettings>(DEFAULT_SITE_SETTINGS);
  const [priceOverrides, setPriceOverrides] = useState<
    Record<string, { price?: number; stock?: number }>
  >({});
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPassSeed, setAdminPassSeed] = useState('');
  const [heroBgIdx, setHeroBgIdx] = useState(0);
  const [orderHistory, setOrderHistory] = useState<CompletedOrder[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('binokor_orders');
      return saved ? (JSON.parse(saved) as CompletedOrder[]) : [];
    } catch {
      return [];
    }
  });

  // 3-Pack builder
  const [bundleSlots, setBundleSlots] = useState<(number | null)[]>([1, 16, 13]);
  const [bundleAdded, setBundleAdded] = useState(false);

  const getEffectivePrice = (itemId: number): number => {
    const ov = priceOverrides[String(itemId)]?.price;
    return typeof ov === 'number' && ov > 0 ? ov : HARDWARE_ITEMS[itemId].price;
  };

  const getEffectiveStock = (itemId: number): number => {
    const live = stockMap[itemId];
    if (typeof live === 'number') return live;
    const ov = priceOverrides[String(itemId)]?.stock;
    return typeof ov === 'number' && ov >= 0 ? ov : HARDWARE_ITEMS[itemId].stock;
  };

  // DOM refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const openingRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const arcRef = useRef<HTMLDivElement | null>(null);
  const insideRef = useRef<HTMLElement | null>(null);
  const inFrontRef = useRef<HTMLDivElement | null>(null);
  const inStageBackRef = useRef<HTMLDivElement | null>(null);
  const inDarkRef = useRef<HTMLDivElement | null>(null);
  const inNumRef = useRef<HTMLDivElement | null>(null);
  const inBarRef = useRef<HTMLDivElement | null>(null);
  const inFrontFrameRef = useRef<HTMLDivElement | null>(null);
  const showroomRef = useRef<HTMLDivElement | null>(null);
  const shopRef = useRef<HTMLElement | null>(null);
  const calcRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<HTMLElement | null>(null);
  const mastersRef = useRef<HTMLDivElement | null>(null);
  const servicesRef = useRef<HTMLElement | null>(null);
  const basketRef = useRef<HTMLButtonElement | null>(null);
  const navPillRef = useRef<HTMLDivElement | null>(null);
  const navIndRef = useRef<HTMLDivElement | null>(null);
  const stormPieceRefs = useRef<Array<HTMLDivElement | null>>([]);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // Mutable animation refs
  const engineRef = useRef<Hardware3DEngine | null>(null);
  const posRef = useRef(1);
  const targetRef = useRef(1);
  const activeRef = useRef(1);
  const autoplayRef = useRef(autoplay);
  const lastInteractRef = useRef(performance.now());
  const tweenRef = useRef<{ from: number; to: number; start: number; dur: number } | null>(null);
  const revealAnimRef = useRef<{ color: string; start: number; dur: number } | null>(null);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    pos0: 1,
    lastX: 0,
    lastTime: 0,
    vel: 0,
    moved: false,
  });
  const flipRef = useRef({ from: 0, to: 0, start: 0, dur: 0, current: 0 });
  const lastStepRef = useRef(0);
  const checkoutOpenRef = useRef(checkoutOpen);
  const adminOpenRef = useRef(adminOpen);

  useEffect(() => {
    autoplayRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    checkoutOpenRef.current = checkoutOpen;
  }, [checkoutOpen]);

  useEffect(() => {
    adminOpenRef.current = adminOpen;
  }, [adminOpen]);

  // Cross-fade studio product photos in the flagship Hero backdrop
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setHeroBgIdx((prev) => (prev + 1) % HERO_BG_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  // Hydrate live public site settings, product overrides & register real visitor analytics
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const resp = await fetch('/api/public-state');
        if (resp.ok) {
          const json = (await resp.json()) as {
            ok?: boolean;
            settings?: PublicSiteSettings;
            overrides?: Record<string, { price?: number; stock?: number }>;
          };
          if (!cancelled && json.ok) {
            if (json.settings) setSiteSettings((prev) => ({ ...prev, ...json.settings }));
            if (json.overrides) {
              setPriceOverrides(json.overrides);
              setStockMap((prev) => {
                const next = { ...prev };
                for (const [k, v] of Object.entries(json.overrides ?? {})) {
                  const id = Number(k);
                  if (Number.isInteger(id) && typeof v?.stock === 'number' && v.stock >= 0) {
                    next[id] = v.stock;
                  }
                }
                return next;
              });
            }
          }
        }
      } catch {
        // graceful offline fallback using bundled defaults
      }
    })();

    try {
      const seenKey = 'binokor_visit_logged';
      if (!sessionStorage.getItem(seenKey)) {
        sessionStorage.setItem(seenKey, '1');
        let visitorId = localStorage.getItem('binokor_vid');
        if (!visitorId) {
          visitorId = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
          localStorage.setItem('binokor_vid', visitorId);
        }
        void fetch('/api/analytics/visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId }),
        }).catch(() => undefined);
      }
    } catch {
      // ignore storage restrictions
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const stormSeeds = useMemo<StormSeed[]>(() => {
    const r = mulberry32(20261230);
    return Array.from({ length: 18 }, (_, i) => ({
      angle: (i / 18) * Math.PI * 2 + (r() - 0.5) * 0.3,
      phase: i / 18 + r() * 0.04,
      spin: (r() > 0.5 ? 1 : -1) * (180 + r() * 200),
      sizeFactor: 0.78 + r() * 0.5,
      itemId: i % HARDWARE_COUNT,
    }));
  }, []);

  const startColourReveal = (newIdx: number) => {
    const col = HARDWARE_ITEMS[modItem(newIdx)].color;
    if (reducedMotion || !revealRef.current) {
      document.documentElement.style.setProperty('--flav', col);
      return;
    }
    if (revealAnimRef.current) {
      document.documentElement.style.setProperty('--flav', revealAnimRef.current.color);
    }
    revealAnimRef.current = { color: col, start: performance.now(), dur: 460 };
    revealRef.current.style.setProperty('--rv', col);
  };

  const goTo = (nextTarget: number) => {
    const now = performance.now();
    lastInteractRef.current = now;
    const modIdx = modItem(nextTarget);
    const dist = Math.abs(nextTarget - posRef.current);

    targetRef.current = nextTarget;
    if (modIdx !== activeRef.current) {
      activeRef.current = modIdx;
      setActiveIdx(modIdx);
      startColourReveal(modIdx);
      void fetch('/api/analytics/product-view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: modIdx }),
      }).catch(() => undefined);
    }

    if (reducedMotion) {
      posRef.current = nextTarget;
      tweenRef.current = null;
      return;
    }

    tweenRef.current = {
      from: posRef.current,
      to: nextTarget,
      start: now,
      dur: Math.max(420, 620 + Math.max(0, dist - 1) * 140),
    };
  };

  const bumpBasket = () => {
    setBasketBump(false);
    requestAnimationFrame(() => setBasketBump(true));
  };

  const flyBadgeToBasket = (sourceEl: HTMLElement) => {
    const basket = basketRef.current;
    if (!basket) return;
    const sr = sourceEl.getBoundingClientRect();
    const br = basket.getBoundingClientRect();
    const clone = document.createElement('div');
    clone.className = 'fly-clone';
    clone.style.left = `${sr.left + sr.width / 2 - 14}px`;
    clone.style.top = `${sr.top + sr.height / 2 - 14}px`;
    clone.style.width = '28px';
    clone.style.height = '28px';
    clone.style.borderRadius = '999px';
    clone.style.background = '#d8bc95';
    clone.style.border = '2px solid #122d4c';
    document.body.appendChild(clone);

    const dx = br.left + br.width / 2 - (sr.left + sr.width / 2);
    const dy = br.top + br.height / 2 - (sr.top + sr.height / 2);
    const lift = Math.min(140, 0.35 * Math.abs(dy) + 50);

    const anim = clone.animate(
      [
        { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(0.75)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.2 },
      ],
      { duration: 700, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
    );
    anim.onfinish = () => clone.remove();
  };

  const addToReceipt = (itemId: number, qty = 1, sourceEl?: HTMLElement | null) => {
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      const list = next[activeCustomer];
      const existing = list.find((l) => l.itemId === itemId);
      if (existing) existing.qty += qty;
      else list.push({ itemId, qty });
      return next;
    });
    bumpBasket();
    if (sourceEl && basketRef.current && !reducedMotion) {
      flyBadgeToBasket(sourceEl);
    }
  };

  const addBatchToReceipt = (lines: Array<{ itemId: number; qty: number }>) => {
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      const list = next[activeCustomer];
      for (const line of lines) {
        const existing = list.find((l) => l.itemId === line.itemId);
        if (existing) existing.qty += line.qty;
        else list.push({ itemId: line.itemId, qty: line.qty });
      }
      return next;
    });
    bumpBasket();
  };

  const updateLineQty = (itemId: number, delta: number) => {
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      const list = next[activeCustomer];
      const idx = list.findIndex((l) => l.itemId === itemId);
      if (idx >= 0) {
        const nextQty = list[idx].qty + delta;
        if (nextQty <= 0) list.splice(idx, 1);
        else list[idx].qty = nextQty;
      }
      return next;
    });
  };

  const swapAlternative = (oldItemId: number) => {
    // Swap Sement M400 (10) -> Sement M500 (15)
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      const list = next[activeCustomer];
      const idx = list.findIndex((l) => l.itemId === oldItemId);
      if (idx >= 0) {
        const qty = list[idx].qty;
        list.splice(idx, 1);
        const existingM5 = list.find((l) => l.itemId === 15);
        if (existingM5) existingM5.qty += qty;
        else list.splice(idx, 0, { itemId: 15, qty });
      }
      return next;
    });
  };

  const refundCart = () => {
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      next[activeCustomer] = [];
      return next;
    });
  };

  const openCheckout = () => {
    if (customers[activeCustomer].length === 0) return;
    setViewingOrder(null);
    setCheckoutOpen(true);
  };

  const handleOrderConfirmed = (order: CompletedOrder) => {
    // Deduct stock in real time
    setStockMap((prev) => {
      const next = { ...prev };
      for (const line of order.items) {
        next[line.itemId] = Math.max(0, (next[line.itemId] ?? 0) - line.qty);
      }
      return next;
    });

    // Save to order history (localStorage)
    setOrderHistory((prev) => {
      const next = [order, ...prev].slice(0, 30);
      try {
        localStorage.setItem('binokor_orders', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });

    // Clear active customer cart after order placed
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      next[activeCustomer] = [];
      return next;
    });
  };

  const handleVoiceSubmit = (textOverride?: string) => {
    const raw = (textOverride ?? voiceText).trim();
    if (!raw) {
      setVoiceFeedback('Mahsulot nomi va sonini yozing. Masalan: «ikkita bolg‘a»');
      return;
    }
    const parsed = parseUzbekOrder(raw);
    if (parsed.length === 0) {
      if (/^admin[a-z0-9!@#$%_-]{0,32}$/i.test(raw)) {
        setVoiceText('');
        setAdminPassSeed(raw);
        setAdminOpen(true);
        setVoiceFeedback('Boshqaruv paneli ochilmoqda...');
        return;
      }
      setVoiceFeedback('Topilmadi. Masalan: «o‘nta avtomat» yoki «bitta perforator» deb yozing.');
      return;
    }
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      const list = next[activeCustomer];
      for (const p of parsed) {
        const existing = list.find((l) => l.itemId === p.itemId);
        if (existing) existing.qty += p.qty;
        else list.push({ itemId: p.itemId, qty: p.qty });
      }
      return next;
    });
    const summary = parsed.map((p) => `${p.qty} × ${HARDWARE_ITEMS[p.itemId].name}`).join(', ');
    setVoiceFeedback(`Qo‘shildi: ${summary}`);
    setVoiceText('');
    bumpBasket();
  };

  const toggleMic = () => {
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => unknown;
          webkitSpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceFeedback('Brauzer ovozni qo‘llamaydi — pastdagi namunalardan bosing yoki yozing.');
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      rec.lang = 'uz-UZ';
      rec.interimResults = false;
      setListening(true);
      setVoiceFeedback('Eshityapman... gapiring');
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        setVoiceText(transcript);
        handleVoiceSubmit(transcript);
      };
      rec.onerror = () => {
        setListening(false);
        setVoiceFeedback('Ovoz aniqlanmadi. Matn orqali kiriting.');
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      setVoiceFeedback('Ovoz moduli ishlamadi. Namuna tugmalarini bosing.');
    }
  };

  const addBundleSlot = (itemId: number) => {
    setBundleSlots((prev) => {
      const idx = prev.findIndex((s) => s === null);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = itemId;
      return next;
    });
  };

  const removeBundleSlot = (slotIdx: number) => {
    setBundleSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
  };

  const bundleFilledIds = bundleSlots.filter((x): x is number => x !== null);
  const bundleRawTotal = bundleFilledIds.reduce((s, id) => s + getEffectivePrice(id), 0);
  const bundleDiscounted = Math.round(bundleRawTotal * 0.9);
  const bundleRemaining = 3 - bundleFilledIds.length;

  const addBundleToReceipt = () => {
    if (bundleRemaining > 0) return;
    setCustomers((prev) => {
      const next: [CartLine[], CartLine[]] = [
        prev[0].map((l) => ({ ...l })),
        prev[1].map((l) => ({ ...l })),
      ];
      const list = next[activeCustomer];
      for (const id of bundleFilledIds) {
        const existing = list.find((l) => l.itemId === id);
        if (existing) existing.qty += 1;
        else list.push({ itemId: id, qty: 1, note: 'To‘plam -10%' });
      }
      return next;
    });
    bumpBasket();
    setBundleAdded(true);
    setTimeout(() => setBundleAdded(false), 1700);
  };

  // Sync sliding nav highlight
  useEffect(() => {
    const updateInd = () => {
      const pill = navPillRef.current;
      const ind = navIndRef.current;
      const activeLink = navLinkRefs.current[navActive];
      if (!pill || !ind || !activeLink) return;
      const pr = pill.getBoundingClientRect();
      const lr = activeLink.getBoundingClientRect();
      ind.style.left = `${lr.left - pr.left}px`;
      ind.style.width = `${lr.width}px`;
    };
    updateInd();
    window.addEventListener('resize', updateInd);
    return () => window.removeEventListener('resize', updateInd);
  }, [navActive]);

  // Main Three.js loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let engine: Hardware3DEngine | null = null;
    try {
      engine = new Hardware3DEngine(canvas);
      engineRef.current = engine;
      setWebglReady(true);
    } catch {
      engineRef.current = null;
      setWebglReady(false);
    }
    document.documentElement.style.setProperty('--flav', HARDWARE_ITEMS[activeRef.current].color);

    const onResize = () => {
      engine?.resize(window.innerWidth, window.innerHeight);
      const ik =
        window.innerWidth < 820
          ? Math.min(window.innerWidth / 390, window.innerHeight / 780)
          : Math.min(window.innerWidth / 1440, window.innerHeight / 900);
      document.documentElement.style.setProperty('--ik', String(ik));
    };
    onResize();
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (checkoutOpenRef.current || adminOpenRef.current) return;
      const hero = heroRef.current;
      if (!hero) return;
      const hr = hero.getBoundingClientRect();
      if (hr.bottom < window.innerHeight * 0.45) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goTo(targetRef.current + 1);
      if (e.key === 'ArrowLeft') goTo(targetRef.current - 1);
    };
    window.addEventListener('keydown', onKeyDown);

    let frameId = 0;
    let alive = true;

    const afterDraw = (cb: () => void) => {
      if (!engine) {
        frameId = window.requestAnimationFrame(cb);
        return;
      }
      const gl = engine.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 40);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!alive) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 32);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (!alive) return;
      const now = performance.now();
      const timeSec = now * 0.001;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const openingRect = openingRef.current?.getBoundingClientRect();
      const heroRect = heroRef.current?.getBoundingClientRect();
      const heroVisible =
        !!heroRect && heroRect.top < vh * 0.6 && heroRect.bottom > vh * 0.35;
      const shouldHideNav = Boolean(openingRect && openingRect.bottom > vh * 0.42);
      setNavHidden((prev) => (prev === shouldHideNav ? prev : shouldHideNav));

      if (
        autoplayRef.current &&
        !reducedMotion &&
        !dragRef.current.active &&
        !document.hidden &&
        heroVisible &&
        now - lastInteractRef.current > 3400
      ) {
        goTo(targetRef.current + 1);
      }

      if (tweenRef.current) {
        const tw = tweenRef.current;
        const t = clamp((now - tw.start) / tw.dur);
        posRef.current = lerp(tw.from, tw.to, easeGlide(t));
        if (t >= 1) tweenRef.current = null;
      }

      if (revealAnimRef.current && revealRef.current && heroRect) {
        const rv = revealAnimRef.current;
        const t = clamp((now - rv.start) / rv.dur);
        const cx = vw / 2;
        const cy = vw < 820 ? heroRect.height * 0.39 : heroRect.height / 2 - 74 * Math.min(vw / 1440, vh / 900);
        const maxR =
          1.45 *
          Math.max(
            Math.hypot(cx, cy),
            Math.hypot(vw - cx, cy),
            Math.hypot(cx, heroRect.height - cy),
            Math.hypot(vw - cx, heroRect.height - cy),
          );
        const r = maxR * easeGlide(t);
        const f = Math.max(60, 0.35 * r);
        const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        revealRef.current.style.maskImage = mask;
        revealRef.current.style.webkitMaskImage = mask;
        if (t >= 1) {
          document.documentElement.style.setProperty('--flav', rv.color);
          revealRef.current.style.setProperty('--rv', 'transparent');
          revealRef.current.style.maskImage = 'none';
          revealRef.current.style.webkitMaskImage = 'none';
          revealAnimRef.current = null;
        }
      }

      const inRect = insideRef.current?.getBoundingClientRect();
      const showroomRect = showroomRef.current?.getBoundingClientRect();
      const shopRect = shopRef.current?.getBoundingClientRect();
      const calcRect = calcRef.current?.getBoundingClientRect();
      const rangeRect = rangeRef.current?.getBoundingClientRect();
      const mastersRect = mastersRef.current?.getBoundingClientRect();
      const srvRect = servicesRef.current?.getBoundingClientRect();

      const cut = vh * 0.35;
      let nextNav: NavSection = 'vitrin';
      if (shopRect && shopRect.top < cut) nextNav = 'dokon';
      if (inRect && inRect.top < cut) nextNav = 'tafsilot';
      if (showroomRect && showroomRect.top < cut) nextNav = 'showroom';
      if (calcRect && calcRect.top < cut) nextNav = 'kalkulyator';
      if (rangeRect && rangeRect.top < cut) nextNav = 'toplam';
      if (mastersRect && mastersRect.top < cut) nextNav = 'ustalar';
      if (srvRect && srvRect.top < cut) nextNav = 'xizmatlar';
      setNavActive((prev) => (prev === nextNav ? prev : nextNav));

      // Dark nav only when over the deep navy 3-pack section
      const shouldBeDark = Boolean(
        rangeRect && rangeRect.top < 70 && (!mastersRect || mastersRect.top >= 70),
      );
      setNavDark((prev) => (prev === shouldBeDark ? prev : shouldBeDark));

      let p1 = 0;
      let p = 0;
      let q = 0;
      let p3 = 0;
      let pinY = 0;

      if (inRect) {
        p1 = clamp(1 - inRect.top / vh);
        const maxScroll = Math.max(1, inRect.height - vh);
        p = clamp(-inRect.top / maxScroll);
        q = clamp((p - 0.74) / 0.26);

        const step = Math.floor(Math.min(p, 0.739) / 0.185);
        if (step !== lastStepRef.current) {
          lastStepRef.current = step;
          setInsideStep(step);
          const toAngle = INSIDE_STEPS[step].ry;
          const halfTurns = clamp(Math.abs(toAngle - flipRef.current.current) / 180, 0.5, 2);
          flipRef.current = {
            from: flipRef.current.current,
            to: toAngle,
            start: now,
            dur: reducedMotion ? 1 : 680 * halfTurns,
            current: flipRef.current.current,
          };
        }

        if (flipRef.current.dur > 0) {
          const ft = clamp((now - flipRef.current.start) / flipRef.current.dur);
          flipRef.current.current = lerp(flipRef.current.from, flipRef.current.to, easeInOutSine(ft));
        }

        const intersects = inRect.bottom > 0 && inRect.top < vh;
        if (intersects) {
          if (inRect.top > 0) pinY = inRect.top;
          else if (inRect.bottom < vh) pinY = inRect.bottom - vh;
        }

        // Sync BOTH the behind-canvas pedestal stage (#inStageBack) AND front UI (#inFront) to exact same pinY
        if (inStageBackRef.current) {
          inStageBackRef.current.style.visibility = intersects ? 'visible' : 'hidden';
          if (intersects) {
            inStageBackRef.current.style.transform = `translate3d(0, ${pinY}px, 0)`;
          }
        }
        if (inFrontRef.current) {
          inFrontRef.current.style.visibility = intersects ? 'visible' : 'hidden';
          if (intersects) {
            inFrontRef.current.style.transform = `translate3d(0, ${pinY}px, 0)`;
          }
        }

        const frontOp = 1 - clamp(q * 3.6);
        if (inFrontFrameRef.current) inFrontFrameRef.current.style.opacity = String(frontOp);
        if (inNumRef.current) inNumRef.current.style.opacity = String(frontOp);
        if (inDarkRef.current) inDarkRef.current.style.opacity = String(clamp(q * 2.2) * 0.85);

        const R = 0.55 * Math.hypot(vw, vh);
        const baseSize = 0.095 * Math.min(vw, vh);
        for (let i = 0; i < stormSeeds.length; i++) {
          const el = stormPieceRefs.current[i];
          if (!el) continue;
          if (q <= 0 || q >= 1 || reducedMotion) {
            el.style.opacity = '0';
            continue;
          }
          const sd = stormSeeds[i];
          const s = clamp((q - 0.42 * sd.phase) / 0.58);
          if (s <= 0 || s >= 1) {
            el.style.opacity = '0';
            continue;
          }
          const rad = (0.06 + Math.pow(s, 1.45) * 0.95) * R;
          const px = vw / 2 + Math.cos(sd.angle) * rad - baseSize / 2;
          const py = vh / 2 + Math.sin(sd.angle) * rad * 0.82 - baseSize / 2;
          const sc = (0.28 + 1.45 * s) * sd.sizeFactor;
          const op = Math.sin(Math.PI * s) * clamp(q * 5) * clamp((1 - q) * 6);
          el.style.width = `${baseSize}px`;
          el.style.height = `${baseSize}px`;
          el.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${sc}) rotate(${sd.spin * s}deg)`;
          el.style.opacity = String(op);
        }
      }

      if (showroomRect) {
        p3 = clamp((vh - showroomRect.top) / (0.48 * vh));
      }

      if (engine) {
        const activeMod = activeRef.current;
        // Fade Hero 3D arc cleanly both while on #ochilish (above) AND once scrolling past #vitrin (below)
        const heroTop = heroRect ? heroRect.top : vh;
        const heroBottom = heroRect ? heroRect.bottom : 0;
        const heroEnterFade = clamp((vh * 0.85 - heroTop) / (vh * 0.48));
        const heroExitFade = clamp((heroBottom - vh * 0.32) / (vh * 0.42));
        const heroFade = heroEnterFade * heroExitFade;
        const inIntersects = Boolean(inRect && inRect.bottom > 0 && inRect.top < vh);
        const inEnterFade = inRect ? clamp((vh - inRect.top) / (vh * 0.45)) : 0;
        if (canvasRef.current) {
          const canvasVis = heroFade > 0.01 || inIntersects;
          canvasRef.current.style.opacity = canvasVis ? '1' : '0';
        }
        const isPhone = vw < 820;
        const inSize = isPhone
          ? Math.min(vw * 0.56, vh * 0.30)
          : Math.min(vw * 0.32, vh * 0.46, 420);
        // Offset 3D tool inside right-center pedestal on desktop so it never overlaps .in-left-col
        const inTargetX = isPhone ? vw / 2 : vw * 0.56;
        const inTargetY = (isPhone ? vh * 0.36 : vh * 0.5) + pinY;

        for (let i = 0; i < HARDWARE_COUNT; i++) {
          const heroSt = getHeroState(i, posRef.current, now, reducedMotion, vw, heroRect?.height || vh);
          if (i !== activeMod) {
            heroSt.op *= heroFade;
            engine.setToolState(i, heroSt, timeSec, heroSt.op > 0.01);
          } else if (inIntersects) {
            const bob = reducedMotion ? 0 : Math.sin((now / 2500) * Math.PI * 2) * 9;
            let op = inEnterFade;
            if (p3 > 0) op *= 1 - clamp(p3 * 1.65);
            const inSt: ToolScreenState = {
              x: inTargetX,
              y: inTargetY + bob,
              h: inSize * (p3 > 0 ? 1 - 0.28 * p3 : 1),
              rz: Math.sin(timeSec * 0.9) * 5,
              ry: flipRef.current.current + q * 540 + (reducedMotion ? 0 : Math.sin(timeSec * 1.1) * 16),
              rx: reducedMotion ? 0 : Math.cos(timeSec * 0.85) * 6,
              z: 40,
              op,
              sx: 1,
              sy: 1,
              shadow: 1,
            };
            engine.setToolState(i, inSt, timeSec, inSt.op > 0.01);
          } else {
            heroSt.op *= heroFade;
            engine.setToolState(i, heroSt, timeSec, heroSt.op > 0.01);
          }
        }

        engine.render();
        if (engine.isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (engine?.isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      engine?.dispose();
    };
  }, [reducedMotion, stormSeeds]);

  const onArcPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    lastInteractRef.current = performance.now();
    dragRef.current = {
      active: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      pos0: posRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      vel: 0,
      moved: false,
    };
  };

  const onArcPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d.pointerId === e.pointerId) {
      const dx = e.clientX - d.startX;
      if (!d.moved && Math.abs(dx) > 6) {
        d.moved = true;
        d.active = true;
        tweenRef.current = null;
        document.body.classList.add('dragging');
        arcRef.current?.setPointerCapture(e.pointerId);
      }
      if (d.active) {
        const now = performance.now();
        const slotPx = Math.max(180, 260 * Math.min(window.innerWidth / 1440, window.innerHeight / 900));
        posRef.current = d.pos0 - dx / slotPx;
        const dt = Math.max(8, now - d.lastTime);
        const sampleVel = (-(e.clientX - d.lastX) / slotPx) / dt;
        d.vel = lerp(d.vel, sampleVel, 0.4);
        d.lastX = e.clientX;
        d.lastTime = now;
        lastInteractRef.current = now;
        return;
      }
    }
    if (e.pointerType === 'mouse' && engineRef.current && arcRef.current) {
      const hit = engineRef.current.hitTest(e.clientX, e.clientY);
      arcRef.current.classList.toggle('pointer', hit !== null);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) return;
    d.pointerId = -1;
    document.body.classList.remove('dragging');
    if (d.active) {
      d.active = false;
      const carry = clamp(d.vel * 220, -2, 2);
      goTo(Math.round(posRef.current + carry));
    } else if (!cancelled && engineRef.current) {
      const hit = engineRef.current.hitTest(e.clientX, e.clientY);
      if (hit !== null) {
        let diff = hit - activeRef.current;
        if (diff > HARDWARE_COUNT / 2) diff -= HARDWARE_COUNT;
        if (diff < -HARDWARE_COUNT / 2) diff += HARDWARE_COUNT;
        if (diff !== 0) goTo(targetRef.current + diff);
      }
    }
  };

  const activeItem = HARDWARE_ITEMS[activeIdx];
  const activePrice = getEffectivePrice(activeItem.id);
  const activeStock = getEffectiveStock(activeItem.id);
  const currentStep = INSIDE_STEPS[insideStep];
  const currentStepHead =
    insideStep === 3 ? activeItem.name.toUpperCase().split(/\s+/) : currentStep.titleLines;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HARDWARE_ITEMS.filter((it) => {
      if (filter === 'low') {
        if (!((stockMap[it.id] ?? it.stock) <= 7 || it.lowStock)) return false;
      } else if (filter !== 'all' && it.category !== filter) {
        return false;
      }
      if (q) {
        return (
          it.name.toLowerCase().includes(q) ||
          it.categoryLabel.toLowerCase().includes(q) ||
          it.description.toLowerCase().includes(q) ||
          it.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filter, searchQuery, stockMap]);

  const activeCart = customers[activeCustomer];
  const totalSom = activeCart.reduce((s, l) => s + getEffectivePrice(l.itemId) * l.qty, 0);
  const cust0Count = customers[0].reduce((s, l) => s + l.qty, 0);
  const cust1Count = customers[1].reduce((s, l) => s + l.qty, 0);

  const scrollToInsideStep = (stepIdx: number) => {
    const el = insideRef.current;
    if (!el) return;
    const top = el.offsetTop;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + range * ((stepIdx + 0.5) * 0.185), behavior: 'smooth' });
  };

  return (
    <>
      <canvas id="gl" ref={canvasRef} />

      {/* Top Navigation with dynamic BINOKOR logo (slides in cleanly past opening hero) */}
      <header className={`nav ${navDark ? 'dark' : ''} ${navHidden ? 'nav-hidden' : ''}`}>
        <a href="#ochilish" className="nav-brand">
          <BinokorLogoMark
            size={36}
            dark={navDark}
            preset={siteSettings.logoPreset}
            customLogoUrl={siteSettings.customLogoDataUrl}
          />
          <span className="nav-word">{siteSettings.brandName}</span>
        </a>

        <nav className="nav-pill" ref={navPillRef} aria-label="Asosiy sahifalar">
          <div className="nav-ind" ref={navIndRef} />
          {[
            { id: 'vitrin', label: 'Asosiy' },
            { id: 'dokon', label: 'Mahsulotlar' },
            { id: 'tafsilot', label: 'Tafsilot' },
            { id: 'showroom', label: 'Showroom' },
            { id: 'kalkulyator', label: 'Kalkulyator' },
          ].map((lnk) => (
            <a
              key={lnk.id}
              href={`#${lnk.id}`}
              ref={(el) => {
                navLinkRefs.current[lnk.id] = el;
              }}
              className={`nav-link ${navActive === lnk.id ? 'active' : ''}`}
            >
              {lnk.label}
            </a>
          ))}
        </nav>

        <div className="nav-right">
          <button
            ref={basketRef}
            className={`nav-basket ${basketBump ? 'bump' : ''}`}
            onClick={() => {
              if (activeCart.length > 0) openCheckout();
              else shopRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            aria-label="Kassa va rasmiylashtirish"
          >
            <ShoppingBag size={16} />
            <span>Kassa</span>
            <span className="cart-badge">{cust0Count + cust1Count}</span>
          </button>
        </div>
      </header>

      <main>
        {/* OPENING HERO — SPLIT-WORD "BINO [pill] KOR" EXPANDING REVEAL */}
        <div ref={openingRef}>
          <BinokorOpeningHero
            siteSettings={siteSettings}
            onExploreProducts={() => shopRef.current?.scrollIntoView({ behavior: 'smooth' })}
            onExplore3D={() => heroRef.current?.scrollIntoView({ behavior: 'smooth' })}
            onOpenAdmin={() => {
              setAdminPassSeed('');
              setAdminOpen(true);
            }}
          />
        </div>

        {/* SECTION 1 — FULL-BLEED PRODUCT-PHOTO 3D VITRIN HERO */}
        <section id="vitrin" className="hero" ref={heroRef}>
          <div className="hero-photo-backdrop" aria-hidden="true">
            {HERO_BG_SLIDES.map((sl, idx) => (
              <img
                key={sl.label}
                src={sl.src}
                alt=""
                className={`hero-bg-slide ${heroBgIdx === idx ? 'active' : ''}`}
                referrerPolicy="no-referrer"
              />
            ))}
            <div className="hero-photo-scrim" />
          </div>
          <div className="reveal" ref={revealRef} />
          <div className="hero-aurora" aria-hidden="true" />
          <div className="hero-grid-lines" aria-hidden="true" />
          <div className="rings" />

          {/* Clean editorial brand kicker */}
          <div className="hero-kicker" aria-hidden="true">
            <Sparkles size={13} />
            <span>{siteSettings.heroKicker}</span>
          </div>

          <div
            className="arc"
            ref={arcRef}
            onPointerDown={onArcPointerDown}
            onPointerMove={onArcPointerMove}
            onPointerUp={(e) => finishDrag(e, false)}
            onPointerCancel={(e) => finishDrag(e, true)}
          />

          <div className="hero-count" aria-hidden="true">
            {String(activeIdx + 1).padStart(2, '0')}
          </div>

          <div className="hero-nav-controls">
            <button
              className="hero-play"
              onClick={() => goTo(targetRef.current - 1)}
              aria-label="Oldingi jihoz"
            >
              <ArrowLeft size={19} strokeWidth={2.4} />
            </button>
            <button
              className="hero-play primary"
              onClick={() => goTo(targetRef.current + 1)}
              aria-label="Keyingi jihoz"
            >
              <ArrowRight size={20} strokeWidth={2.4} />
            </button>
          </div>

          <button
            className="hero-auto"
            aria-pressed={autoplay}
            onClick={() => {
              lastInteractRef.current = performance.now();
              setAutoplay((a) => !a);
            }}
          >
            <span className="hero-auto-ring">
              {autoplay ? <Pause size={11} strokeWidth={2.6} /> : <Play size={11} strokeWidth={2.6} />}
            </span>
            <span className="hero-auto-lbl">AVTO</span>
          </button>

          <div className="hero-bg-dots" role="tablist" aria-label="Fon rasmlari">
            {HERO_BG_SLIDES.map((sl, idx) => (
              <button
                key={sl.label}
                type="button"
                className={`hero-bg-dot ${heroBgIdx === idx ? 'active' : ''}`}
                onClick={() => setHeroBgIdx(idx)}
                aria-label={`${sl.label} foni`}
              />
            ))}
          </div>

          <div className="hero-meta-bar">
            {siteSettings.announcement && (
              <div className="mono text-[11px] font-medium px-3 py-1 rounded-full bg-[#122d4c] text-[#f3dfc2]">
                {siteSettings.announcement}
              </div>
            )}
            <div className="hero-cat-badge mono">
              {activeItem.categoryLabel} · {activeItem.sku}
            </div>
            <h1 className="hero-title disp" aria-live="polite">
              {activeItem.shortName}
            </h1>
            <div className="hero-price-row">
              <span className="hero-price-tag">{formatSom(activePrice)} so‘m</span>
              <span className={`hero-stock-tag ${activeStock <= 7 || activeItem.lowStock ? 'low' : ''}`}>
                {activeStock} {activeItem.unit}
              </span>
              <button
                className="hero-add-btn"
                onClick={(e) => addToReceipt(activeItem.id, 1, e.currentTarget)}
              >
                <Plus size={14} strokeWidth={2.8} />
                <span>Qo‘shish</span>
              </button>
              <button
                className="hero-ghost-btn"
                onClick={() => shopRef.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                <span>Mahsulotlarni ko‘rish</span>
                <ArrowRight size={14} />
              </button>
              <button
                className="hero-ghost-btn"
                onClick={() => {
                  if (activeCart.length > 0) openCheckout();
                  else shopRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <QrCode size={14} />
                <span>QR Chek & Kassa</span>
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 2 — SPACIOUS MAIN PRODUCTS CATALOG (ALL 25 ITEMS) + VOICE/POS RECEIPT */}
        <section id="dokon" className="shop" ref={shopRef}>
          <div className="shop-layout">
            <div>
              <div className="shelf-header">
                <div>
                  <h2 className="shelf-title disp">{siteSettings.brandName} Mahsulotlari</h2>
                  <p className="text-sm text-[#6d6051] mt-1">
                    {HARDWARE_COUNT} ta real mahsulot · keng va qulay ko‘rinishda · bosib savatga qo‘shing
                  </p>
                </div>
              </div>

              <div className="shelf-search-row">
                <div className="relative flex-1 min-w-[210px] max-w-[360px]">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#806e5b] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Jihoz qidirish (masalan: perforator)..."
                    className="shelf-search w-full"
                  />
                </div>

                <div className="filter-tabs" role="tablist">
                  {[
                    { id: 'all' as FilterMode, label: `Barchasi (${HARDWARE_COUNT})` },
                    { id: 'elektr' as FilterMode, label: 'Elektr' },
                    { id: 'santexnika' as FilterMode, label: 'Santexnika' },
                    { id: 'qurilish' as FilterMode, label: 'Qurilish' },
                    { id: 'asbob' as FilterMode, label: 'Asboblar' },
                    { id: 'low' as FilterMode, label: 'Kam qolgan' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      className={`filter-tab ${tab.id === 'low' ? 'low-tab' : ''} ${
                        filter === tab.id ? 'active' : ''
                      }`}
                      onClick={() => setFilter(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="shelf-grid">
                {filteredItems.map((item) => {
                  const liveStock = getEffectiveStock(item.id);
                  const livePrice = getEffectivePrice(item.id);
                  const isLow = item.lowStock || liveStock <= 7;
                  const photoSrc = getProductStudioPhoto(item.id);
                  return (
                    <article
                      key={item.id}
                      className={`shelf-card ${isLow ? 'low' : ''} ${
                        activeIdx === item.id ? 'selected' : ''
                      }`}
                    >
                      <div
                        className="shelf-stage"
                        onClick={(e) => {
                          goTo(item.id);
                          addToReceipt(item.id, 1, e.currentTarget);
                        }}
                        title={`${item.name} — ${formatSom(livePrice)} so‘m`}
                      >
                        <img
                          src={photoSrc}
                          alt=""
                          className="shelf-photo-bg"
                          referrerPolicy="no-referrer"
                        />
                        <div className="shelf-photo-scrim" />
                        <div className="shelf-icon-wrap">
                          <AnimatedToolSvg id={item.id} />
                        </div>
                        <button
                          className="shelf-quick-add"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToReceipt(item.id, 1, e.currentTarget);
                          }}
                          aria-label={`${item.name} qo‘shish`}
                        >
                          <Plus size={14} strokeWidth={2.8} />
                        </button>
                      </div>
                      <div
                        className="shelf-tag"
                        onClick={(e) => {
                          goTo(item.id);
                          addToReceipt(item.id, 1, e.currentTarget);
                        }}
                      >
                        <span className="shelf-name">{item.name}</span>
                        <span className="shelf-price">{formatSom(livePrice)}</span>
                        <span className="shelf-stock">
                          {liveStock} {item.unit}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="warehouse-wrap">
                <WarehouseFloorSvg />
              </div>
            </div>

            {/* RIGHT: Uzbek Voice/Text Quick Order + Interactive Receipt */}
            <aside className="pos-column" aria-label="Tez buyurtma va kassa">
              <div className="voice-box">
                <div className="voice-row">
                  <button
                    className={`voice-mic ${listening ? 'listening' : ''}`}
                    onClick={toggleMic}
                    aria-label="Ovozli buyurtma"
                  >
                    <Mic size={20} strokeWidth={2.3} />
                  </button>
                  <input
                    type="text"
                    className="voice-input"
                    value={voiceText}
                    onChange={(e) => setVoiceText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleVoiceSubmit();
                    }}
                    placeholder="Xaridor nima dedi?"
                    aria-label="Xaridor buyurtmasi"
                  />
                  <button className="voice-add-btn" onClick={() => handleVoiceSubmit()}>
                    Qo‘shish
                  </button>
                </div>
                <p className="voice-hint">{voiceFeedback}</p>
              </div>

              <div className="voice-chips">
                {QUICK_VOICE_EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    className="voice-chip"
                    onClick={() => handleVoiceSubmit(ex)}
                  >
                    {ex}
                  </button>
                ))}
              </div>

              <div>
                <div className="receipt-slot" />
                <div className="receipt-paper">
                  <div className="cust-tabs">
                    <button
                      className={`cust-tab ${activeCustomer === 0 ? 'active' : ''}`}
                      onClick={() => setActiveCustomer(0)}
                    >
                      1-xaridor{cust0Count > 0 ? ` · ${cust0Count}` : ''}
                    </button>
                    <button
                      className={`cust-tab ${activeCustomer === 1 ? 'active' : ''}`}
                      onClick={() => setActiveCustomer(1)}
                    >
                      2-xaridor{cust1Count > 0 ? ` · ${cust1Count}` : ''}
                    </button>
                  </div>

                  <div className="receipt-lines">
                    {activeCart.length === 0 ? (
                      <div className="py-6 text-center text-sm text-[#6b7a85]">
                        Chek bo‘sh — chapdagi jihozlarni bosing yoki yuqorida yozing.
                      </div>
                    ) : (
                      activeCart.map((line) => {
                        const item = HARDWARE_ITEMS[line.itemId];
                        const livePrice = getEffectivePrice(line.itemId);
                        return (
                          <div key={line.itemId} className="receipt-line">
                            <div className="receipt-line-top">
                              <span>
                                {item.name}
                                {item.id === 10 || item.id === 15 ? ', 50 kg' : ''}
                              </span>
                              <span className="receipt-line-price">
                                {formatSom(livePrice * line.qty)}
                              </span>
                            </div>
                            <div className="receipt-line-ctrl">
                              <button
                                className="qty-btn"
                                onClick={() => updateLineQty(line.itemId, -1)}
                                aria-label="Kamaytirish"
                              >
                                −
                              </button>
                              <span className="font-bold text-[#12171c] tabular-nums">{line.qty}</span>
                              <button
                                className="qty-btn"
                                onClick={() => updateLineQty(line.itemId, 1)}
                                aria-label="Ko‘paytirish"
                              >
                                +
                              </button>
                              <span>
                                {item.unit} × {formatSom(livePrice)}
                              </span>
                            </div>
                            {item.id === 10 && (
                              <div className="alt-row">
                                <span>Boshqasi kerakmidi?</span>
                                <button
                                  className="alt-chip"
                                  onClick={() => swapAlternative(item.id)}
                                >
                                  Sement M500, 50 kg
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="receipt-total">
                    <span className="text-sm font-semibold text-[#3c4a54]">Jami, so‘m</span>
                    <span className="receipt-total-val">{formatSom(totalSom)}</span>
                  </div>

                  <div className="pay-tabs" role="radiogroup" aria-label="To‘lov turi">
                    {(['Naqd', 'Karta', 'Nasiya'] as PaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        className={`pay-tab ${payment === m ? 'active' : ''}`}
                        onClick={() => setPayment(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <div className="receipt-actions">
                    <button className="btn-refund" onClick={refundCart}>
                      Qaytar
                    </button>
                    <button
                      className="btn-sell flex items-center justify-center gap-2"
                      disabled={activeCart.length === 0}
                      onClick={openCheckout}
                    >
                      <QrCode size={16} />
                      <span>Rasmiylashtirish</span>
                    </button>
                  </div>
                </div>
                <div className="receipt-zig" />
              </div>
            </aside>
          </div>
        </section>

        {/* SECTION 3 — PINNED 3D INSPECTION WITH SKEUOMORPHIC TURNTABLE PEDESTAL */}
        <section id="tafsilot" className="inside" ref={insideRef}>
          <div className="pin">
            <div className="in-dark" ref={inDarkRef} />
          </div>
        </section>

      {/* BEHIND-CANVAS PINNED PEDESTAL STAGE (z-index 1 — mathematically synced via pinY, NEVER empty!) */}
      <div id="inStageBack" ref={inStageBackRef} aria-hidden="true">
        <div className="in-frame">
          <div className="in-num" ref={inNumRef}>
            {currentStep.num}
          </div>

          <div className="in-pedestal-wrap">
            <div className="in-orbit-outer" />
            <div className="in-orbit-ticks" />
            <div className="in-pedestal-disc" />
            <div className="in-pedestal-shadow" />
            {!webglReady && (
              <div className="in-fallback-svg">
                <AnimatedToolSvg id={activeItem.id} />
              </div>
            )}
          </div>

          {/* Floating quick switcher badges directly around the stage */}
          <div className="in-stage-tag tag-top mono">
            {activeItem.categoryLabel} · {activeItem.sku}
          </div>
          <div className="in-stage-tag tag-bot mono">
            360° jonli ko‘rish · {currentStep.num} / 04
          </div>

          <div id="inBar" ref={inBarRef} />
        </div>
      </div>

      <div id="inFront" ref={inFrontRef}>
        <div className="in-frame" ref={inFrontFrameRef}>
          {/* Single flex column prevents heading & spec card from EVER colliding or overlapping */}
          <div className="in-left-col">
            <h2 className="in-head disp">
              {currentStepHead.map((ln, idx) => (
                <span key={idx} className="block">
                  {ln}
                </span>
              ))}
            </h2>

            <div className="in-spec-card">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-lg text-[#122d4c]">{activeItem.name}</span>
                <span
                  className={`mono text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${
                    activeStock <= 7 || activeItem.lowStock
                      ? 'bg-[#e86a4f] text-[#fffdf8]'
                      : 'bg-[#e7d4b6] text-[#122d4c]'
                  }`}
                >
                  {activeStock} {activeItem.unit}
                </span>
              </div>
              <div className="mt-1.5 font-black text-2xl text-[#122d4c] tabular-nums">
                {formatSom(activePrice)} so‘m
                <span className="text-sm font-medium text-[#6f6152] ml-1">/ {activeItem.unit}</span>
              </div>
              <p className="mt-1.5 text-sm text-[#3f464e] leading-snug">{activeItem.description}</p>

              {/* Animated technical durability / demand bars */}
              <div className="spec-meter">
                <div className="spec-meter-row">
                  <span>Chidamlilik</span>
                  <div className="spec-bar-track">
                    <div className="spec-bar-fill" style={{ width: `${activeItem.durability}%` }} />
                  </div>
                  <span className="text-right font-bold">{activeItem.durability}%</span>
                </div>
                <div className="spec-meter-row">
                  <span>Usta talabi</span>
                  <div className="spec-bar-track">
                    <div className="spec-bar-fill" style={{ width: `${activeItem.popularity}%` }} />
                  </div>
                  <span className="text-right font-bold">{activeItem.popularity}%</span>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-[#e4d9c9] flex flex-wrap items-center justify-between gap-2 text-[11px] mono text-[#6d6051]">
                <span>{activeItem.warranty}</span>
                <span>{activeItem.origin}</span>
                <span>{activeItem.sku}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  className="h-10 rounded-xl bg-[#122d4c] text-[#fffdf8] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#1c4674] transition-colors shadow-sm"
                  onClick={(e) => addToReceipt(activeItem.id, 1, e.currentTarget)}
                >
                  <Plus size={15} />
                  <span>Savatga qo‘shish</span>
                </button>
                <button
                  className="h-10 rounded-xl bg-[#d8bc95] text-[#122d4c] font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-[#e2c9a6] transition-colors shadow-sm"
                  onClick={() => {
                    if (!customers[activeCustomer].some((l) => l.itemId === activeItem.id)) {
                      addToReceipt(activeItem.id, 1);
                    }
                    setViewingOrder(null);
                    setCheckoutOpen(true);
                  }}
                >
                  <QrCode size={15} />
                  <span>Rasmiylashtirish</span>
                </button>
              </div>
            </div>
          </div>

          <div className="in-icons" role="tablist" aria-label="Bosqichlar">
            {[
              { icon: Zap, label: 'Narxi' },
              { icon: Layers, label: 'Kafolat' },
              { icon: ShieldCheck, label: 'QR Chek' },
              { icon: Hammer, label: 'Jihoz' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  className={`in-ico ${insideStep === idx ? 'active' : ''}`}
                  onClick={() => scrollToInsideStep(idx)}
                  aria-label={item.label}
                >
                  <Icon size={24} />
                </button>
              );
            })}
          </div>

          <p className="in-cap">
            {currentStep.captionLines.map((ln, idx) => (
              <span key={idx} className="block">
                {ln}
              </span>
            ))}
          </p>
        </div>

        <div className="storm" aria-hidden="true">
          {stormSeeds.map((sd, i) => (
            <div
              key={i}
              className="storm-piece"
              ref={(el) => {
                stormPieceRefs.current[i] = el;
              }}
            >
              <AnimatedToolSvg id={sd.itemId} />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4 — SHOWROOM & STUDIO PHOTOGRAPHY CATEGORIES */}
      <div ref={showroomRef}>
        <ShowroomSection
          onSelectCategory={(cat) => setFilter(cat)}
          onJumpToShop={() => shopRef.current?.scrollIntoView({ behavior: 'smooth' })}
        />
      </div>

      {/* SECTION 5 — INTERACTIVE CONSTRUCTION CALCULATOR */}
      <div ref={calcRef}>
        <BuilderCalculatorSection onAddBatch={addBatchToReceipt} />
      </div>

      {/* SECTION 6 — BUILD YOUR 3-TOOL KIT */}
      <section id="toplam" className="range" ref={rangeRef}>
        <div className="range-grid">
          <div>
            <h2 className="range-head disp">
              <span className="block">O‘ZINGIZNING</span>
              <span className="block">
                <span className="three-box">3</span> TALIK
              </span>
              <span className="block">TO‘PLAM (-10%)</span>
            </h2>
            <p className="mt-4 text-sm text-[#e7dccb] max-w-md">
              Istalgan 3 ta jihozni tanlang — 10% chegirma avtomatik hisoblanadi va kassaga qo‘shiladi.
            </p>

            <div className="bundle-thumbs">
              {HARDWARE_ITEMS.slice(0, 15).map((item) => {
                const count = bundleSlots.filter((s) => s === item.id).length;
                return (
                  <button
                    key={item.id}
                    className={`bundle-thumb ${count > 0 ? 'has' : ''}`}
                    onClick={() => addBundleSlot(item.id)}
                  >
                    <div className="bundle-thumb-ico">
                      <AnimatedToolSvg id={item.id} />
                    </div>
                    <span className="bundle-thumb-name">{item.name}</span>
                    <span className="mono text-[10px] text-[#e5c99f]">
                      {count > 0 ? `×${count} ` : ''}
                      {formatSom(getEffectivePrice(item.id))}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              className={`buy-btn ${bundleAdded ? 'added' : ''}`}
              disabled={bundleRemaining > 0 && !bundleAdded}
              onClick={addBundleToReceipt}
            >
              {bundleAdded ? (
                <>
                  <Check size={18} strokeWidth={2.8} />
                  <span>Kassaga qo‘shildi!</span>
                </>
              ) : bundleRemaining > 0 ? (
                <span>Yana {bundleRemaining} ta tanlang</span>
              ) : (
                <>
                  <Sparkles size={17} />
                  <span>To‘plamni qo‘shish</span>
                  <span className="mono opacity-75">· {formatSom(bundleDiscounted)} so‘m</span>
                </>
              )}
            </button>
          </div>

          <div
            className="glow-stage"
            style={
              {
                '--g': `${HARDWARE_ITEMS[bundleFilledIds[bundleFilledIds.length - 1] ?? 1].color}88`,
              } as React.CSSProperties
            }
          >
            {bundleSlots.map((itemId, sIdx) => {
              const item = itemId !== null ? HARDWARE_ITEMS[itemId] : null;
              return (
                <div key={sIdx} className={`bundle-slot slot-${sIdx}`}>
                  {item ? (
                    <>
                      <button
                        className="slot-x mini"
                        onClick={() => removeBundleSlot(sIdx)}
                        aria-label={`${item.name} olib tashlash`}
                      >
                        <X size={14} />
                      </button>
                      <div className="slot-icon">
                        <AnimatedToolSvg id={item.id} />
                      </div>
                      <span className="slot-label">
                        {item.name} · {formatSom(getEffectivePrice(item.id))}
                      </span>
                    </>
                  ) : (
                    <button
                      className="slot-x"
                      onClick={() => addBundleSlot(activeIdx)}
                      aria-label="Jihoz qo‘shish"
                    >
                      <Plus size={18} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7 — MASTERS & DELIVERY ESTIMATOR WITH STUDIO PHOTOS */}
      <div ref={mastersRef}>
        <MastersDeliverySection />
      </div>

      {/* SECTION 8 — XIZMATLAR VA BUYURTMALAR TARIXI */}
      <section id="xizmatlar" className="services" ref={servicesRef}>
        <div className="services-inner">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="disp text-4xl sm:text-5xl text-[#122d4c]">Xizmatlar & Buyurtmalar</h2>
              <p className="text-sm text-[#6d6051] mt-2">
                Binokor bilan qurilish tez, shaffof va QR chekli kafolat ostida.
              </p>
            </div>
            <button
              className="sk-btn-primary"
              onClick={() => {
                if (activeCart.length > 0) openCheckout();
                else shopRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <QrCode size={17} />
              <span>Yangi chek rasmiylashtirish</span>
            </button>
          </div>

          <div className="srv-grid">
            <div className="srv-card sk-card-cream">
              <div className="srv-icon"><Truck size={22} /></div>
              <h3 className="font-bold text-[#122d4c] text-base">Tez yetkazib berish</h3>
              <p className="text-sm text-[#655a4e] mt-1">
                Shahar ichida 2 soatda obyektgacha yetkazamiz.
              </p>
            </div>
            <div className="srv-card sk-card-cream">
              <div className="srv-icon"><QrCode size={22} /></div>
              <h3 className="font-bold text-[#122d4c] text-base">Haqiqiy QR chek</h3>
              <p className="text-sm text-[#655a4e] mt-1">
                Har bir xarid skanerlanadigan QR kod bilan chek mashinada chiqadi.
              </p>
            </div>
            <div className="srv-card sk-card-cream">
              <div className="srv-icon"><Wrench size={22} /></div>
              <h3 className="font-bold text-[#122d4c] text-base">Ustalarga chegirma</h3>
              <p className="text-sm text-[#655a4e] mt-1">
                3 talik to‘plamga 10% va ulgurji buyurtmalarga maxsus narxlar.
              </p>
            </div>
            <div className="srv-card sk-card-cream">
              <div className="srv-icon"><Clock size={22} /></div>
              <h3 className="font-bold text-[#122d4c] text-base">Har kuni ochiq</h3>
              <p className="text-sm text-[#655a4e] mt-1">
                08:00 dan 21:00 gacha dam olish kunlarisiz ishlaymiz.
              </p>
            </div>
          </div>

          {/* Saved Order History */}
          <div className="orders-box sk-card-cream">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-black text-lg text-[#122d4c]">
                Rasmiylashtirilgan buyurtmalar ({orderHistory.length})
              </h3>
              {orderHistory.length > 0 && (
                <button
                  className="text-xs font-semibold text-[#d25a41] hover:underline"
                  onClick={() => {
                    setOrderHistory([]);
                    localStorage.removeItem('binokor_orders');
                  }}
                >
                  Tarixni tozalash
                </button>
              )}
            </div>

            {orderHistory.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#766859]">
                Hozircha buyurtma rasmiylashtirilmagan. Savatdan «Rasmiylashtirish» tugmasini bosing — QR chek shu yerda saqlanadi.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {orderHistory.map((ord) => (
                  <div key={ord.id} className="order-row sk-recess-cream">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="mono text-xs font-bold text-[#a17445]">#{ord.id}</span>
                        <span className="font-bold text-[#122d4c] text-sm">
                          {ord.firstName} {ord.lastName}
                        </span>
                      </div>
                      <div className="text-xs text-[#6d6051] mt-0.5 mono">
                        {ord.region ? `${ord.region} · ` : ''}
                        {ord.phone} · {ord.payment} · {ord.createdAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-[#122d4c] tabular-nums">
                        {formatSom(ord.total)} so‘m
                      </span>
                      <button
                        className="px-3 py-1.5 rounded-lg bg-[#122d4c] text-[#fffdf8] text-xs font-extrabold flex items-center gap-1.5 hover:bg-[#1d4c80]"
                        onClick={() => {
                          setViewingOrder(ord);
                          setCheckoutOpen(true);
                        }}
                      >
                        <QrCode size={14} />
                        <span>QR Chek</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
      </main>

      <footer className="binokor-footer">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BinokorLogoMark
              size={30}
              dark
              preset={siteSettings.logoPreset}
              customLogoUrl={siteSettings.customLogoDataUrl}
            />
            <div>
              <div className="font-black text-[#fffdf8] text-sm tracking-wide">
                {siteSettings.brandName}
              </div>
              <div className="text-xs text-[#d6cab7]">{siteSettings.tagline}</div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#d6cab7]">
            <span>
              © 2026 {siteSettings.brandName} · @{siteSettings.primaryRecipientUsername} · @Islomxonow
            </span>
            <button
              type="button"
              onClick={() => {
                setAdminPassSeed('');
                setAdminOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[rgba(216,188,149,0.28)] text-[#e5c99f] hover:bg-[rgba(216,188,149,0.12)] transition-colors"
              aria-label="Admin panel"
            >
              <Lock size={12} />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Checkout & Real-Time Thermal Receipt Printer Modal */}
      <ReceiptPrinterModal
        open={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false);
          setViewingOrder(null);
        }}
        cartLines={activeCart}
        defaultPayment={payment}
        initialOrder={viewingOrder}
        siteSettings={siteSettings}
        priceOverrides={priceOverrides}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {/* Secret / Authenticated Admin Dashboard Modal */}
      <AdminDashboardModal
        open={adminOpen}
        initialPasscode={adminPassSeed}
        onClose={() => {
          setAdminOpen(false);
          setAdminPassSeed('');
        }}
        onSettingsUpdated={(next) => setSiteSettings(next)}
        onOverridesUpdated={(overrides) => {
          setPriceOverrides(overrides);
          setStockMap((prev) => {
            const next = { ...prev };
            for (const [k, v] of Object.entries(overrides)) {
              const id = Number(k);
              if (Number.isInteger(id) && typeof v?.stock === 'number' && v.stock >= 0) {
                next[id] = v.stock;
              }
            }
            return next;
          });
        }}
      />
    </>
  );
}
