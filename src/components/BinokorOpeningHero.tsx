import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, Pause, Play, RotateCcw } from 'lucide-react';
import { STUDIO_PHOTOS } from '../data/productPhotos';
import { HARDWARE_COUNT } from '../data/hardwareData';
import type { PublicSiteSettings } from './AdminDashboardModal';
import { BinokorLogoMark } from './BinokorLogo';

interface Props {
  siteSettings: PublicSiteSettings;
  onExploreProducts: () => void;
  onExplore3D: () => void;
  onOpenAdmin: () => void;
}

const PILL_SLIDES = [
  { src: STUDIO_PHOTOS.showroom, label: 'Showroom' },
  { src: STUDIO_PHOTOS.powerTools, label: 'Asboblar' },
  { src: STUDIO_PHOTOS.electricKit, label: 'Elektr jihozlar' },
  { src: STUDIO_PHOTOS.plumbingSet, label: 'Santexnika' },
  { src: STUDIO_PHOTOS.materials, label: 'Qurilish materiallari' },
];

export const BinokorOpeningHero: React.FC<Props> = ({
  siteSettings,
  onExploreProducts,
  onExplore3D,
  onOpenAdmin,
}) => {
  const pageRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLHeadingElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLElement | null>(null);
  const icoLRef = useRef<HTMLButtonElement | null>(null);
  const icoRRef = useRef<HTMLButtonElement | null>(null);
  const footRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLElement | null>(null);
  const animsRef = useRef<Animation[]>([]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Split dynamic brand name cleanly around the center pill ("BINOKOR" -> "BINO" + "KOR")
  const [leftWord, rightWord] = useMemo(() => {
    const clean = (siteSettings.brandName || 'BINOKOR').trim().toUpperCase();
    if (clean === 'BINOKOR') return ['BINO', 'KOR'];
    if (clean.length <= 2) return [clean, ''];
    const mid = Math.ceil(clean.length / 2);
    return [clean.slice(0, mid), clean.slice(mid)];
  }, [siteSettings.brandName]);

  // Flowing architectural cream/white curve strokes matching the reference aesthetic
  const curves = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => {
      const x = -260 + i * 118;
      return {
        d: `M${x} 1010 C ${x + 160} 760, ${x + 40} 520, ${x + 330} 300 S ${x + 520} 40, ${x + 700} -60`,
        w: 1.2 + (i % 4) * 0.9,
        a: 0.55 + (i % 3) * 0.15,
      };
    });
  }, []);

  // Cross-fade studio product photos inside the open pill
  useEffect(() => {
    if (!playing || reducedMotion) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % PILL_SLIDES.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [playing, reducedMotion]);

  // Web Animations API exact split-word pill opening reveal (hairline -> slit -> circle -> wide stadium)
  useEffect(() => {
    const pill = pillRef.current;
    const word = wordRef.current;
    const line = lineRef.current;
    const bg = bgRef.current;
    const nav = navRef.current;
    const foot = footRef.current;
    const rule = ruleRef.current;
    const icoL = icoLRef.current;
    const icoR = icoRRef.current;
    if (!pill || !word || !line || !bg || !nav || !foot || !rule || !icoL || !icoR) return;

    const isPhone = () => window.matchMedia('(max-width: 720px)').matches;
    const fsPx = () => parseFloat(getComputedStyle(word).fontSize) || 120;
    const finalH = () => pill.getBoundingClientRect().width / 1.85;
    const H = 1.62;
    const finalW = 3.15;

    const settle = () => {
      if (isPhone()) {
        pill.style.width = '';
        pill.style.height = `${Math.max(120, finalH())}px`;
      } else {
        pill.style.height = '';
        pill.style.width = `${fsPx() * finalW}px`;
      }
      line.style.opacity = '0';
      bg.style.opacity = '1';
      icoL.style.opacity = '0.9';
      icoR.style.opacity = '0.9';
      nav.style.opacity = '1';
      nav.style.transform = 'none';
      foot.style.opacity = '1';
      foot.style.transform = 'none';
      rule.style.transform = 'scaleX(1)';
    };

    const runIntro = (delay = 0, reverse = false): Animation[] => {
      const fs = fsPx();
      const ph = isPhone();
      const PH = ph ? Math.max(120, finalH()) : 0;

      const pillKeyframes: Keyframe[] = ph
        ? [
            { height: '2px', offset: 0 },
            { height: '2px', offset: 0.14, easing: 'cubic-bezier(.5,0,.3,1)' },
            { height: `${PH * 0.12}px`, offset: 0.3, easing: 'cubic-bezier(.45,0,.3,1)' },
            { height: `${PH * 0.58}px`, offset: 0.58, easing: 'cubic-bezier(.4,0,.2,1)' },
            { height: `${PH}px`, offset: 1 },
          ]
        : [
            { width: `${fs * 0.014}px`, offset: 0 },
            { width: `${fs * 0.014}px`, offset: 0.14, easing: 'cubic-bezier(.5,0,.3,1)' },
            { width: `${fs * 0.18}px`, offset: 0.3, easing: 'cubic-bezier(.45,0,.3,1)' },
            { width: `${fs * H}px`, offset: 0.58, easing: 'cubic-bezier(.4,0,.2,1)' },
            { width: `${fs * finalW}px`, offset: 1 },
          ];

      const opts: KeyframeAnimationOptions = {
        duration: 1950,
        delay,
        fill: reverse ? 'forwards' : 'both',
        direction: reverse ? 'reverse' : 'normal',
      };

      return [
        pill.animate(pillKeyframes, opts),
        word.animate(
          ph
            ? [
                { gap: '0.03em' },
                { gap: '0.03em', offset: 0.14, easing: 'cubic-bezier(.45,0,.3,1)' },
                { gap: '0.07em', offset: 0.58, easing: 'cubic-bezier(.4,0,.2,1)' },
                { gap: '0.1em' },
              ]
            : [
                { gap: '0.02em' },
                { gap: '0.02em', offset: 0.14, easing: 'cubic-bezier(.45,0,.3,1)' },
                { gap: '0.055em', offset: 0.58, easing: 'cubic-bezier(.4,0,.2,1)' },
                { gap: '0.085em' },
              ],
          opts,
        ),
        line.animate(
          [
            { opacity: 1 },
            { opacity: 1, offset: 0.14 },
            { opacity: 0, offset: 0.3 },
            { opacity: 0 },
          ],
          opts,
        ),
        pill.animate(
          [
            {
              clipPath: ph ? 'inset(0 50% 0 50%)' : 'inset(50% 0 50% 0)',
              offset: 0,
              easing: 'cubic-bezier(.3,0,.2,1)',
            },
            { clipPath: 'inset(0% 0 0% 0)', offset: 0.14 },
            { clipPath: 'inset(0% 0 0% 0)' },
          ],
          opts,
        ),
        bg.animate(
          [
            { opacity: 0 },
            { opacity: 0, offset: 0.42 },
            { opacity: 1, offset: 0.78 },
            { opacity: 1 },
          ],
          opts,
        ),
        nav.animate(
          [
            { transform: 'translateY(-130%)', opacity: 0 },
            {
              transform: 'translateY(-130%)',
              opacity: 0,
              offset: 0.48,
              easing: 'cubic-bezier(.2,.8,.2,1)',
            },
            { transform: 'none', opacity: 1, offset: 0.86 },
            { transform: 'none', opacity: 1 },
          ],
          opts,
        ),
        foot.animate(
          [
            { transform: 'translateY(140%)', opacity: 0 },
            {
              transform: 'translateY(140%)',
              opacity: 0,
              offset: 0.5,
              easing: 'cubic-bezier(.2,.8,.2,1)',
            },
            { transform: 'none', opacity: 1, offset: 0.88 },
            { transform: 'none', opacity: 1 },
          ],
          opts,
        ),
        rule.animate(
          [
            { transform: 'scaleX(0)' },
            { transform: 'scaleX(0)', offset: 0.38, easing: 'cubic-bezier(.3,0,.1,1)' },
            { transform: 'scaleX(1)', offset: 0.94 },
            { transform: 'scaleX(1)' },
          ],
          opts,
        ),
        icoL.animate(
          [
            { opacity: 0 },
            { opacity: 0, offset: 0.78 },
            { opacity: 0.92 },
          ],
          opts,
        ),
        icoR.animate(
          [
            { opacity: 0 },
            { opacity: 0, offset: 0.78 },
            { opacity: 0.92 },
          ],
          opts,
        ),
      ];
    };

    if (reducedMotion) {
      settle();
      return;
    }

    const start = () => {
      animsRef.current.forEach((a) => a.cancel());
      animsRef.current = runIntro(180);
    };

    let active = true;
    void document.fonts.ready.then(() => {
      if (active) start();
    });

    const onResize = () => {
      animsRef.current.forEach((a) => a.finish());
      settle();
    };
    window.addEventListener('resize', onResize);

    // Expose replay handle via DOM dataset event
    const pageEl = pageRef.current;
    const onReplay = () => {
      animsRef.current.forEach((a) => a.cancel());
      const back = runIntro(0, true);
      animsRef.current = back;
      void back[0].finished
        .then(() => {
          if (!active) return;
          back.forEach((a) => a.cancel());
          animsRef.current = runIntro(120);
        })
        .catch(() => undefined);
    };
    pageEl?.addEventListener('binokor-replay', onReplay);

    return () => {
      active = false;
      window.removeEventListener('resize', onResize);
      pageEl?.removeEventListener('binokor-replay', onReplay);
      animsRef.current.forEach((a) => a.cancel());
    };
  }, [reducedMotion]);

  const handleReplay = () => {
    pageRef.current?.dispatchEvent(new CustomEvent('binokor-replay'));
  };

  return (
    <section
      id="ochilish"
      className="bk-open-page"
      ref={pageRef}
      aria-label={`${siteSettings.brandName} bosh sahifa`}
    >
      {/* Flowing architectural paper background that fades in as the pill opens */}
      <div className="bk-open-bg" ref={bgRef} aria-hidden="true">
        <svg viewBox="0 0 1440 960" preserveAspectRatio="none">
          <g>
            {curves.map((c, idx) => (
              <path
                key={idx}
                d={c.d}
                strokeWidth={c.w}
                opacity={c.a}
              />
            ))}
          </g>
        </svg>
      </div>

      {/* Minimal editorial header sliding down after the pill opens */}
      <div className="bk-open-nav" ref={navRef}>
        <ul className="bk-open-nav-links">
          <li>
            <button type="button" onClick={onExploreProducts} className="inline-flex items-center gap-2 font-bold">
              <BinokorLogoMark
                size={24}
                preset={siteSettings.logoPreset}
                customLogoUrl={siteSettings.customLogoDataUrl}
              />
              <span>{siteSettings.brandName}</span>
            </button>
          </li>
          <li>
            <button type="button" onClick={onExplore3D}>3D Vitrin</button>
          </li>
          <li>
            <button type="button" onClick={onExploreProducts}>Mahsulotlar</button>
          </li>
          <li>
            <a href="#kalkulyator">Kalkulyator</a>
          </li>
          <li>
            <a href="#xizmatlar">Aloqa</a>
          </li>
        </ul>

        <ul className="bk-open-nav-social">
          <li>
            <a
              href={`https://t.me/${siteSettings.primaryRecipientUsername}`}
              target="_blank"
              rel="noreferrer"
            >
              @{siteSettings.primaryRecipientUsername}
            </a>
          </li>
          <li>
            <a href="https://t.me/Islomxonow" target="_blank" rel="noreferrer">
              @Islomxonow
            </a>
          </li>
          <li>
            <button type="button" onClick={onOpenAdmin}>
              Admin
            </button>
          </li>
        </ul>
      </div>

      {/* Split Brand Word — BINO [expanding product window] KOR */}
      <div className="bk-open-hero">
        <h1 className="bk-open-word" ref={wordRef} aria-label={siteSettings.brandName}>
          <span aria-hidden="true">{leftWord}</span>

          <div
            className="bk-open-pill"
            ref={pillRef}
            onClick={onExploreProducts}
            role="button"
            tabIndex={0}
            aria-label="Mahsulotlarni ochish"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onExploreProducts();
              }
            }}
          >
            {PILL_SLIDES.map((sl, idx) => (
              <img
                key={sl.label}
                src={sl.src}
                alt=""
                className={`bk-pill-img ${slideIdx === idx ? 'active' : ''}`}
                referrerPolicy="no-referrer"
              />
            ))}
            <div className="bk-pill-veil" aria-hidden="true" />
            <div className="bk-pill-center-hint" aria-hidden="true">
              <span className="bk-pill-badge mono">
                {PILL_SLIDES[slideIdx].label} · {HARDWARE_COUNT} ta mahsulot
              </span>
              <span className="bk-pill-open-label">
                <span>Ochish va ko‘rish</span>
                <ArrowDown size={14} />
              </span>
            </div>

            <i className="bk-pill-line" ref={lineRef} aria-hidden="true" />

            <button
              type="button"
              ref={icoLRef}
              className="bk-pill-ico l"
              onClick={(e) => {
                e.stopPropagation();
                setPlaying((p) => !p);
              }}
              title={playing ? 'Slaydni to‘xtatish' : 'Slaydni davom ettirish'}
              aria-label={playing ? 'Slaydni to‘xtatish' : 'Slaydni davom ettirish'}
            >
              {playing ? <Pause size={18} strokeWidth={2} /> : <Play size={18} strokeWidth={2} />}
            </button>

            <button
              type="button"
              ref={icoRRef}
              className="bk-pill-ico r"
              onClick={(e) => {
                e.stopPropagation();
                handleReplay();
              }}
              title="Animatsiyani qayta ko‘rish"
              aria-label="Animatsiyani qayta ko‘rish"
            >
              <RotateCcw size={18} strokeWidth={2} />
            </button>
          </div>

          <span aria-hidden="true">{rightWord}</span>
        </h1>
      </div>

      {/* Editorial drop-cap footer with expanding rule & primary CTA */}
      <div className="bk-open-foot" ref={footRef}>
        <p className="bk-open-copy">
          Binokor bilan uyingiz va obyektingiz uchun barcha qurilish, elektr, santexnika hamda professional asboblarni tez va QR chekli kafolat bilan xarid qiling.
        </p>
        <i className="bk-open-rule" ref={ruleRef} aria-hidden="true" />
        <div className="bk-open-actions">
          <button
            type="button"
            className="bk-open-btn secondary"
            onClick={onExplore3D}
          >
            3D Vitrin
          </button>
          <button
            type="button"
            className="bk-open-btn"
            onClick={onExploreProducts}
          >
            <span>Mahsulotlarni ko‘rish</span>
            <ArrowDown size={15} />
          </button>
        </div>
      </div>
    </section>
  );
};
