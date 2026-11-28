import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DISPLAY } from '../theme';

type Props = {
  text: string;
  size?: number;
  color?: string;
  /** frames between consecutive glyphs */
  stagger?: number;
  /** delay before the first glyph */
  delay?: number;
  weight?: number;
  italic?: boolean;
  tracking?: number;
  config?: { damping?: number; mass?: number; stiffness?: number };
  renderGlyph?: (char: string, index: number) => React.ReactNode;
  style?: React.CSSProperties;
};

/**
 * Splits a word into individually animated glyphs. The reference never fades a
 * whole word in — letters arrive one by one with a hard spring, so this is the
 * workhorse for every beat.
 */
export const SplitText: React.FC<Props> = ({
  text,
  size = 200,
  color = '#101010',
  stagger = 1.4,
  delay = 0,
  weight = 900,
  italic = true,
  tracking = -0.045,
  config = { damping: 200, mass: 0.4, stiffness: 260 },
  renderGlyph,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'center',
        fontFamily: DISPLAY,
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        letterSpacing: `${tracking}em`,
        color,
        lineHeight: 0.86,
        ...style,
      }}
    >
      {text.split('').map((char, i) => {
        const p = spring({
          frame: frame - delay - i * stagger,
          fps,
          config,
        });
        const custom = renderGlyph ? renderGlyph(char, i) : char;
        return (
          <span
            key={`${char}-${i}`}
            style={{
              display: 'inline-block',
              transform: `translateY(${(1 - p) * size * 0.42}px) scale(${0.86 + 0.14 * p})`,
              opacity: Math.min(1, p * 1.8),
              filter: `blur(${(1 - p) * 10}px)`,
              whiteSpace: 'pre',
            }}
          >
            {custom}
          </span>
        );
      })}
    </div>
  );
};
