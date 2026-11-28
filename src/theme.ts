/**
 * Global design tokens extracted from the reference recording.
 *
 * The reference is a 18s kinetic-typography montage on a near-white canvas:
 * paper-grey (#F2F2F0) and pure white alternate per beat, everything is set in a
 * heavy, tightly-tracked grotesk with an italic slant, and a single electric
 * blue is used as the only chromatic accent.
 */

export const COLORS = {
  paper: '#F2F2F0',
  white: '#FFFFFF',
  ink: '#101010',
  inkSoft: '#8E8E8A',
  ghost: '#D6D6D2',
  accent: '#2F5BFF',
  accentSoft: '#DDE4FF',
} as const;

/** Heavy grotesk stack; falls back to system faces that ship with Windows/macOS. */
export const DISPLAY =
  '"Helvetica Neue", "Inter", "Segoe UI", Arial, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

export const MONO = '"SF Mono", "Cascadia Mono", Consolas, monospace';

/** Frame budget: 18s @ 30fps. */
export const FPS = 30;
export const DURATION = 540;

/** Beat map — each scene owns a slice of the 540 frame timeline. */
export const BEATS = [
  { id: 'i', from: 0, duration: 60 },
  { id: 'focus', from: 60, duration: 60 },
  { id: 'anything-diagonal', from: 120, duration: 55 },
  { id: 'spiral', from: 175, duration: 70 },
  { id: 'anything-big', from: 245, duration: 55 },
  { id: 'korean', from: 300, duration: 60 },
  { id: 'folder', from: 360, duration: 60 },
  { id: 'focus-on', from: 420, duration: 60 },
  { id: 'outro', from: 480, duration: 60 },
] as const;

/** Snappy spring used for entrances — the reference cuts are very hard. */
export const SNAP = { damping: 200, mass: 0.5, stiffness: 210 } as const;
export const SOFT = { damping: 200, mass: 1.1, stiffness: 90 } as const;
export const BOUNCE = { damping: 9, mass: 0.6, stiffness: 160 } as const;

export const track = (em: number) => ({ letterSpacing: `${em}em` });
