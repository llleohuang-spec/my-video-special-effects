import React from "react";
import { theme } from "../theme";

export type LeaderProps = {
  /** 引线指向的对象点（屏幕坐标） */
  x: number;
  y: number;
  /** 文字锚点（屏幕坐标） */
  tx: number;
  ty: number;
  text: string;
  /** 0–1，由调用方按帧计算，组件本身不读取时钟 */
  p?: number;
  color?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: number;
  anchor?: "start" | "end" | "middle";
  elbow?: [number, number];
};

/** 不读取 useCurrentFrame 的引线标注：方便在无 Sequence 的世界层使用。 */
export const Leader: React.FC<LeaderProps> = ({
  x,
  y,
  tx,
  ty,
  text,
  p = 1,
  color = theme.palette.ink,
  textColor = theme.palette.ink,
  fontSize = theme.type.label,
  fontWeight = 500,
  anchor = "start",
  elbow,
}) => {
  const midX = elbow?.[0] ?? tx;
  const midY = elbow?.[1] ?? ty;
  const d = `M ${x} ${y} L ${midX} ${midY} L ${tx} ${ty}`;
  const textX = anchor === "middle" ? tx : tx + (anchor === "start" ? 12 : -12);

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        pathLength={1}
        strokeDasharray={`${Math.min(1, Math.max(0, p))} 1`}
      />
      <circle cx={x} cy={y} r={4 + 3 * (1 - p)} fill={color} opacity={p} />
      <text
        x={textX}
        y={ty - 6}
        textAnchor={anchor === "middle" ? "middle" : anchor}
        fill={textColor}
        fontFamily={theme.fonts.sans}
        fontSize={fontSize}
        fontWeight={fontWeight}
        opacity={p}
      >
        {text}
      </text>
    </g>
  );
};
