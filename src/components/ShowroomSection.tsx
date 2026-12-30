import React from 'react';
import { ArrowRight, Layers, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { HARDWARE_ITEMS, type HardwareCategory } from '../data/hardwareData';
import { STUDIO_PHOTOS } from '../data/productPhotos';
import { AnimatedToolSvg } from './AnimatedToolSvg';

interface Props {
  onSelectCategory: (cat: HardwareCategory | 'all') => void;
  onJumpToShop: () => void;
}

const CATEGORIES: Array<{
  id: HardwareCategory;
  title: string;
  subtitle: string;
  image: string;
  previewIds: number[];
}> = [
  {
    id: 'elektr',
    title: 'Elektr va yoritish',
    subtitle: 'Rozetkalar, LED lampalar, 16A avtomatlar, mis VVG kabellar',
    image: STUDIO_PHOTOS.electricKit,
    previewIds: [0, 1, 2, 3],
  },
  {
    id: 'santexnika',
    title: 'Santexnika va quvurlar',
    subtitle: 'Xrom smesitel, latun sharli kran, PPR truba va silikon',
    image: STUDIO_PHOTOS.plumbingSet,
    previewIds: [5, 6, 7, 8],
  },
  {
    id: 'asbob',
    title: 'Professional asboblar',
    subtitle: 'Perforator, bolgarka, shurupovyort va himoya kaskalari',
    image: STUDIO_PHOTOS.powerTools,
    previewIds: [16, 17, 18, 23],
  },
];

export const ShowroomSection: React.FC<Props> = ({ onSelectCategory, onJumpToShop }) => {
  return (
    <section id="showroom" className="showroom-sec">
      <div className="showroom-inner">
        <div className="showroom-head">
          <div>
            <p className="sec-kicker">Binokor showroom · Toshkent</p>
            <h2 className="disp sec-title">Real ombor va ko‘rgazma zali</h2>
            <p className="sec-sub mt-2 max-w-2xl">
              Har bir mahsulot bevosita zavoddan olingan, kafolatlangan va real vaqtda ombordagi qoldig‘i bilan ko‘rsatiladi.
            </p>
          </div>
          <button
            className="sk-btn-primary"
            onClick={() => {
              onSelectCategory('all');
              onJumpToShop();
            }}
          >
            <span>Barcha 25 ta jihoz</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Architectural showroom banner */}
        <div className="showroom-banner sk-card-cream">
          <img
            src={STUDIO_PHOTOS.showroom}
            alt="Binokor zamonaviy qurilish mollari va texnik jihozlar ko‘rgazma zali"
            className="showroom-banner-img"
            referrerPolicy="no-referrer"
          />
          <div className="showroom-banner-scrim" />
          <div className="showroom-banner-body">
            <div className="max-w-xl">
              <h3 className="disp text-2xl sm:text-4xl text-[#fffdf8] leading-tight">
                Ustalar va uy egalari uchun bir joyda hamma narsa
              </h3>
              <p className="text-sm text-[#efe7da] mt-2 max-w-lg leading-relaxed">
                Elektr, santexnika, quruq aralashmalar va zarbli asboblar — ko‘rib tanlang va QR chek bilan darhol olib keting.
              </p>
            </div>
            <div className="showroom-stats">
              <div className="showroom-stat sk-well-glass">
                <span className="stat-val tabular-nums">25+</span>
                <span className="stat-lbl">Turdagi jihoz</span>
              </div>
              <div className="showroom-stat sk-well-glass">
                <span className="stat-val tabular-nums">2 soat</span>
                <span className="stat-lbl">Yetkazish</span>
              </div>
              <div className="showroom-stat sk-well-glass">
                <span className="stat-val tabular-nums">100%</span>
                <span className="stat-lbl">QR kafolat</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Realistic Studio Photography Category Cards */}
        <div className="showroom-cat-grid">
          {CATEGORIES.map((cat) => {
            const count = HARDWARE_ITEMS.filter((it) => it.category === cat.id).length;
            return (
              <article
                key={cat.id}
                className="cat-card sk-card-cream"
                onClick={() => {
                  onSelectCategory(cat.id);
                  onJumpToShop();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCategory(cat.id);
                    onJumpToShop();
                  }
                }}
              >
                <div className="cat-img-wrap">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="cat-img"
                    referrerPolicy="no-referrer"
                  />
                  <div className="cat-img-scrim" />
                  <div className="cat-mini-strip" aria-hidden="true">
                    {cat.previewIds.map((id) => (
                      <div key={id} className="cat-mini-ico">
                        <AnimatedToolSvg id={id} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="cat-body">
                  <div className="flex items-center justify-between gap-2 text-xs mono text-[#786552]">
                    <span>{count} ta mahsulot</span>
                    <span className="text-[#122d4c] font-bold inline-flex items-center gap-1">
                      Ko‘rish <ArrowRight size={13} />
                    </span>
                  </div>
                  <h3 className="font-black text-lg text-[#122d4c] mt-1.5">{cat.title}</h3>
                  <p className="text-xs text-[#5d5a54] mt-1 leading-relaxed">{cat.subtitle}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* 4 Warm Tactile Capability Pillars */}
        <div className="showroom-pillars">
          {[
            { icon: ShieldCheck, title: 'Asl mahsulot kafolati', desc: 'Har bir xaridga QR chek va kafolat muddati' },
            { icon: Layers, title: 'Ulgurji va chakana', desc: '1 donadan butun obyektgacha bir xil sifat' },
            { icon: Wrench, title: 'Texnik maslahat', desc: 'Ustalar bilan birga material hisoblash' },
            { icon: Truck, title: 'Tezkor yuklash', desc: 'Ombordan to‘g‘ridan-to‘g‘ri manzilga' },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="pillar-item sk-recess-cream">
                <div className="pillar-ico">
                  <Icon size={18} />
                </div>
                <div>
                  <div className="font-bold text-sm text-[#122d4c]">{p.title}</div>
                  <div className="text-xs text-[#645c53] mt-0.5">{p.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
