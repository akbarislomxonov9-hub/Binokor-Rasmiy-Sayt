'use strict';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDown,
  Check,
  Copy,
  Download,
  QrCode,
  Scissors,
  Send,
  Settings2,
  X,
} from 'lucide-react';
import { formatSom, HARDWARE_ITEMS } from '../data/hardwareData';
import {
  normalizeUzPhone,
  UZBEK_REGIONS,
  validateStrictOrderInput,
} from '../utils/strictValidation';
import type { PublicSiteSettings } from './AdminDashboardModal';
import { AnimatedToolSvg } from './AnimatedToolSvg';
import { BinokorLogoMark } from './BinokorLogo';

export interface OrderLine {
  itemId: number;
  qty: number;
  note?: string;
}

export interface CompletedOrder {
  id: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  phone: string;
  region: string;
  address: string;
  payment: 'Naqd' | 'Karta' | 'Nasiya';
  items: OrderLine[];
  total: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  cartLines: OrderLine[];
  defaultPayment: 'Naqd' | 'Karta' | 'Nasiya';
  initialOrder?: CompletedOrder | null;
  siteSettings: PublicSiteSettings;
  priceOverrides?: Record<string, { price?: number; stock?: number }>;
  onOrderConfirmed: (order: CompletedOrder) => void;
}

function generateFallbackOrderId(): string {
  return `BNK-${Math.floor(100000 + Math.random() * 900000)}`;
}

function playTearSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.22;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(4200, ctx.currentTime + 0.22);
    filter.Q.value = 1.4;
    src.connect(filter);
    filter.connect(ctx.destination);
    src.start();
    window.setTimeout(() => {
      void ctx.close();
    }, 320);
  } catch {
    // Audio optional
  }
}

export const ReceiptPrinterModal: React.FC<Props> = ({
  open,
  onClose,
  cartLines,
  defaultPayment,
  initialOrder,
  siteSettings,
  priceOverrides = {},
  onOrderConfirmed,
}) => {
  const [step, setStep] = useState<'form' | 'print'>('form');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [region, setRegion] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<'Naqd' | 'Karta' | 'Nasiya'>(defaultPayment);
  const [formErr, setFormErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showDispatchCfg, setShowDispatchCfg] = useState(false);
  const [targetUser, setTargetUser] = useState(siteSettings.primaryRecipientUsername || 'Odilbek_bekmurodov');
  const [targetChatId, setTargetChatId] = useState(siteSettings.primaryRecipientId || '184068969');

  const [order, setOrder] = useState<CompletedOrder | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [printedCount, setPrintedCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState('');
  const [botDispatchedNote, setBotDispatchedNote] = useState('');

  const [pullY, setPullY] = useState(0);
  const [pulling, setPulling] = useState(false);
  const [torn, setTorn] = useState(false);
  const dragStartRef = useRef<{ y: number; active: boolean; id: number }>({
    y: 0,
    active: false,
    id: -1,
  });
  const collageRef = useRef<HTMLDivElement | null>(null);

  const getItemPrice = (id: number) => {
    const ov = priceOverrides[String(id)];
    return typeof ov?.price === 'number' && ov.price > 0 ? ov.price : HARDWARE_ITEMS[id].price;
  };

  useEffect(() => {
    if (!open) return;
    setTargetUser(siteSettings.primaryRecipientUsername || 'Odilbek_bekmurodov');
    setTargetChatId(siteSettings.primaryRecipientId || '184068969');
    setPayment(defaultPayment);
    setFormErr('');
    setDownloadedNotice('');
    setBotDispatchedNote('');
    setTorn(false);
    setPullY(0);
    if (initialOrder) {
      setOrder(initialOrder);
      setStep('print');
      setPrintedCount(initialOrder.items.length);
    } else {
      setOrder(null);
      setStep('form');
      setPrintedCount(0);
    }
  }, [open, defaultPayment, initialOrder, siteSettings]);

  const total = useMemo(
    () => cartLines.reduce((s, l) => s + getItemPrice(l.itemId) * l.qty, 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartLines, priceOverrides],
  );

  useEffect(() => {
    if (!order) return;
    const itemSummary = order.items
      .map((l) => `${HARDWARE_ITEMS[l.itemId].name} x${l.qty}`)
      .join(', ');
    const payload = [
      `${siteSettings.brandName} CHEK #${order.id}`,
      `Sana: ${order.createdAt}`,
      `Xaridor: ${order.firstName} ${order.lastName}`,
      `Tel: ${order.phone}`,
      `Viloyat: ${order.region || 'Ko‘rsatilmagan'}`,
      order.address ? `Manzil: ${order.address}` : '',
      `To'lov: ${order.payment}`,
      `Tovarlar: ${itemSummary}`,
      `Jami: ${formatSom(order.total)} so'm`,
    ]
      .filter(Boolean)
      .join('\n');

    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#122d4c', light: '#ffffff' },
    })
      .then((url) => setQrUrl(url))
      .catch(() => setQrUrl(''));
  }, [order, siteSettings.brandName]);

  useEffect(() => {
    if (step !== 'print' || !order || initialOrder) return;
    setPrintedCount(0);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setPrintedCount(idx);
      if (idx >= order.items.length) {
        window.clearInterval(timer);
      }
    }, 220);
    return () => window.clearInterval(timer);
  }, [step, order, initialOrder]);

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr('');

    // Strict client-side validation ('use strict') matching server rules
    const check = validateStrictOrderInput(
      {
        firstName,
        lastName,
        phone,
        region,
        address,
        payment,
        items: cartLines.map((l) => ({ itemId: l.itemId, qty: l.qty })),
      },
      HARDWARE_ITEMS.length - 1,
    );

    if (!check.ok || !check.value) {
      setFormErr(check.error || 'Ma‘lumotlarni to‘liq va aniq kiriting.');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(check.value),
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        botDispatched?: boolean;
        order?: CompletedOrder;
      };

      if (!resp.ok || !json.ok || !json.order) {
        setFormErr(json.error || 'Buyurtmani saqlashda xatolik yuz berdi.');
        return;
      }

      setOrder(json.order);
      setBotDispatchedNote(
        json.botDispatched
          ? 'Buyurtma admin Telegram botiga yuborildi!'
          : 'Buyurtma saqlandi (chek kodi orqali botdan ham topiladi).',
      );
      setStep('print');
      setTorn(false);
      setPullY(0);
      onOrderConfirmed(json.order);
    } catch {
      // Offline graceful fallback still keeps strict validated order
      const now = new Date();
      const created: CompletedOrder = {
        id: generateFallbackOrderId(),
        createdAt: `${now.toLocaleDateString('uz-UZ')} ${now.toLocaleTimeString('uz-UZ', {
          hour: '2-digit',
          minute: '2-digit',
        })}`,
        firstName: check.value.firstName,
        lastName: check.value.lastName,
        phone: check.value.phone,
        region: check.value.region,
        address: check.value.address,
        payment: check.value.payment,
        items: check.value.items.map((l) => ({ ...l })),
        total,
      };
      setOrder(created);
      setStep('print');
      setTorn(false);
      setPullY(0);
      onOrderConfirmed(created);
    } finally {
      setSubmitting(false);
    }
  };

  const downloadQrOnly = () => {
    if (!qrUrl || !order) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `Binokor-QR-${order.id}.png`;
    a.click();
    setDownloadedNotice('QR kod PNG formatida yuklab olindi!');
    setTimeout(() => setDownloadedNotice(''), 2600);
  };

  const serializeSvgToImage = async (svgEl: SVGSVGElement | null): Promise<HTMLImageElement | null> => {
    if (!svgEl) return null;
    try {
      const cloned = svgEl.cloneNode(true) as SVGSVGElement;
      if (!cloned.getAttribute('xmlns')) cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      cloned.setAttribute('width', '160');
      cloned.setAttribute('height', '160');
      const xml = new XMLSerializer().serializeToString(cloned);
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
      return await new Promise<HTMLImageElement>((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = dataUrl;
      });
    } catch {
      return null;
    }
  };

  const downloadFullReceiptPng = async (fromTear = false) => {
    if (!order || !qrUrl) return;

    const itemImages = new Map<number, HTMLImageElement>();
    if (collageRef.current) {
      const nodes = Array.from(collageRef.current.querySelectorAll<HTMLDivElement>('[data-item-id]'));
      await Promise.all(
        nodes.map(async (node) => {
          const id = Number(node.dataset.itemId);
          const svg = node.querySelector('svg');
          const img = await serializeSvgToImage(svg);
          if (img && !Number.isNaN(id)) itemImages.set(id, img);
        }),
      );
    }

    const showcaseIds = order.items.slice(0, 6);
    const cols = Math.min(3, Math.max(1, showcaseIds.length));
    const rows = Math.ceil(showcaseIds.length / cols);
    const cellSize = 112;
    const gridGap = 12;
    const gridH = showcaseIds.length > 0 ? rows * cellSize + (rows - 1) * gridGap + 24 : 0;

    const W = 580;
    const lineH = 48;
    const H = 400 + gridH + order.items.length * lineH + 340;

    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#122d4c';
    ctx.fillRect(0, 0, W, 14);

    // Logo
    ctx.save();
    ctx.translate(W / 2 - 22, 32);
    ctx.fillStyle = '#122d4c';
    ctx.beginPath();
    ctx.roundRect(0, 0, 44, 44, 11);
    ctx.fill();
    ctx.fillStyle = '#d8bc95';
    ctx.fillRect(10, 9, 8, 26);
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(21, 9, 13, 11);
    ctx.fillStyle = '#d8bc95';
    ctx.fillRect(21, 23, 14, 12);
    ctx.restore();

    ctx.fillStyle = '#122d4c';
    ctx.font = '900 34px "Archivo Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(siteSettings.brandName, W / 2, 114);

    ctx.fillStyle = '#6c5d4d';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('RASMIY SAVDO CHEKI · BARCHA VILOYATLAR', W / 2, 138);

    ctx.strokeStyle = '#d4c3aa';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 158);
    ctx.lineTo(W - 36, 158);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#122d4c';
    ctx.font = '700 17px "Inter", sans-serif';
    ctx.fillText(`Chek: #${order.id}`, 36, 190);
    ctx.textAlign = 'right';
    ctx.font = '400 15px "DM Mono", monospace';
    ctx.fillStyle = '#6c5d4d';
    ctx.fillText(order.createdAt, W - 36, 190);

    const custH = 144;
    ctx.fillStyle = '#f3eadc';
    ctx.beginPath();
    ctx.roundRect(36, 210, W - 72, custH, 12);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#122d4c';
    ctx.font = '800 17px "Inter", sans-serif';
    ctx.fillText(`Xaridor: ${order.firstName} ${order.lastName}`, 54, 240);
    ctx.font = '500 15px "DM Mono", monospace';
    ctx.fillStyle = '#2f3d4b';
    ctx.fillText(`Telefon: ${order.phone}`, 54, 266);
    ctx.fillText(`Viloyat: ${order.region}`, 54, 290);
    ctx.fillText(`To'lov: ${order.payment}`, 54, 314);
    if (order.address) {
      ctx.font = '400 14px "Inter", sans-serif';
      ctx.fillText(`Manzil: ${order.address}`, 54, 338);
    }

    let y = 210 + custH + 22;
    if (showcaseIds.length > 0) {
      const totalGridW = cols * cellSize + (cols - 1) * gridGap;
      const startX = (W - totalGridW) / 2;
      showcaseIds.forEach((line, idx) => {
        const it = HARDWARE_ITEMS[line.itemId];
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const bx = startX + col * (cellSize + gridGap);
        const by = y + row * (cellSize + gridGap);

        ctx.fillStyle = '#f7f0e5';
        ctx.strokeStyle = '#dfd0ba';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, cellSize, cellSize, 14);
        ctx.fill();
        ctx.stroke();

        const img = itemImages.get(it.id);
        if (img) ctx.drawImage(img, bx + 14, by + 10, cellSize - 28, cellSize - 32);

        ctx.fillStyle = '#122d4c';
        ctx.font = '700 11px "Inter", sans-serif';
        ctx.textAlign = 'center';
        const shortLbl = it.name.length > 13 ? `${it.name.slice(0, 12)}…` : it.name;
        ctx.fillText(shortLbl, bx + cellSize / 2, by + cellSize - 10);

        ctx.fillStyle = '#122d4c';
        ctx.beginPath();
        ctx.roundRect(bx + cellSize - 36, by + 7, 29, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#f3e1c3';
        ctx.font = '700 11px "DM Mono", monospace';
        ctx.fillText(`×${line.qty}`, bx + cellSize - 21.5, by + 21);
      });
      y += gridH;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#122d4c';
    ctx.font = '700 14px "DM Mono", monospace';
    ctx.fillText('MAHSULOT', 36, y);
    ctx.textAlign = 'right';
    ctx.fillText('SUMMA (SO‘M)', W - 36, y);
    y += 12;
    ctx.strokeStyle = '#122d4c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, y);
    ctx.lineTo(W - 36, y);
    ctx.stroke();

    y += 12;
    order.items.forEach((line) => {
      const it = HARDWARE_ITEMS[line.itemId];
      const unitPrice = getItemPrice(it.id);
      const img = itemImages.get(it.id);
      if (img) {
        ctx.fillStyle = '#f4ecdf';
        ctx.beginPath();
        ctx.roundRect(36, y, 36, 36, 8);
        ctx.fill();
        ctx.drawImage(img, 39, y + 3, 30, 30);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#122d4c';
      ctx.font = '700 16px "Inter", sans-serif';
      ctx.fillText(`${it.name} (${line.qty} ${it.unit})`, img ? 82 : 36, y + 23);
      ctx.textAlign = 'right';
      ctx.font = '500 16px "DM Mono", monospace';
      ctx.fillText(formatSom(unitPrice * line.qty), W - 36, y + 23);
      y += lineH;
    });

    ctx.strokeStyle = '#d4c3aa';
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(36, y + 4);
    ctx.lineTo(W - 36, y + 4);
    ctx.stroke();
    ctx.setLineDash([]);

    y += 42;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#122d4c';
    ctx.font = '800 22px "Inter", sans-serif';
    ctx.fillText('JAMI, SO‘M:', 36, y);
    ctx.textAlign = 'right';
    ctx.font = '900 28px "Archivo Black", sans-serif';
    ctx.fillText(formatSom(order.total), W - 36, y);

    const qrImg = await new Promise<HTMLImageElement>((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = qrUrl;
    });
    const qrSize = 210;
    ctx.drawImage(qrImg, (W - qrSize) / 2, y + 28, qrSize, qrSize);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5f5244';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText(`BOTDA TEKSHIRISH: ${order.id}`, W / 2, y + qrSize + 56);
    ctx.fillStyle = '#122d4c';
    ctx.font = '800 19px "Archivo Black", sans-serif';
    ctx.fillText('XARIDINGIZ UCHUN RAHMAT!', W / 2, y + qrSize + 88);

    ctx.fillStyle = '#122d4c';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      ctx.lineTo(x + 10, H - 14);
      ctx.lineTo(x + 20, H);
    }
    ctx.closePath();
    ctx.fill();

    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `Binokor-Chek-${order.id}.png`;
    a.click();

    setDownloadedNotice(
      fromTear
        ? 'Chek yirtib olindi va mahsulot rasmlari bilan yuklab olindi!'
        : 'To‘liq chek mahsulot rasmlari bilan PNG formatida yuklab olindi!',
    );
    setTimeout(() => setDownloadedNotice(''), 3400);
  };

  const buildOrderMessage = () => {
    if (!order) return '';
    const lines = order.items
      .map(
        (l, idx) =>
          `${idx + 1}. ${HARDWARE_ITEMS[l.itemId].name} — ${l.qty} ${HARDWARE_ITEMS[l.itemId].unit} × ${formatSom(
            getItemPrice(l.itemId),
          )} = ${formatSom(getItemPrice(l.itemId) * l.qty)} so'm`,
      )
      .join('\n');
    return [
      `${siteSettings.brandName} — Yangi buyurtma #${order.id}`,
      `Sana: ${order.createdAt}`,
      `Xaridor: ${order.firstName} ${order.lastName}`,
      `Telefon: ${order.phone}`,
      `Viloyat: ${order.region}`,
      order.address ? `Manzil: ${order.address}` : '',
      `To'lov turi: ${order.payment}`,
      `Qabul qiluvchi: @${targetUser} (ID: ${targetChatId}), @Islomxonow`,
      '',
      `Mahsulotlar:`,
      lines,
      '',
      `JAMI: ${formatSom(order.total)} so'm`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const copyOrderText = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setDownloadedNotice('Nusxa olib bo‘lmadi.');
    }
  };

  const tgPrimaryUrl = useMemo(() => {
    if (!order) return '#';
    const user = targetUser.replace(/^@+/, '') || 'Odilbek_bekmurodov';
    return `https://t.me/${encodeURIComponent(user)}?text=${encodeURIComponent(buildOrderMessage())}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, targetUser, targetChatId, priceOverrides]);

  const tgIslomUrl = useMemo(() => {
    if (!order) return '#';
    return `https://t.me/Islomxonow?text=${encodeURIComponent(buildOrderMessage())}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, targetUser, targetChatId, priceOverrides]);

  const triggerTearOff = () => {
    if (torn) return;
    playTearSound();
    setPullY(0);
    setPulling(false);
    setTorn(true);
    window.setTimeout(() => {
      void downloadFullReceiptPng(true);
    }, 520);
  };

  const onTearPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (torn || e.button !== 0) return;
    dragStartRef.current = { y: e.clientY, active: true, id: e.pointerId };
    setPulling(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onTearPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active || dragStartRef.current.id !== e.pointerId) return;
    setPullY(Math.max(0, Math.min(180, e.clientY - dragStartRef.current.y)));
  };

  const onTearPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active || dragStartRef.current.id !== e.pointerId) return;
    dragStartRef.current.active = false;
    setPulling(false);
    if (pullY >= 80) triggerTearOff();
    else setPullY(0);
  };

  if (!open) return null;

  return (
    <div
      className="checkout-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Buyurtmani rasmiylashtirish"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="checkout-shell">
        <div className="checkout-top">
          <div className="flex items-center gap-2.5">
            <BinokorLogoMark
              size={32}
              dark
              preset={siteSettings.logoPreset}
              customLogoUrl={siteSettings.customLogoDataUrl}
            />
            <div>
              <div className="font-black text-white tracking-wide text-sm leading-none">
                {siteSettings.brandName} · RASMIYLASHTIRISH
              </div>
              <div className="text-[11px] text-[#d5cbbd] mt-0.5">
                {step === 'form'
                  ? '1-qadam: Qat‘iy tekshirilgan xaridor ma‘lumotlari'
                  : '2-qadam: Real vaqtda QR chek mashinasi'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="cfg-btn"
              onClick={() => setShowDispatchCfg((s) => !s)}
              title="Qabul qiluvchi Telegram manzili"
              aria-label="Yuborish sozlamalari"
            >
              <Settings2 size={16} />
            </button>
            <button className="cfg-btn" onClick={onClose} aria-label="Yopish">
              <X size={18} />
            </button>
          </div>
        </div>

        {showDispatchCfg && (
          <div className="dispatch-cfg">
            <div className="text-xs font-bold text-[#e5c99f] mb-1.5">
              Qabul qiluvchi Telegram adminlari
            </div>
            <div className="text-[11px] text-[#d5cbbd]">
              Asosiy: <strong>@{targetUser}</strong> (ID: {targetChatId}) va <strong>@Islomxonow</strong>.
              Qabul qiluvchini doimiy o‘zgartirish uchun Admin Dashboard → Logo & Sayt bo‘limidan foydalaning.
            </div>
          </div>
        )}

        {step === 'form' ? (
          <form className="checkout-form" onSubmit={(e) => void handleSubmitForm(e)} noValidate>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="ck-field">
                <span>Ism *</span>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Masalan: Akmal"
                  className="ck-input"
                  autoFocus
                  required
                />
              </label>
              <label className="ck-field">
                <span>Familya *</span>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Masalan: Karimov"
                  className="ck-input"
                  required
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="ck-field">
                <span>Telefon raqami *</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(normalizeUzPhone(e.target.value))}
                  placeholder="+998 90 123 45 67"
                  className="ck-input mono"
                  required
                />
              </label>
              <label className="ck-field">
                <span>Viloyat / Shahar (aniq) *</span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="ck-input"
                  required
                >
                  <option value="">Viloyatni tanlang...</option>
                  {UZBEK_REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="ck-field">
              <span>Tuman, ko‘cha va aniq manzil *</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Masalan: Chilonzor tumani, 9-kvartal, 12-uy"
                className="ck-input"
                required
              />
            </label>

            <div className="ck-field">
              <span>To‘lov turi</span>
              <div className="grid grid-cols-3 gap-2">
                {(['Naqd', 'Karta', 'Nasiya'] as const).map((m) => (
                  <button
                    type="button"
                    key={m}
                    className={`ck-pay-btn ${payment === m ? 'active' : ''}`}
                    onClick={() => setPayment(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="ck-preview">
              <div className="text-xs font-bold text-[#d5cbbd] mb-2">
                Tanlangan mahsulotlar ({cartLines.reduce((s, l) => s + l.qty, 0)} dona)
              </div>
              <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
                {cartLines.map((l) => {
                  const it = HARDWARE_ITEMS[l.itemId];
                  return (
                    <div key={l.itemId} className="ck-item-chip">
                      <span className="w-7 h-7 inline-block">
                        <AnimatedToolSvg id={it.id} />
                      </span>
                      <span className="text-xs font-semibold text-white">
                        {it.name} <em className="text-[#e5c99f] not-italic">×{l.qty}</em>
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 pt-2 border-t border-white/10 flex justify-between items-baseline">
                <span className="text-xs text-[#d5cbbd]">Jami to‘lov:</span>
                <span className="font-black text-xl text-[#e5c99f] tabular-nums">
                  {formatSom(total)} so‘m
                </span>
              </div>
            </div>

            {formErr && (
              <div className="text-sm font-semibold text-[#ffaa94] bg-[#4c1c14]/70 border border-[#ff8e79]/40 rounded-xl px-3 py-2">
                {formErr}
              </div>
            )}

            <button type="submit" className="ck-submit" disabled={submitting}>
              <QrCode size={18} />
              <span>{submitting ? 'Tekshirilmoqda...' : 'Rasmiylashtirish va QR chek chiqarish'}</span>
            </button>
          </form>
        ) : order ? (
          <div className="printer-stage">
            <div className="printer-machine">
              <div className="printer-led" title="Chop etilmoqda" />
              <div className="printer-brand">{siteSettings.brandName} POS-PRINTER</div>
              <div className="printer-slot-bar" />
            </div>

            <div className="printer-paper-track">
              {torn && (
                <div className="torn-stub" aria-hidden="true">
                  <div className="torn-stub-inner mono">
                    <span>{siteSettings.brandName} · #{order.id}</span>
                    <span>YIRTILGAN CHEK</span>
                  </div>
                  <div className="torn-stub-zig" />
                </div>
              )}
              <div
                className={`thermal-paper ${pulling ? 'pulling' : ''} ${torn ? 'torn-drop-flat' : 'feed-in'}`}
                style={
                  !torn
                    ? {
                        transform: `translateY(${pullY}px) rotate(${pullY > 0 ? Math.sin(pullY * 0.06) * 2.1 : 0}deg)`,
                      }
                    : undefined
                }
                onPointerDown={onTearPointerDown}
                onPointerMove={onTearPointerMove}
                onPointerUp={onTearPointerUp}
                onPointerCancel={onTearPointerUp}
                title="Pastga tortsangiz chek yirtilib pastga tushadi va yuklab olinadi"
              >
                {!torn && (
                  <div className={`tear-seam ${pullY >= 80 ? 'ready' : ''}`}>
                    <Scissors size={12} />
                    <span>
                      {pullY >= 80
                        ? 'Qo‘yib yuboring — yirtilib pastga tushadi!'
                        : 'Chekni pastga tortib yirtib oling'}
                    </span>
                    <ArrowDown size={12} />
                  </div>
                )}

                <div className="tp-header">
                  <BinokorLogoMark
                    size={30}
                    preset={siteSettings.logoPreset}
                    customLogoUrl={siteSettings.customLogoDataUrl}
                  />
                  <div className="font-black text-2xl tracking-tight text-[#122d4c]">
                    {siteSettings.brandName}
                  </div>
                  <div className="mono text-[10px] tracking-[0.14em] text-[#6d6051]">
                    RASMIY SAVDO CHEKI · #{order.id}
                  </div>
                  <div className="mono text-[10px] text-[#7a6d5e] mt-0.5">{order.createdAt}</div>
                </div>

                <div className="tp-stars">********************************</div>

                <div className="tp-buyer">
                  <div>
                    <span className="text-[#6d6051]">Xaridor:</span>{' '}
                    <strong>
                      {order.firstName} {order.lastName}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6d6051]">Telefon:</span>{' '}
                    <strong className="mono">{order.phone}</strong>
                  </div>
                  <div>
                    <span className="text-[#6d6051]">Viloyat:</span>{' '}
                    <strong>{order.region || 'Ko‘rsatilmagan'}</strong>
                  </div>
                  {order.address && (
                    <div>
                      <span className="text-[#6d6051]">Manzil:</span> {order.address}
                    </div>
                  )}
                  <div>
                    <span className="text-[#6d6051]">To‘lov:</span> <strong>{order.payment}</strong>
                  </div>
                </div>

                <div className="tp-collage" ref={collageRef}>
                  {order.items.map((l, idx) => {
                    const it = HARDWARE_ITEMS[l.itemId];
                    const visible = idx < printedCount;
                    return (
                      <div
                        key={it.id}
                        data-item-id={it.id}
                        className={`tp-collage-item ${visible ? 'shown' : ''}`}
                      >
                        <div className="tp-collage-svg">
                          <AnimatedToolSvg id={it.id} />
                        </div>
                        <span className="tp-collage-name">{it.name}</span>
                        <span className="tp-collage-qty">×{l.qty}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="tp-lines">
                  {order.items.map((l, idx) => {
                    const it = HARDWARE_ITEMS[l.itemId];
                    const visible = idx < printedCount;
                    return (
                      <div key={it.id} className={`tp-line ${visible ? 'shown' : ''}`}>
                        <div className="tp-line-left">
                          <span className="tp-line-thumb">
                            <AnimatedToolSvg id={it.id} />
                          </span>
                          <span className="tp-line-label">
                            {it.name} <em>×{l.qty} {it.unit}</em>
                          </span>
                        </div>
                        <span className="mono font-medium">
                          {formatSom(getItemPrice(it.id) * l.qty)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="tp-total">
                  <span>JAMI, SO‘M</span>
                  <span className="font-black text-xl tabular-nums">{formatSom(order.total)}</span>
                </div>

                <div className="tp-stars">********************************</div>

                <div className="tp-qr-row">
                  <div className="tp-qr-meta mono">
                    <div>{siteSettings.brandName}</div>
                    <div>#{order.id}</div>
                    <div>{order.payment.toUpperCase()}</div>
                    <div>{order.items.reduce((s, l) => s + l.qty, 0)} DONA</div>
                  </div>
                  {qrUrl ? (
                    <img src={qrUrl} alt={`Buyurtma QR kodi ${order.id}`} className="tp-qr-img" />
                  ) : (
                    <div className="tp-qr-img bg-slate-100 animate-pulse" />
                  )}
                </div>

                <div className="text-center font-black text-xs tracking-[0.12em] text-[#122d4c] mt-2">
                  XARIDINGIZ UCHUN RAHMAT!
                </div>
                <div className="thermal-zig" />
              </div>
            </div>

            {botDispatchedNote && (
              <div className="text-[11px] mono text-[#e5c99f] mt-2 text-center">{botDispatchedNote}</div>
            )}
            {downloadedNotice && <div className="tp-notice">{downloadedNotice}</div>}

            <div className="tg-dispatch-box">
              <div className="text-[11px] font-bold text-[#122d4c] mb-2">
                Buyurtmani adminlarga yuborish (kod: #{order.id}):
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                <a
                  className="tp-btn tg"
                  href={tgPrimaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send size={15} />
                  <span>@{targetUser.replace(/^@+/, '')}</span>
                </a>
                <a
                  className="tp-btn tg-alt"
                  href={tgIslomUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send size={15} />
                  <span>@Islomxonow</span>
                </a>
              </div>
              <div className="text-[10px] mono text-[#6a5d4f] mt-1.5 text-center">
                ID: {targetChatId} · Chek kodini botga yuborib istalgan paytda qayta topishingiz mumkin
              </div>
            </div>

            <div className="tp-actions">
              <button className="tp-btn primary" onClick={downloadQrOnly}>
                <QrCode size={16} />
                <span>QR yuklab olish</span>
              </button>
              <button className="tp-btn accent" onClick={() => void downloadFullReceiptPng(false)}>
                <Download size={16} />
                <span>To‘liq chek PNG</span>
              </button>
              <button className="tp-btn tear-btn" onClick={triggerTearOff} disabled={torn}>
                <Scissors size={16} />
                <span>{torn ? 'Chek yirtildi' : 'Yirtib yuklab olish'}</span>
              </button>
              <button className="tp-btn ghost" onClick={() => void copyOrderText()}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Nusxalandi' : 'Nusxa olish'}</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
