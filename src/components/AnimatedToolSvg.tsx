import React from 'react';

interface Props {
  id: number;
  className?: string;
}

/**
 * Crisp, continuously animated SVG illustrations for all 25 Binokor hardware items.
 * Items 0-14 match the user's original shelf screenshot; 15-24 expand the store
 * with real power tools and construction materials.
 */
export const AnimatedToolSvg: React.FC<Props> = ({ id, className = '' }) => {
  switch (id) {
    // 0: Rozetka
    case 0:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <rect x="24" y="20" width="72" height="78" rx="14" fill="#eef2f5" stroke="#cdd6de" strokeWidth="3" />
          <rect x="33" y="29" width="54" height="60" rx="10" fill="#dfe6ec" />
          <circle cx="60" cy="59" r="24" fill="#ffffff" stroke="#b9c4cf" strokeWidth="2.5" />
          <rect x="57" y="39" width="6" height="6" rx="1.5" fill="#d9a12b" className="anim-pulse-soft" />
          <rect x="57" y="73" width="6" height="6" rx="1.5" fill="#d9a12b" className="anim-pulse-soft" />
          <circle cx="49" cy="59" r="5" fill="#2c353d" />
          <circle cx="71" cy="59" r="5" fill="#2c353d" />
          <circle cx="49" cy="59" r="2.2" fill="#6d7c89" className="anim-spark-glow" />
          <circle cx="71" cy="59" r="2.2" fill="#6d7c89" className="anim-spark-glow" />
        </svg>
      );

    // 1: LED lampa
    case 1:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-float ${className}`} aria-hidden="true">
          <circle cx="60" cy="48" r="34" fill="#ffe878" opacity="0.28" className="anim-bulb-halo" />
          <path
            d="M34 48a26 26 0 1 1 52 0c0 12-7 19-12 25-2 2.5-3 6-3 9H49c0-3-1-6.5-3-9-5-6-12-13-12-25z"
            fill="#fff8d6"
            stroke="#e3d598"
            strokeWidth="2.5"
            className="anim-bulb-core"
          />
          <ellipse cx="52" cy="40" rx="8" ry="12" fill="#ffffff" opacity="0.7" transform="rotate(-18 52 40)" />
          <rect x="46" y="81" width="28" height="7" rx="3" fill="#b4bcc4" />
          <rect x="48" y="89" width="24" height="6" rx="2.5" fill="#929ca6" />
          <rect x="50" y="96" width="20" height="5" rx="2.5" fill="#737d87" />
          <path d="M55 101h10l-2 5h-6z" fill="#3a424a" />
        </svg>
      );

    // 2: Avtomat 16A
    case 2:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <rect x="33" y="16" width="54" height="88" rx="7" fill="#e6ecf0" stroke="#bac5ce" strokeWidth="2.5" />
          <rect x="38" y="21" width="44" height="14" rx="2" fill="#cbd5dd" />
          <circle cx="51" cy="28" r="3" fill="#46525c" />
          <circle cx="69" cy="28" r="3" fill="#46525c" />
          <rect x="38" y="86" width="44" height="14" rx="2" fill="#cbd5dd" />
          <circle cx="51" cy="93" r="3" fill="#46525c" />
          <circle cx="69" cy="93" r="3" fill="#46525c" />
          <rect x="40" y="42" width="40" height="36" rx="4" fill="#d0dae2" />
          <rect x="46" y="47" width="28" height="10" rx="2" fill="#46586b" />
          <g className="anim-breaker-switch">
            <rect x="49" y="59" width="22" height="12" rx="3" fill="#e14132" />
            <rect x="51" y="61" width="18" height="4" rx="1.5" fill="#ff7366" />
          </g>
          <rect x="44" y="37" width="12" height="4" rx="1" fill="#8b99a6" />
        </svg>
      );

    // 3: VVG kabel
    case 3:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-spin-gentle ${className}`} aria-hidden="true">
          <circle cx="60" cy="58" r="34" fill="none" stroke="#c95712" strokeWidth="14" />
          <circle cx="60" cy="58" r="30" fill="none" stroke="#f57e27" strokeWidth="11" />
          <circle cx="60" cy="58" r="24" fill="none" stroke="#ffab5c" strokeWidth="3.5" opacity="0.7" />
          <circle cx="60" cy="58" r="18" fill="none" stroke="#2c353d" strokeWidth="4" />
          <rect x="55" y="18" width="10" height="18" rx="2.5" fill="#2c353d" />
          <rect x="55" y="80" width="10" height="18" rx="2.5" fill="#2c353d" />
          <rect x="20" y="53" width="18" height="10" rx="2.5" fill="#2c353d" />
          <rect x="82" y="53" width="18" height="10" rx="2.5" fill="#2c353d" />
          <path d="M84 82 Q98 94 104 86" fill="none" stroke="#f57e27" strokeWidth="6" strokeLinecap="round" className="anim-tail-wag" />
        </svg>
      );

    // 4: Izolenta
    case 4:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <circle cx="56" cy="58" r="36" fill="#1860ba" />
          <circle cx="56" cy="58" r="30" fill="#2b84ed" />
          <circle cx="56" cy="58" r="21" fill="#e7eef5" stroke="#9ab2c9" strokeWidth="2" />
          <circle cx="56" cy="58" r="15" fill="#18222a" />
          <path d="M68 85 L102 88 L98 98 L62 92 Z" fill="#1e70d6" className="anim-tail-wag" />
          <path d="M36 42a22 22 0 0 1 28-6" fill="none" stroke="#7fc0ff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    // 5: Smesitel
    case 5:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <rect x="44" y="90" width="46" height="10" rx="4" fill="#9fb0b9" />
          <rect x="57" y="42" width="18" height="50" rx="5" fill="#cfdbe0" stroke="#9eb0b8" strokeWidth="2" />
          <rect x="61" y="45" width="5" height="44" rx="2" fill="#ffffff" opacity="0.55" />
          <path
            d="M58 50 H40 C30 50 26 57 26 67 V76 H38 V67 C38 63 40 61 44 61 H58 Z"
            fill="#bac9d1"
            stroke="#8ea0aa"
            strokeWidth="2"
          />
          <rect x="24" y="75" width="16" height="5" rx="2" fill="#6f8089" />
          <g className="anim-faucet-lever">
            <rect x="54" y="34" width="24" height="10" rx="4" fill="#dfe8ec" stroke="#99acb5" strokeWidth="2" />
            <rect x="60" y="25" width="32" height="7" rx="3.5" fill="#cfdbe0" stroke="#99acb5" strokeWidth="1.5" />
          </g>
          <path
            d="M32 82 C32 82 37 89 37 93 C37 96 34.8 98 32 98 C29.2 98 27 96 27 93 C27 89 32 82 32 82 Z"
            fill="#3eb6ff"
            className="anim-water-drop"
          />
        </svg>
      );

    // 6: Sharli kran
    case 6:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <rect x="18" y="54" width="22" height="30" rx="3" fill="#b78a35" />
          <rect x="80" y="54" width="22" height="30" rx="3" fill="#b78a35" />
          <circle cx="60" cy="69" r="22" fill="#d9a949" stroke="#a67a26" strokeWidth="2.5" />
          <circle cx="60" cy="69" r="14" fill="#ecc468" opacity="0.65" />
          <rect x="14" y="50" width="8" height="38" rx="2" fill="#9c7328" />
          <rect x="98" y="50" width="8" height="38" rx="2" fill="#9c7328" />
          <rect x="52" y="38" width="16" height="12" rx="2" fill="#a67a26" />
          <g className="anim-valve-handle">
            <rect x="50" y="28" width="54" height="11" rx="5.5" fill="#d93829" stroke="#9e2419" strokeWidth="2" />
            <circle cx="60" cy="33.5" r="4.5" fill="#f0c869" />
          </g>
        </svg>
      );

    // 7: PPR truba
    case 7:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-float ${className}`} aria-hidden="true">
          <g transform="rotate(-24 60 60)">
            <rect x="20" y="30" width="80" height="14" rx="3" fill="#e6edf0" stroke="#bac6cc" strokeWidth="1.5" />
            <line x1="20" y1="36" x2="100" y2="36" stroke="#228c58" strokeWidth="3" />
            <ellipse cx="20" cy="37" rx="5" ry="7" fill="#3a4c44" stroke="#e6edf0" strokeWidth="2" />
            <rect x="14" y="52" width="86" height="15" rx="3" fill="#f3f7f8" stroke="#bcc7cd" strokeWidth="1.5" />
            <line x1="14" y1="59" x2="100" y2="59" stroke="#269e63" strokeWidth="3.5" />
            <ellipse cx="14" cy="59.5" rx="5.5" ry="7.5" fill="#2d3b35" stroke="#f3f7f8" strokeWidth="2" />
            <rect x="24" y="75" width="82" height="14" rx="3" fill="#dde6ea" stroke="#aebcc4" strokeWidth="1.5" />
            <line x1="24" y1="81" x2="106" y2="81" stroke="#1f8050" strokeWidth="3" />
            <ellipse cx="24" cy="82" rx="5" ry="7" fill="#2d3b35" stroke="#dde6ea" strokeWidth="2" />
          </g>
        </svg>
      );

    // 8: Silikon
    case 8:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <path d="M55 12 H65 L68 38 H52 Z" fill="#f5f8fa" stroke="#cbd5db" strokeWidth="2" />
          <rect x="52" y="38" width="16" height="8" rx="2" fill="#299473" />
          <rect x="40" y="45" width="40" height="58" rx="5" fill="#eef3f5" stroke="#c3cfd6" strokeWidth="2" />
          <rect x="40" y="52" width="40" height="36" fill="#2a9475" />
          <rect x="46" y="60" width="22" height="5" rx="2" fill="#d9f2e8" opacity="0.9" />
          <rect x="46" y="69" width="28" height="4" rx="2" fill="#d9f2e8" opacity="0.65" />
          <rect x="46" y="77" width="16" height="4" rx="2" fill="#d9f2e8" opacity="0.65" />
          <rect x="38" y="100" width="44" height="6" rx="2" fill="#9fb0b8" />
          <circle cx="60" cy="8" r="4" fill="#ffffff" opacity="0.9" className="anim-pulse-soft" />
        </svg>
      );

    // 9: Samorez
    case 9:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <g className="anim-screws-bob">
            <rect x="44" y="20" width="5" height="34" fill="#aebcc4" transform="rotate(-12 46 37)" />
            <rect x="39" y="18" width="13" height="4" rx="1.5" fill="#7d8f99" transform="rotate(-12 46 20)" />
            <rect x="58" y="14" width="5.5" height="38" fill="#c7d3da" />
            <rect x="53" y="13" width="15" height="4.5" rx="1.5" fill="#82949e" />
            <rect x="74" y="21" width="5" height="34" fill="#9fb0b8" transform="rotate(14 76 38)" />
            <rect x="70" y="19" width="13" height="4" rx="1.5" fill="#6f8089" transform="rotate(14 76 21)" />
          </g>
          <path d="M26 42 L94 42 L88 100 L32 100 Z" fill="#2e67b8" stroke="#1e4985" strokeWidth="2.5" />
          <path d="M22 42 L34 28 L86 28 L98 42 Z" fill="#4181db" />
          <rect x="41" y="60" width="38" height="20" rx="3" fill="#e8f0f7" />
          <line x1="48" y1="70" x2="72" y2="70" stroke="#2c353d" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="54" y1="65" x2="54" y2="75" stroke="#2c353d" strokeWidth="2.5" />
          <line x1="60" y1="65" x2="60" y2="75" stroke="#2c353d" strokeWidth="2.5" />
          <line x1="66" y1="65" x2="66" y2="75" stroke="#2c353d" strokeWidth="2.5" />
        </svg>
      );

    // 10: Sement M400
    case 10:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <path d="M32 22 Q60 16 88 22 L94 98 Q60 105 26 98 Z" fill="#d9ceb4" stroke="#b4a78b" strokeWidth="2.5" />
          <path d="M32 22 L38 30 H82 L88 22" fill="#c7b99b" />
          <rect x="34" y="42" width="52" height="38" rx="4" fill="#175946" />
          <text x="60" y="69" textAnchor="middle" fill="#f5f0e2" fontFamily="'Archivo Black', sans-serif" fontSize="26">
            M4
          </text>
          <rect x="36" y="88" width="48" height="4" rx="2" fill="#b4a78b" />
        </svg>
      );

    // 11: Emal bo'yoq
    case 11:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <path d="M34 32 Q60 8 86 32" fill="none" stroke="#9aa8b0" strokeWidth="4" />
          <rect x="34" y="34" width="52" height="66" rx="5" fill="#dfe7eb" stroke="#aab8bf" strokeWidth="2.5" />
          <ellipse cx="60" cy="34" rx="26" ry="7" fill="#ed3b2b" stroke="#b9c6cc" strokeWidth="3" />
          <path
            d="M36 37 H84 V52 C80 52 79 44 74 44 C69 44 68 74 63 74 C58 74 58 49 52 49 C47 49 46 66 42 66 C39 66 37 54 36 52 Z"
            fill="#e5392a"
            className="anim-paint-drip"
          />
          <rect x="34" y="92" width="52" height="8" rx="3" fill="#bac6cc" />
        </svg>
      );

    // 12: Bolg'a
    case 12:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg anim-hammer-swing ${className}`} aria-hidden="true">
          <rect x="53" y="42" width="14" height="62" rx="5" fill="#465e4d" stroke="#2c3d31" strokeWidth="2" />
          <rect x="55" y="72" width="10" height="28" rx="3" fill="#2c3631" />
          <path
            d="M30 22 H74 C82 22 89 27 94 37 C86 33 78 32 70 35 H56 L50 39 H30 Z"
            fill="#95a2a8"
            stroke="#68747a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="25" y="21" width="9" height="19" rx="2.5" fill="#b7c3c9" stroke="#68747a" strokeWidth="2" />
        </svg>
      );

    // 13: Ruletka
    case 13:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <g className="anim-tape-pull">
            <rect x="64" y="84" width="38" height="10" rx="2" fill="#d9e0e3" stroke="#9eaab0" strokeWidth="1.5" />
            <rect x="98" y="82" width="5" height="14" rx="1" fill="#3a454a" />
          </g>
          <path d="M26 52 A32 32 0 1 1 88 64 V94 H26 Z" fill="#f5c21b" stroke="#c99a0b" strokeWidth="3" />
          <circle cx="56" cy="56" r="19" fill="#2c353d" />
          <circle cx="56" cy="56" r="15" fill="#f5c21b" />
          <text x="56" y="62" textAnchor="middle" fill="#1c2226" fontFamily="'Archivo Black', sans-serif" fontSize="16">
            15
          </text>
          <rect x="74" y="24" width="12" height="10" rx="3" fill="#2c353d" />
        </svg>
      );

    // 14: Qo'lqop
    case 14:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-float ${className}`} aria-hidden="true">
          <g className="anim-glove-left">
            <path
              d="M20 56 V40a4 4 0 1 1 8 0v12V32a4 4 0 1 1 8 0v20V34a4 4 0 1 1 8 0v18V42a4 4 0 1 1 8 0v32c0 12-7 18-16 18H30c-6 0-10-5-10-12z"
              fill="#f26b21"
            />
            <path d="M20 62 C30 58 44 60 52 64 V78 C52 88 45 96 36 96 H30 C24 96 20 90 20 82 Z" fill="#33434d" />
            <rect x="23" y="88" width="26" height="12" rx="3" fill="#465864" />
          </g>
          <g className="anim-glove-right">
            <path
              d="M66 44a4 4 0 1 1 8 0v10V34a4 4 0 1 1 8 0v20V32a4 4 0 1 1 8 0v22V40a4 4 0 1 1 8 0v34c0 12-7 18-16 18H76c-6 0-10-5-10-12z"
              fill="#f26b21"
            />
            <path d="M66 64 C74 60 88 58 98 62 V82 C98 90 94 96 88 96 H82 C73 96 66 88 66 78 Z" fill="#26333b" />
            <rect x="69" y="88" width="26" height="12" rx="3" fill="#3a4c57" />
          </g>
        </svg>
      );

    // 15: Sement M500
    case 15:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <path d="M32 22 Q60 14 88 22 L95 98 Q60 106 25 98 Z" fill="#cfd6cf" stroke="#9aa89e" strokeWidth="2.5" />
          <rect x="33" y="40" width="54" height="42" rx="5" fill="#0d4a3a" />
          <rect x="33" y="40" width="54" height="8" rx="3" fill="#c6df6b" />
          <text x="60" y="72" textAnchor="middle" fill="#f5f7f0" fontFamily="'Archivo Black', sans-serif" fontSize="25">
            M5
          </text>
          <rect x="36" y="88" width="48" height="4" rx="2" fill="#9aa89e" />
        </svg>
      );

    // 16: Perforator
    case 16:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg anim-drill-vibe ${className}`} aria-hidden="true">
          {/* Drill bit */}
          <rect x="86" y="40" width="26" height="8" rx="2" fill="#b4c2c9" />
          <path d="M90 40 L94 48 M98 40 L102 48 M106 40 L110 48" stroke="#53636c" strokeWidth="2" />
          {/* Chuck */}
          <rect x="74" y="34" width="14" height="20" rx="3" fill="#2c3740" />
          {/* Main motor body */}
          <rect x="26" y="30" width="50" height="28" rx="6" fill="#218c7e" stroke="#165e55" strokeWidth="2" />
          <rect x="34" y="37" width="18" height="12" rx="2" fill="#17383a" />
          {/* Trigger handle */}
          <path d="M32 56 H48 L44 98 H26 Z" fill="#232c33" />
          <rect x="44" y="64" width="8" height="12" rx="2" fill="#e14132" />
          {/* Front grip */}
          <rect x="66" y="54" width="10" height="36" rx="4" fill="#2b3740" />
          {/* Cord */}
          <path d="M30 98 Q18 108 14 96" fill="none" stroke="#1c242b" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    // 17: Bolgarka 125
    case 17:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          {/* Spinning cutting disc */}
          <g className="anim-disc-spin">
            <circle cx="84" cy="60" r="24" fill="#46525c" stroke="#2c353d" strokeWidth="2" />
            <circle cx="84" cy="60" r="19" fill="none" stroke="#f27b2b" strokeWidth="3" strokeDasharray="8 6" />
            <circle cx="84" cy="60" r="6" fill="#cfd8de" />
          </g>
          {/* Guard */}
          <path d="M62 42 A26 26 0 0 1 94 34 L84 60 Z" fill="#28323b" opacity="0.88" />
          {/* Body */}
          <rect x="18" y="46" width="54" height="24" rx="8" fill="#eb7124" stroke="#b34d11" strokeWidth="2" />
          <rect x="26" y="51" width="18" height="14" rx="3" fill="#242e36" />
          <rect x="52" y="24" width="10" height="24" rx="4" fill="#2c363d" />
        </svg>
      );

    // 18: Shurupovyort (cordless drill)
    case 18:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <rect x="84" y="39" width="22" height="5" rx="1.5" fill="#9fb0ba" />
          <rect x="72" y="32" width="15" height="19" rx="3" fill="#242f38" />
          <rect x="28" y="28" width="46" height="27" rx="7" fill="#257ad1" stroke="#185594" strokeWidth="2" />
          <rect x="34" y="33" width="16" height="7" rx="2" fill="#9cd2ff" opacity="0.65" />
          <path d="M44 54 H60 L54 90 H38 Z" fill="#26313a" />
          <rect x="56" y="58" width="7" height="12" rx="2" fill="#f0c82e" />
          {/* Battery pack */}
          <rect x="30" y="88" width="36" height="16" rx="4" fill="#18222a" />
          <rect x="36" y="92" width="24" height="4" rx="1.5" fill="#c6df6b" className="anim-pulse-soft" />
        </svg>
      );

    // 19: Kafel 30×60
    case 19:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-float ${className}`} aria-hidden="true">
          <rect x="30" y="18" width="68" height="78" rx="4" fill="#b7c2c7" />
          <rect x="22" y="24" width="68" height="78" rx="4" fill="#cfd9de" />
          <rect x="14" y="30" width="68" height="78" rx="4" fill="#eef3f5" stroke="#c3ced4" strokeWidth="2" />
          <polygon points="48,42 72,69 48,96 24,69" fill="#1b5946" />
          <polygon points="48,54 61,69 48,84 35,69" fill="#c6df6b" />
        </svg>
      );

    // 20: Gipsokarton
    case 20:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <rect x="36" y="18" width="60" height="84" rx="3" fill="#829e8a" stroke="#5c7563" strokeWidth="2" />
          <rect x="26" y="26" width="60" height="80" rx="3" fill="#a8c2af" stroke="#6f8a77" strokeWidth="2" />
          <line x1="36" y1="44" x2="76" y2="44" stroke="#5d7865" strokeWidth="2.5" strokeDasharray="5 4" />
          <line x1="36" y1="68" x2="76" y2="68" stroke="#5d7865" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="56" y="92" textAnchor="middle" fill="#233829" fontFamily="'Archivo Black', sans-serif" fontSize="13">
            GK-12
          </text>
        </svg>
      );

    // 21: Rotband 30 kg
    case 21:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-a ${className}`} aria-hidden="true">
          <path d="M32 22 Q60 15 88 22 L93 98 Q60 105 27 98 Z" fill="#efe6de" stroke="#c7b5a7" strokeWidth="2.5" />
          <rect x="32" y="42" width="56" height="36" rx="4" fill="#d96338" />
          <text x="60" y="67" textAnchor="middle" fill="#ffffff" fontFamily="'Archivo Black', sans-serif" fontSize="18">
            30KG
          </text>
          <rect x="38" y="85" width="44" height="5" rx="2" fill="#24735e" />
        </svg>
      );

    // 22: Valik to'plam
    case 22:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg anim-roller-roll ${className}`} aria-hidden="true">
          <rect x="26" y="20" width="60" height="26" rx="8" fill="#f27a2e" stroke="#bf5311" strokeWidth="2" />
          <rect x="32" y="24" width="48" height="7" rx="3" fill="#ffad70" opacity="0.65" />
          <path d="M86 33 H96 V58 H58 V70" fill="none" stroke="#8f9ea8" strokeWidth="5" strokeLinejoin="round" />
          <rect x="50" y="68" width="16" height="38" rx="6" fill="#28353f" />
          <rect x="53" y="74" width="10" height="22" rx="3" fill="#c6df6b" opacity="0.7" />
        </svg>
      );

    // 23: Kaska
    case 23:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-bob-b ${className}`} aria-hidden="true">
          <path d="M22 72 A38 38 0 0 1 98 72 Z" fill="#f5c922" stroke="#c99c0a" strokeWidth="2.5" />
          <path d="M52 34 H68 V64 H52 Z" fill="#ffde59" opacity="0.85" />
          <rect x="14" y="70" width="92" height="11" rx="5.5" fill="#e6b215" stroke="#ba8d07" strokeWidth="2" />
          <rect x="36" y="81" width="48" height="6" rx="2" fill="#2c353d" />
          <path d="M36 52 Q46 42 56 46" fill="none" stroke="#fff7c4" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    // 24: Anker bolt
    case 24:
    default:
      return (
        <svg viewBox="0 0 120 120" className={`tool-svg tool-float ${className}`} aria-hidden="true">
          <g transform="rotate(-18 45 60)">
            <rect x="36" y="24" width="14" height="72" rx="2" fill="#a8b7c2" stroke="#5d6f7c" strokeWidth="2" />
            <rect x="30" y="18" width="26" height="10" rx="2" fill="#738594" />
            <rect x="34" y="54" width="18" height="22" rx="2" fill="#d9a12b" />
          </g>
          <g transform="rotate(16 74 60)">
            <rect x="66" y="24" width="14" height="72" rx="2" fill="#c7d3db" stroke="#5d6f7c" strokeWidth="2" />
            <rect x="60" y="18" width="26" height="10" rx="2" fill="#8194a3" />
            <rect x="64" y="54" width="18" height="22" rx="2" fill="#e8b846" />
          </g>
        </svg>
      );
  }
};

export const WarehouseFloorSvg: React.FC = () => (
  <svg viewBox="0 0 1100 220" className="warehouse-svg" aria-hidden="true">
    <g transform="translate(20, 14)" className="tool-bob-a">
      <rect x="0" y="182" width="250" height="14" rx="2" fill="#b38d58" />
      <rect x="12" y="196" width="22" height="10" fill="#82643a" />
      <rect x="114" y="196" width="22" height="10" fill="#82643a" />
      <rect x="216" y="196" width="22" height="10" fill="#82643a" />
      <g transform="translate(65, 0)">
        <path d="M12 10 Q60 0 108 10 L114 92 Q60 100 6 92 Z" fill="#d9ceb4" stroke="#b3a486" strokeWidth="2" />
        <rect x="22" y="28" width="76" height="44" rx="4" fill="#175946" />
        <text x="60" y="60" textAnchor="middle" fill="#f5f0e2" fontFamily="'Archivo Black', sans-serif" fontSize="28">M4</text>
      </g>
      <g transform="translate(8, 86)">
        <path d="M12 10 Q60 0 108 10 L114 92 Q60 100 6 92 Z" fill="#d2c6aa" stroke="#ae9e80" strokeWidth="2" />
        <rect x="22" y="28" width="76" height="44" rx="4" fill="#175946" />
        <text x="60" y="60" textAnchor="middle" fill="#f5f0e2" fontFamily="'Archivo Black', sans-serif" fontSize="28">M4</text>
      </g>
      <g transform="translate(128, 86)">
        <path d="M12 10 Q60 0 108 10 L114 92 Q60 100 6 92 Z" fill="#dfd4bb" stroke="#b3a486" strokeWidth="2" />
        <rect x="22" y="28" width="76" height="44" rx="4" fill="#175946" />
        <text x="60" y="60" textAnchor="middle" fill="#f5f0e2" fontFamily="'Archivo Black', sans-serif" fontSize="28">M4</text>
      </g>
    </g>

    <g transform="translate(310, 20)" className="tool-bob-b">
      <rect x="108" y="0" width="96" height="92" rx="4" fill="#c9ab80" stroke="#9e825a" strokeWidth="2" />
      <rect x="144" y="0" width="24" height="32" fill="#e6cfa8" opacity="0.7" />
      <rect x="0" y="88" width="102" height="104" rx="4" fill="#bfa074" stroke="#947851" strokeWidth="2" />
      <rect x="38" y="88" width="26" height="36" fill="#dec59d" opacity="0.7" />
      <rect x="98" y="88" width="110" height="104" rx="4" fill="#ceb186" stroke="#9e825a" strokeWidth="2" />
      <rect x="140" y="88" width="26" height="36" fill="#e8d2ae" opacity="0.7" />
      <rect x="204" y="88" width="96" height="104" rx="4" fill="#b8986d" stroke="#8f734d" strokeWidth="2" />
      <rect x="240" y="88" width="24" height="34" fill="#d9c099" opacity="0.7" />
    </g>

    <g transform="translate(650, 56)" className="tool-float">
      <rect x="0" y="138" width="190" height="14" rx="2" fill="#b38d58" />
      <rect x="12" y="152" width="20" height="10" fill="#82643a" />
      <rect x="158" y="152" width="20" height="10" fill="#82643a" />
      <rect x="44" y="6" width="126" height="132" rx="3" fill="#b7c2c7" />
      <rect x="30" y="14" width="126" height="124" rx="3" fill="#cfd9de" />
      <rect x="16" y="22" width="126" height="116" rx="3" fill="#eef3f5" stroke="#c3ced4" strokeWidth="2" />
      <polygon points="79,38 118,79 79,120 40,79" fill="#1b5946" />
      <polygon points="79,56 100,79 79,102 58,79" fill="#c6df6b" />
    </g>

    <g transform="translate(880, 74)" className="tool-bob-a">
      <g transform="rotate(-22 90 60)">
        <rect x="14" y="14" width="160" height="18" rx="4" fill="#e6edf0" stroke="#bac6cc" strokeWidth="2" />
        <line x1="14" y1="22" x2="174" y2="22" stroke="#228c58" strokeWidth="4" />
        <ellipse cx="14" cy="23" rx="6" ry="9" fill="#304038" stroke="#e6edf0" strokeWidth="2.5" />
        <rect x="0" y="46" width="168" height="20" rx="4" fill="#f3f7f8" stroke="#bcc7cd" strokeWidth="2" />
        <line x1="0" y1="55" x2="168" y2="55" stroke="#269e63" strokeWidth="4.5" />
        <ellipse cx="0" cy="56" rx="7" ry="10" fill="#2d3b35" stroke="#f3f7f8" strokeWidth="2.5" />
        <rect x="20" y="80" width="162" height="18" rx="4" fill="#dde6ea" stroke="#aebcc4" strokeWidth="2" />
        <line x1="20" y1="88" x2="182" y2="88" stroke="#1f8050" strokeWidth="4" />
        <ellipse cx="20" cy="89" rx="6" ry="9" fill="#2d3b35" stroke="#dde6ea" strokeWidth="2.5" />
      </g>
    </g>
  </svg>
);
