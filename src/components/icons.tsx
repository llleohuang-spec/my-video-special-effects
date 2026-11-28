import React from 'react';
import { COLORS } from '../theme';

/**
 * A metallic disk. In the reference this little puck sits inline with the
 * headline and replaces a letter's counter, so it is drawn rather than typed.
 */
export const Disk: React.FC<{ size?: number; spin?: number }> = ({
  size = 120,
  spin = 0,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    style={{ transform: `rotate(${spin}deg)`, display: 'block' }}
  >
    <defs>
      <linearGradient id="diskFace" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#E4E4E1" />
        <stop offset="100%" stopColor="#B9B9B4" />
      </linearGradient>
    </defs>
    <ellipse cx="50" cy="50" rx="46" ry="46" fill="url(#diskFace)" stroke="#1A1A1A" strokeWidth="4" />
    <ellipse cx="50" cy="50" rx="10" ry="10" fill={COLORS.ink} />
    <ellipse cx="34" cy="32" rx="12" ry="7" fill="#FFFFFF" opacity="0.75" />
  </svg>
);

/** Hand-drawn feel magnifier — the "f" of focus is often swapped for this. */
export const Magnifier: React.FC<{ size?: number; stroke?: string }> = ({
  size = 120,
  stroke = COLORS.ink,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <circle cx="42" cy="42" r="28" fill="none" stroke={stroke} strokeWidth="9" />
    <line x1="63" y1="63" x2="88" y2="88" stroke={stroke} strokeWidth="12" strokeLinecap="round" />
    <circle cx="42" cy="42" r="19" fill="#FFFFFF" opacity="0.45" />
  </svg>
);

/** Tab / keycap used as the counter of the Korean glyph block. */
export const KeyCap: React.FC<{ size?: number; label?: string }> = ({ size = 84, label }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <rect x="8" y="20" width="84" height="60" rx="12" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="6" />
    <rect x="18" y="48" width="64" height="20" rx="6" fill="#EFEFEC" stroke={COLORS.ink} strokeWidth="4" />
    {label ? (
      <text x="50" y="62" textAnchor="middle" fontSize="16" fill={COLORS.ink} fontWeight="700">
        {label}
      </text>
    ) : null}
  </svg>
);

/** Flat blue folder, echoing the accent used in the folder beat. */
export const Folder: React.FC<{ size?: number; color?: string }> = ({
  size = 220,
  color = COLORS.accent,
}) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 100 78" style={{ display: 'block' }}>
    <path
      d="M4 16a8 8 0 0 1 8-8h26l8 9h42a8 8 0 0 1 8 8v9H4V16Z"
      fill={color}
      opacity="0.55"
    />
    <rect x="4" y="26" width="92" height="46" rx="7" fill={color} />
  </svg>
);
