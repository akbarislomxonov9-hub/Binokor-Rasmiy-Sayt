import React from 'react';

export type LogoPreset = 'classic' | 'blue' | 'gold' | 'minimal';

interface LogoProps {
  size?: number;
  dark?: boolean;
  preset?: LogoPreset;
  customLogoUrl?: string;
  className?: string;
}

/**
 * Distinctive architectural logo mark for BINOKOR.
 * Supports admin-selected presets and uploaded custom brand logo images.
 */
export const BinokorLogoMark: React.FC<LogoProps> = ({
  size = 36,
  dark = false,
  preset = 'classic',
  customLogoUrl,
  className = '',
}) => {
  if (customLogoUrl && /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(customLogoUrl)) {
    return (
      <img
        src={customLogoUrl}
        alt="Binokor logo"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`rounded-xl object-cover shadow-sm ${className}`}
      />
    );
  }

  let bg = dark ? '#d8bc95' : '#122d4c';
  let primary = dark ? '#122d4c' : '#d8bc95';
  let secondary = dark ? '#1e4d82' : '#fffdf8';

  if (preset === 'blue') {
    bg = dark ? '#fffdf8' : '#1e4d82';
    primary = dark ? '#122d4c' : '#f3dfc2';
    secondary = dark ? '#2a6bb0' : '#ffffff';
  } else if (preset === 'gold') {
    bg = dark ? '#122d4c' : '#b88952';
    primary = dark ? '#ebd7b8' : '#122d4c';
    secondary = dark ? '#d8bc95' : '#fffdf8';
  } else if (preset === 'minimal') {
    bg = dark ? '#fffdf8' : '#1b2c3f';
    primary = dark ? '#1b2c3f' : '#d8bc95';
    secondary = dark ? '#8d6e47' : '#f5ece0';
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill={bg} />
      <rect x="11" y="10" width="7" height="28" rx="2" fill={secondary} />
      <path d="M18 10H28.5C32.6421 10 36 13.134 36 17C36 20.866 32.6421 24 28.5 24H18V10Z" fill={primary} />
      <rect x="21" y="14.5" width="7.5" height="5" rx="1.5" fill={bg} />
      <path d="M18 24H30.5C34.6421 24 38 27.134 38 31C38 34.866 34.6421 38 30.5 38H18V24Z" fill={secondary} />
      <rect x="21" y="28.5" width="9" height="5" rx="1.5" fill={bg} />
      <circle cx="38.5" cy="9.5" r="2.5" fill={primary} />
    </svg>
  );
};
