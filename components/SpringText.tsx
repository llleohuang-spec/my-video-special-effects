import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type SpringTextProps = {
  text: string;
  startFrame?: number;
  /** 相邻字符间隔帧 */
  stagger?: number;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  italic?: boolean;
  /** 字距，单位 em，负值为紧排 */
  letterSpacing?: number;
  fontFamily?: string;
  align?: "flex-start" | "center" | "flex-end";
  /** 入场上移距离相对字号的比例 */
  riseRatio?: number;
  /** 入场失焦模糊上限（px） */
  blur?: number;
  /** 弹簧刚度，越大越硬 */
  stiffness?: number;
  style?: React.CSSProperties;
};

/**
 * 弹簧逐字入场：每个字符独立做 位移 + 缩放 + 模糊。
 *
 * 复刻自 FocusKinetic 的 SplitText。与 AnimatedText 的区别：
 * 本组件带失焦模糊与更硬的弹簧，适合快节奏开场与关键词重击。
 */
export const SpringText: React.FC<SpringTextProps> = ({
  text,
  startFrame = 0,
  stagger = 1.4,
  fontSize = theme.type.title,
  color = theme.palette.ink,
  fontWeight = 900,
  italic = false,
  letterSpacing = -0.045,
  fontFamily = theme.fonts.sans,
  align = "center",
  riseRatio = 0.42,
  blur = 10,
  stiffness = 260,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = text.split("");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: align,
        fontFamily,
        fontSize,
        fontWeight,
        fontStyle: italic ? "italic" : "normal",
        letterSpacing: `${letterSpacing}em`,
        color,
        lineHeight: 0.9,
        ...style,
      }}
    >
      {chars.map((char, i) => {
        const p = spring({
          frame: frame - startFrame - i * stagger,
          fps,
          config: { damping: 200, mass: 0.4, stiffness },
        });
        return (
          <span
            key={`${char}-${i}`}
            style={{
              display: "inline-block",
              transform: `translateY(${(1 - p) * fontSize * riseRatio}px) scale(${0.86 + 0.14 * p})`,
              opacity: Math.min(1, p * 1.8),
              filter: `blur(${((1 - p) * blur).toFixed(2)}px)`,
              whiteSpace: "pre",
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
};
