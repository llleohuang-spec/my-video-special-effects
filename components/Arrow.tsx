import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type ArrowProps = {
  from: [number, number];
  to: [number, number];
  startFrame?: number;
  durationInFrames?: number;
  color?: string;
  width?: number;
  /** 曲率，0 为直线 */
  bend?: number;
  headSize?: number;
  label?: string;
  labelOffset?: number;
};

/** 带箭头头部的方向指示，支持曲线与逐段绘制。 */
export const Arrow: React.FC<ArrowProps> = ({
  from,
  to,
  startFrame = 0,
  durationInFrames = 24,
  color = theme.palette.accent,
  width = 4,
  bend = 0,
  headSize = 14,
  label,
  labelOffset = 18,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;

  // 箭头方向：二次贝塞尔末端切线
  const angle = Math.atan2(y2 - my, x2 - mx);
  const ax = x2;
  const ay = y2;
  const hx1 = ax - Math.cos(angle - 0.45) * headSize;
  const hy1 = ay - Math.sin(angle - 0.45) * headSize;
  const hx2 = ax - Math.cos(angle + 0.45) * headSize;
  const hy2 = ay - Math.sin(angle + 0.45) * headSize;

  const labelX = mx + Math.cos(angle - Math.PI / 2) * labelOffset;
  const labelY = my + Math.sin(angle - Math.PI / 2) * labelOffset;

  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      <g opacity={interpolate(p, [0.75, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        <path d={`M ${hx1} ${hy1} L ${ax} ${ay} L ${hx2} ${hy2}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {label ? (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          fill={color}
          fontFamily={theme.fonts.sans}
          fontSize={20}
          fontWeight={500}
          opacity={p}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};
