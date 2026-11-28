import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type MorphShapeProps = {
  /** 起始顶点（闭合多边形，点数需一致） */
  from: [number, number][];
  to: [number, number][];
  startFrame?: number;
  durationInFrames?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
};

/** 顶点插值的图形变形（正方形→圆形→三角形等）。 */
export const MorphShape: React.FC<MorphShapeProps> = ({
  from,
  to,
  startFrame = 0,
  durationInFrames = 40,
  fill = "none",
  stroke = "none",
  strokeWidth = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const count = Math.min(from.length, to.length);
  const points: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = from[i][0] + (to[i][0] - from[i][0]) * p;
    const y = from[i][1] + (to[i][1] - from[i][1]) * p;
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return <polygon points={points.join(" ")} fill={fill} stroke={stroke} strokeWidth={strokeWidth} opacity={opacity} />;
};

export const circlePoints = (cx: number, cy: number, r: number, segments = 24): [number, number][] =>
  Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });

export const polygonPoints = (cx: number, cy: number, r: number, sides: number): [number, number][] =>
  Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });

export const squarePoints = (cx: number, cy: number, size: number, segments = 24): [number, number][] => {
  // 与 circlePoints 点数一致的方形采样，便于变形
  const half = size / 2;
  return Array.from({ length: segments }, (_, i) => {
    const t = i / segments;
    const side = Math.floor(t * 4);
    const local = t * 4 - side;
    const x = side === 0 ? -half + local * size : side === 1 ? half : side === 2 ? half - local * size : -half;
    const y = side === 0 ? -half : side === 1 ? -half + local * size : side === 2 ? half : half - local * size;
    return [cx + x, cy + y] as [number, number];
  });
};
