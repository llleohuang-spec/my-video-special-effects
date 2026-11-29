import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

// ---------- 确定性随机（与 popup-book-constraints src/handmade.js 完全一致） ----------
function h32(n: number) {
  n |= 0;
  n ^= n >>> 16;
  n = Math.imul(n, 0x7feb352d);
  n ^= n >>> 15;
  n = Math.imul(n, 0x846ca68b);
  n ^= n >>> 16;
  return n >>> 0;
}
export function rnd(...keys: number[]) {
  let h = 0x9e3779b1;
  for (const k of keys) h = h32(h ^ Math.imul((k | 0) + 0x632be5ab, 0x85ebca6b));
  return h / 4294967296;
}
export const srnd = (...keys: number[]) => rnd(...keys) * 2 - 1;

/** 一拍二/逐帧的“不规则握持”节奏表（1 秒 = 24 单位） */
const CADENCES: Record<number, number[]> = {
  6: [4, 4, 5, 3, 4, 4],
  8: [3, 3, 4, 2, 3, 4, 3, 2],
  12: [2, 2, 3, 1, 2, 2, 2, 3, 1, 2, 2, 2],
  24: new Array(24).fill(1),
};

/**
 * 把连续时间量化成「实际被拍摄的那一帧」。
 * 返回 held = 全局握持帧号（用于抖动/颗粒种子），t = 这一帧被拍下时的秒数。
 */
export function heldFrame(tSec: number, cadence: 6 | 8 | 12 | 24 = 12) {
  const holds = CADENCES[cadence] ?? CADENCES[12];
  const u = 1 / 24;
  const cycle = Math.floor(tSec);
  const rem = tSec - cycle;
  let acc = 0;
  for (let i = 0; i < holds.length; i++) {
    const end = (acc + holds[i]) * u;
    if (rem < end - 1e-9) return { held: cycle * holds.length + i, t: cycle + acc * u };
    acc += holds[i];
  }
  return { held: cycle * holds.length + holds.length - 1, t: cycle + (acc - holds[holds.length - 1]) * u };
}

export type StopMotionProps = {
  children: React.ReactNode;
  /** TIME：握持节奏，8 / 12（一拍二）/ 24（逐帧） */
  cadence?: 6 | 8 | 12 | 24;
  /** SPACE：逐帧手放位移（0–2） */
  jitter?: number;
  /** FORM：边缘沸腾（0–2，SVG 位移贴图） */
  boil?: number;
  /** MATTER：纸纹颗粒（0–2） */
  grain?: number;
  /** LIGHT：曝光闪烁（0–2） */
  flicker?: number;
  /** 暗角（0–1） */
  vignette?: number;
  /** 种子偏移，同页多个定格层用不同值 */
  seed?: number;
  style?: React.CSSProperties;
};

/**
 * 定格质感层：把任何 Remotion 内容包成“手工拍摄”的质感。
 *
 * 复刻自 popup-book-constraints src/handmade.js 的 GLOBAL HANDMAKE 五维：
 * TIME（不规则握持）/ SPACE（逐帧手放抖动）/ FORM（边缘沸腾）/
 * MATTER（颗粒）/ LIGHT（曝光闪烁）。
 * 全部用帧号做种子，同帧两次渲染结果完全一致，可重复。
 */
export const StopMotion: React.FC<StopMotionProps> = ({
  children,
  cadence = 12,
  jitter = 1,
  boil = 1,
  grain = 1,
  flicker = 1,
  vignette = 0.5,
  seed = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { held } = heldFrame(frame / fps, cadence);
  const uid = React.useId().replace(/[:]/g, "");

  const dx = srnd(held + seed, 1) * jitter * 1.6;
  const dy = srnd(held + seed, 2) * jitter * 1.2;
  const rot = srnd(held + seed, 3) * jitter * 0.045;
  const exposure = 1 + srnd(held + seed, 972) * 0.014 * flicker;
  const boilScale = boil * 1.4;

  return (
    <AbsoluteFill style={{ background: theme.palette.ink, ...style }}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(1.008)`,
          filter: boil > 0 ? `url(#sm-boil-${uid}) brightness(${exposure.toFixed(3)})` : `brightness(${exposure.toFixed(3)})`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* MATTER：纸纹颗粒 */}
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter id={`sm-boil-${uid}`} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={held % 997} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={boilScale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {grain > 0 && (
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "overlay", opacity: 0.16 * grain }}
          aria-hidden
        >
          <filter id={`sm-grain-${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={held % 1013} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#sm-grain-${uid})`} />
        </svg>
      )}

      {vignette > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `radial-gradient(ellipse at 50% 45%, transparent 42%, rgba(0,0,0,${0.85 * vignette}) 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
