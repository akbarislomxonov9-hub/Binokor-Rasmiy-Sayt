import React, { useMemo, useState } from 'react';
import { Calculator, Check, Plus, RotateCcw } from 'lucide-react';
import { formatSom, HARDWARE_ITEMS } from '../data/hardwareData';
import { AnimatedToolSvg } from './AnimatedToolSvg';

type CalcMode = 'kafel' | 'suvoq' | 'boyok' | 'elektr';

interface CalcLine {
  itemId: number;
  qty: number;
  reason: string;
}

interface Props {
  onAddBatch: (lines: Array<{ itemId: number; qty: number }>) => void;
}

const MODES: Array<{ id: CalcMode; label: string; desc: string }> = [
  { id: 'kafel', label: 'Kafel va pol', desc: 'Yuzaga qarab kafel, sement va silikon' },
  { id: 'suvoq', label: 'Suvoq va devor', desc: 'Rotband, gipsokarton va samorez' },
  { id: 'boyok', label: 'Bo‘yoq ishlari', desc: 'Emal bo‘yoq, valik va qo‘lqop' },
  { id: 'elektr', label: 'Elektr tarmoq', desc: 'VVG kabel, rozetka, avtomat, LED' },
];

export const BuilderCalculatorSection: React.FC<Props> = ({ onAddBatch }) => {
  const [mode, setMode] = useState<CalcMode>('kafel');
  const [area, setArea] = useState(24);
  const [rooms, setRooms] = useState(2);
  const [added, setAdded] = useState(false);

  const lines = useMemo<CalcLine[]>(() => {
    if (mode === 'kafel') {
      const tiles = Math.ceil(area * 1.1);
      const cement = Math.max(1, Math.ceil(area / 6));
      const silicone = Math.max(1, Math.ceil(area / 12));
      const gloves = Math.max(1, rooms);
      return [
        { itemId: 19, qty: tiles, reason: `${area} m² + 10% zaxira` },
        { itemId: 10, qty: cement, reason: 'Har 6 m² ga 1 qop' },
        { itemId: 8, qty: silicone, reason: 'Choklar uchun germetik' },
        { itemId: 14, qty: gloves, reason: 'Usta himoyasi' },
      ];
    }
    if (mode === 'suvoq') {
      const rotband = Math.max(1, Math.ceil(area / 3.5));
      const gipso = Math.max(1, Math.ceil(area / 3));
      const screws = Math.max(1, Math.ceil(gipso / 6));
      const tape = Math.max(1, rooms);
      return [
        { itemId: 21, qty: rotband, reason: '30 kg qop, 1 sm qatlam' },
        { itemId: 20, qty: gipso, reason: '1 list ≈ 3 m²' },
        { itemId: 9, qty: screws, reason: 'Mahkamlash uchun kg' },
        { itemId: 13, qty: tape, reason: 'Aniq o‘lchash uchun' },
      ];
    }
    if (mode === 'boyok') {
      const cans = Math.max(1, Math.ceil(area / 10));
      const rollers = Math.max(1, Math.ceil(rooms / 2));
      const tape = Math.max(1, Math.ceil(rooms));
      const gloves = Math.max(1, rooms);
      return [
        { itemId: 11, qty: cans, reason: 'Har 10 m² ga 1 banka' },
        { itemId: 22, qty: rollers, reason: 'Silliq surish to‘plami' },
        { itemId: 4, qty: tape, reason: 'Chegaralash uchun' },
        { itemId: 14, qty: gloves, reason: 'Qo‘l himoyasi' },
      ];
    }
    const cable = Math.ceil(area * 1.4);
    const sockets = Math.max(2, rooms * 3);
    const breakers = Math.max(1, Math.ceil(rooms / 1.5));
    const lamps = Math.max(2, rooms * 2);
    return [
      { itemId: 3, qty: cable, reason: 'Xonadon bo‘ylab zaxirali' },
      { itemId: 0, qty: sockets, reason: 'Har xonaga ~3 dona' },
      { itemId: 2, qty: breakers, reason: 'Himoya avtomat 16A' },
      { itemId: 1, qty: lamps, reason: 'Tejamkor yoritish' },
    ];
  }, [mode, area, rooms]);

  const total = useMemo(
    () => lines.reduce((sum, l) => sum + HARDWARE_ITEMS[l.itemId].price * l.qty, 0),
    [lines],
  );

  const handleAddAll = () => {
    onAddBatch(lines.map((l) => ({ itemId: l.itemId, qty: l.qty })));
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section id="kalkulyator" className="calc-sec">
      <div className="calc-inner">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="sec-kicker">Aqlli material hisoblagich</p>
            <h2 className="disp sec-title">Qurilish kalkulyatori</h2>
            <p className="sec-sub mt-2 max-w-xl">
              Ish turini va maydonni kiriting — kerakli mahsulot soni hamda narxini darhol hisoblab, bir tugmada savatga qo‘shing.
            </p>
          </div>
          <button
            className="sk-btn-tan"
            onClick={() => {
              setArea(24);
              setRooms(2);
            }}
          >
            <RotateCcw size={15} />
            <span>Tiklash</span>
          </button>
        </div>

        <div className="calc-grid">
          {/* LEFT: Warm Cream & Tan Tactile Control Panel */}
          <div className="calc-controls sk-card-cream">
            <div className="flex items-center gap-2 text-xs font-bold text-[#122d4c] mb-3">
              <Calculator size={16} />
              <span>1. Ish turini tanlang</span>
            </div>
            <div className="calc-mode-grid">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  className={`calc-mode-btn ${mode === m.id ? 'active' : ''}`}
                  onClick={() => setMode(m.id)}
                >
                  <span className="font-bold text-sm">{m.label}</span>
                  <span className="text-[11px] opacity-80 mt-0.5 leading-snug">{m.desc}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              <div className="sk-well-cream p-4 rounded-2xl">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-xs font-semibold text-[#564c42]">Maydon (kvadrat metr)</span>
                  <span className="font-black text-2xl text-[#122d4c] tabular-nums">{area} m²</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={180}
                  step={2}
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="sk-slider"
                  aria-label="Maydon kvadrat metrda"
                />
                <div className="flex justify-between text-[10px] mono text-[#7d6c5a] mt-1.5">
                  <span>6 m²</span>
                  <span>60 m²</span>
                  <span>120 m²</span>
                  <span>180 m²</span>
                </div>
              </div>

              <div className="sk-well-cream p-4 rounded-2xl">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-xs font-semibold text-[#564c42]">Xona / obyekt soni</span>
                  <span className="font-black text-2xl text-[#122d4c] tabular-nums">{rooms} ta</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={rooms}
                  onChange={(e) => setRooms(Number(e.target.value))}
                  className="sk-slider"
                  aria-label="Xonalar soni"
                />
                <div className="flex justify-between text-[10px] mono text-[#7d6c5a] mt-1.5">
                  <span>1 ta</span>
                  <span>4 ta</span>
                  <span>7 ta</span>
                  <span>10 ta</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Porcelain Estimate Sheet */}
          <div className="calc-result sk-card-cream">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#dfd4c5]">
              <span className="font-extrabold text-sm text-[#122d4c]">Hisoblangan ro‘yxat</span>
              <span className="mono text-xs text-[#7c6a57]">{lines.length} pozitsiya</span>
            </div>

            <div className="calc-lines">
              {lines.map((l) => {
                const it = HARDWARE_ITEMS[l.itemId];
                return (
                  <div key={l.itemId} className="calc-line sk-recess-cream">
                    <div className="calc-line-ico">
                      <AnimatedToolSvg id={it.id} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-[#122d4c] truncate">{it.name}</div>
                      <div className="text-[11px] text-[#6a5f54]">
                        {l.reason} · {formatSom(it.price)} so‘m/{it.unit}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-black text-sm text-[#1b4e84] tabular-nums">
                        {l.qty} {it.unit}
                      </div>
                      <div className="mono text-[11px] text-[#3a3630] tabular-nums">
                        {formatSom(it.price * l.qty)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="calc-total-bar">
              <div>
                <div className="text-xs text-[#6e6052]">Taxminiy jami</div>
                <div className="font-black text-2xl sm:text-3xl text-[#122d4c] tabular-nums">
                  {formatSom(total)} so‘m
                </div>
              </div>
              <button
                className={`sk-btn-primary ${added ? 'added' : ''}`}
                onClick={handleAddAll}
              >
                {added ? <Check size={17} strokeWidth={2.8} /> : <Plus size={17} strokeWidth={2.8} />}
                <span>{added ? 'Qo‘shildi!' : 'Savatga qo‘shish'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
