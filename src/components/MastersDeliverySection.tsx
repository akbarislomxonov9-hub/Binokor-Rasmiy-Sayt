import React, { useState } from 'react';
import { Clock, MapPin, ShieldCheck, Star, Truck } from 'lucide-react';
import { formatSom } from '../data/hardwareData';
import { STUDIO_PHOTOS } from '../data/productPhotos';

const DISTRICTS = [
  { name: 'Chilonzor', eta: '35–50 daqiqa', fee: 25000 },
  { name: 'Yunusobod', eta: '45–65 daqiqa', fee: 30000 },
  { name: 'Mirzo Ulug‘bek', eta: '40–60 daqiqa', fee: 30000 },
  { name: 'Yakkasaroy', eta: '30–45 daqiqa', fee: 20000 },
  { name: 'Sergeli', eta: '55–80 daqiqa', fee: 35000 },
  { name: 'Shayxontohur', eta: '40–55 daqiqa', fee: 25000 },
];

const REVIEWS = [
  {
    name: 'Rustam Alimov',
    role: 'Elektr montaj ustasi · Chilonzor',
    text: 'VVG kabel va 16A avtomatlarni doim Binokordan olamiz. QR chek chiqarib berishi obyekt egasi oldida juda qulay.',
  },
  {
    name: 'Dilshod To‘rayev',
    role: 'Ta‘mirlash brigadasi rahbari',
    text: 'Sement M500 va kafelni 1 soat ichida obyektga yetkazib berishdi. 3 talik to‘plam chegirmasi haqiqatan foydali.',
  },
  {
    name: 'Azizbek Karimov',
    role: 'Xonadon egasi · Yunusobod',
    text: 'Kalkulyator orqali hammom kafelini to‘g‘ri hisobladim, ortiqcha xarajat ham, yetishmovchilik ham bo‘lmadi.',
  },
];

export const MastersDeliverySection: React.FC = () => {
  const [districtIdx, setDistrictIdx] = useState(0);
  const current = DISTRICTS[districtIdx];

  return (
    <section id="ustalar" className="masters-sec">
      <div className="masters-inner">
        <div className="mb-8">
          <p className="sec-kicker">Ustalar va logistika</p>
          <h2 className="disp sec-title">Ishonchli yetkazish va usta xizmati</h2>
          <p className="sec-sub mt-2 max-w-2xl">
            Buyurtmalaringiz ombordan to‘g‘ridan-to‘g‘ri ehtiyotkorlik bilan yuklanib, obyekt eshigigacha yetkaziladi.
          </p>
        </div>

        {/* 2-column balanced photo split in warm cream, oak tan & deep navy */}
        <div className="masters-split">
          <div className="masters-photo sk-card-cream">
            <img
              src={STUDIO_PHOTOS.masters}
              alt="Binokor muhandisi elektr shchitini tekshirmoqda"
              className="masters-img"
              referrerPolicy="no-referrer"
            />
            <div className="masters-scrim" />
            <div className="masters-overlay">
              <div className="inline-flex items-center gap-1.5 text-xs mono text-[#f0d8b2]">
                <ShieldCheck size={15} />
                <span>Sertifikatlangan ustalar</span>
              </div>
              <h3 className="font-black text-2xl sm:text-3xl text-[#fffdf8] mt-1.5">
                Montajdan oldin bepul maslahat
              </h3>
              <p className="text-xs sm:text-sm text-[#efe7da] mt-1.5 max-w-md leading-relaxed">
                Qaysi kabel kesimi yoki sement markasi kerakligini mutaxassislarimiz telefonda ham aniqlab beradi.
              </p>
            </div>
          </div>

          <div className="delivery-panel sk-card-cream">
            <div className="delivery-img-wrap">
              <img
                src={STUDIO_PHOTOS.delivery}
                alt="Binokor ombori va yetkazib berish avtomobili"
                className="delivery-img"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#122d4c] mb-2.5">
                <MapPin size={15} className="text-[#a7794b]" />
                <span>Toshkent bo‘yicha yetkazish vaqtini tekshiring</span>
              </div>

              <div className="district-grid">
                {DISTRICTS.map((d, idx) => (
                  <button
                    key={d.name}
                    className={`district-btn ${idx === districtIdx ? 'active' : ''}`}
                    onClick={() => setDistrictIdx(idx)}
                  >
                    {d.name}
                  </button>
                ))}
              </div>

              <div className="sk-well-cream rounded-xl p-3.5 mt-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#122d4c] text-[#f5e7ce] flex items-center justify-center shrink-0">
                    <Truck size={18} />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-[#122d4c]">{current.name} tumani</div>
                    <div className="text-xs text-[#6e6052] inline-flex items-center gap-1">
                      <Clock size={12} /> {current.eta}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#7c6a57]">Yetkazish narxi</div>
                  <div className="font-black text-base text-[#1b4e84] tabular-nums">
                    {formatSom(current.fee)} so‘m
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warm cream porcelain master reviews */}
        <div className="reviews-grid">
          {REVIEWS.map((r) => (
            <article key={r.name} className="review-card sk-card-cream">
              <div className="flex items-center gap-0.5 text-[#c08f53] mb-2.5" aria-label="5 yulduz">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" />
                ))}
              </div>
              <p className="text-sm text-[#2c343d] leading-relaxed">“{r.text}”</p>
              <div className="mt-4 pt-3 border-t border-[#e5dacb]">
                <div className="font-bold text-sm text-[#122d4c]">{r.name}</div>
                <div className="text-xs text-[#736557]">{r.role}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
