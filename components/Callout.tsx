import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type CalloutProps = {
  /** 指向的目标点（画面坐标） */
  x: number;
  y: number;
  /** 文字锚点（画面坐标） */
  tx: number;
  ty: number;
  text: string;
  startFrame?: number;
  durationInFrames?: number;
  color?: string;
  textColor?: string;
  fontSize?: number;
  /** 引线拐点，可省略 */
  elbow?: [number, number];
  side?: "left" | "right";
};

/**
 * 画面内标注：引线 + 端点 + 文字，跟随目标物体。
 * 用于零件名称、参数、原理说明。
 */
export const Callout: React.FC<CalloutProps> = ({
  x,
  y,
  tx,
  ty,
  text,
  startFrame = 0,
  durationInFrames = 24,
  color = theme.palette.accent,
  textColor = theme.palette.ink,
  fontSize = theme.type.label,
  elbow,
  side = "right",
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textP = interpolate(frame, [startFrame + durationInFrames * 0.5, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const midX = elbow ? elbow[0] : tx;
  const midY = elbow ? elbow[1] : ty;
  const path = `M ${x} ${y} L ${midX} ${midY} L ${tx} ${ty}`;

  return (
    <g opacity={1}>
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={2}
        pathLength={1}
        strokeDasharray={`${p} 1`}
      />
      <circle cx={x} cy={y} r={5 + 4 * (1 - p)} fill={color} opacity={p} />
      <g opacity={textP}>
        <text
          x={tx + (side === "right" ? 14 : -14)}
          y={ty + fontSize * 0.35}
          textAnchor={side === "right" ? "start" : "end"}
          fill={textColor}
          fontFamily={theme.fonts.sans}
          fontSize={fontSize}
          fontWeight={500}
        >
          {text}
        </text>
      </g>
    </g>
  );
};
