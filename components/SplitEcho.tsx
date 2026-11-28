import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type SplitEchoProps = {
  text: string;
  startFrame?: number;
  stagger?: number;
  fontSize?: number;
  color?: string;
  /** 重影颜色（建议用 theme.palette.ghost） */
  echoColor?: string;
  /** 重影偏移（px） */
  offsetX?: number;
  offsetY?: number;
  /** 主字与重影的分离角度（度） */
  tilt?: number;
  fontWeight?: number;
  italic?: boolean;
  letterSpacing?: number;
  style?: React.CSSProperties;
};

/**
 * 错位重影字：主字与一层浅色重影沿相反方向分离，形成「撕裂/分层」的空间感。
 *
 * 复刻自 FocusKinetic 的 anything 场景（ghost 副本 + 主体分别位移）。
 * 适合强调词重击、章节标题、故障（glitch）风格转场。
 * 两层都由同一弹簧驱动，方向相反，确定性渲染。
 */
export const SplitEcho: React.FC<SplitEchoProps> = ({
  text,
  startFrame = 0,
  stagger = 2,
  fontSize = theme.type.hero,
  color = theme.palette.ink,
  echoColor = theme.palette.line,
  offsetX = 26,
  offsetY = 14,
  tilt = 4,
  fontWeight = 900,
  italic = false,
  letterSpacing = -0.05,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const render = (kind: "echo" | "main") =>
    text.split("").map((char, i) => {
      const p = spring({
        frame: frame - startFrame - i * stagger,
        fps,
        config: { damping: 200, mass: 0.45, stiffness: 240 },
      });
      const dir = kind === "echo" ? -1 : 1;
      return (
        <span
          key={`${kind}-${char}-${i}`}
          style={{
            display: "inline-block",
            transform: `translate(${dir * (1 - p) * offsetX}px, ${dir * (1 - p) * offsetY}px) rotate(${dir * (1 - p) * tilt}deg)`,
            opacity: kind === "echo" ? 0.7 * p : Math.min(1, p * 2),
            fontFamily: theme.fonts.sans,
            fontSize,
            fontWeight,
            fontStyle: italic ? "italic" : "normal",
            letterSpacing: `${letterSpacing}em`,
            color: kind === "echo" ? echoColor : color,
            lineHeight: 1,
            whiteSpace: "pre",
          }}
        >
          {char}
        </span>
      );
    });

  return (
    <div style={{ position: "relative", display: "inline-flex", ...style }}>
      <div style={{ display: "flex" }}>{render("echo")}</div>
      <div style={{ position: "absolute", left: 0, top: 0, display: "flex" }}>{render("main")}</div>
    </div>
  );
};
