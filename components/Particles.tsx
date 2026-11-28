import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

/** 确定性伪随机（mulberry32） */
export const seededRandom = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type ParticlesProps = {
  count?: number;
  seed?: number;
  width: number;
  height: number;
  color?: string;
  size?: number;
  speed?: number;
  /** 运动方向（弧度） */
  direction?: number;
  spread?: number;
  opacity?: number;
  /** 粒子形状 */
  shape?: "circle" | "square";
};

/** 粒子场。全部由帧与种子决定，可重复渲染。 */
export const Particles: React.FC<ParticlesProps> = ({
  count = 60,
  seed = 1,
  width,
  height,
  color = theme.palette.ink,
  size = 3,
  speed = 1.2,
  direction = -Math.PI / 2,
  spread = 0.6,
  opacity = 0.5,
  shape = "circle",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const rand = seededRandom(seed);
  const t = frame / fps;

  const items = Array.from({ length: count }, (_, i) => {
    const x0 = rand() * width;
    const y0 = rand() * height;
    const sp = speed * (0.4 + rand() * 1.2);
    const dir = direction + (rand() - 0.5) * spread;
    const phase = rand() * Math.PI * 2;
    const x = (x0 + Math.cos(dir) * sp * t * 60 + Math.sin(phase + t * 0.8) * 8) % width;
    const y = (y0 + Math.sin(dir) * sp * t * 60) % height;
    const r = size * (0.5 + rand());
    const o = opacity * (0.35 + rand() * 0.65);
    return { x: (x + width) % width, y: (y + height) % height, r, o, i };
  });

  return (
    <g>
      {items.map((p) =>
        shape === "circle" ? (
          <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill={color} opacity={p.o} />
        ) : (
          <rect key={p.i} x={p.x} y={p.y} width={p.r * 2} height={p.r * 2} fill={color} opacity={p.o} />
        ),
      )}
    </g>
  );
};
