import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type MetricBarProps = {
  x: number;
  y: number;
  width: number;
  label: string;
  /** 当前值（会随帧变化） */
  value: number;
  max: number;
  color: string;
  startFrame?: number;
  durationInFrames?: number;
  opacity?: number;
  /** 是否作为当前强调项 */
  active?: boolean;
};

/** 画面内读数条：轨道 + 随帧增长/收缩的填充 + 标签。所有变化由帧驱动。 */
export const MetricBar: React.FC<MetricBarProps> = ({
  x,
  y,
  width,
  label,
  value,
  max,
  color,
  startFrame = 0,
  durationInFrames = 30,
  opacity = 1,
  active = false,
}) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ratio = Math.max(0, Math.min(1, value / max));
  const barWidth = width * ratio * reveal;
  const labelColor = active ? theme.palette.ink : theme.palette.muted;

  return (
    <g opacity={opacity * reveal}>
      <line x1={x} y1={y} x2={x + width} y2={y} stroke={theme.palette.line} strokeWidth={2} />
      <rect x={x} y={y - 7} width={barWidth} height={14} fill={color} opacity={active ? 0.95 : 0.55} />
      <text
        x={x}
        y={y - 18}
        fill={labelColor}
        fontFamily={theme.fonts.sans}
        fontSize={theme.type.label}
        fontWeight={active ? 700 : 500}
      >
        {label}
      </text>
      <text
        x={x + width}
        y={y - 18}
        textAnchor="end"
        fill={labelColor}
        fontFamily={theme.fonts.mono}
        fontSize={theme.type.label}
        fontWeight={active ? 700 : 500}
      >
        {value.toFixed(3)}
      </text>
    </g>
  );
};
