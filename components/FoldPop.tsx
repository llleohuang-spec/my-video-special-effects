import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type FoldPopPanel = {
  label: string;
  /** 可选强调色，默认取 theme.palette.accent */
  color?: string;
};

export type FoldPopProps = {
  panels: FoldPopPanel[];
  /** accordion = 手风琴沿竖向折线展开；standee = 纸片绕底边立起 */
  mode?: "accordion" | "standee";
  /** 折叠角度（度），accordion 默认 52 */
  foldAngle?: number;
  startFrame?: number;
  /** 相邻两片展开的帧间隔 */
  stagger?: number;
  /** 每片展开占用的帧数 */
  framesPerPanel?: number;
  panelWidth?: number;
  panelHeight?: number;
  perspective?: number;
  paperColor?: string;
  inkColor?: string;
  style?: React.CSSProperties;
};

/**
 * 折叠弹出：手风琴沿折线依次展开，或纸片绕底边立起。
 *
 * 复刻自 popup-book-constraints src/scene.js 的 chain(alpha) 与 rise()：
 * 手风琴不是整块张开，而是每片绕公共折边旋转 ±angle，
 * 位置由前一片的投影宽度累加（x += w·cos θ），所以折得越深、展开越短。
 * 两种模式共用同一套 stagger 节奏，只是旋转轴不同（Y 轴 / X 轴）。
 */
export const FoldPop: React.FC<FoldPopProps> = ({
  panels,
  mode = "accordion",
  foldAngle = 52,
  startFrame = 0,
  stagger = 8,
  framesPerPanel = 16,
  panelWidth = 240,
  panelHeight = 420,
  perspective = 1700,
  paperColor = theme.palette.background,
  inkColor = theme.palette.ink,
  style,
}) => {
  const frame = useCurrentFrame();

  const unfoldOf = (i: number) => {
    const t0 = startFrame + i * stagger;
    return interpolate(frame, [t0, t0 + framesPerPanel], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.35)),
    });
  };

  const list = panels.map((p, i) => ({ ...p, u: unfoldOf(i) }));

  // 手风琴：逐片累加投影宽度，算出每片在展开方向上的起点
  let cursor = 0;
  const chain = list.map((p, i) => {
    const sign = i % 2 === 0 ? 1 : -1;
    const ang = sign * foldAngle * (1 - p.u);
    const rad = (ang * Math.PI) / 180;
    const x = cursor;
    cursor += panelWidth * Math.cos(rad);
    return { ...p, x, ang };
  });

  const totalW = Math.max(panelWidth, cursor);
  const stageW = mode === "accordion" ? totalW : panels.length * panelWidth;

  return (
    <AbsoluteFill style={{ background: theme.palette.ink, ...style }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ perspective: `${perspective}px`, perspectiveOrigin: "50% 45%" }}>
          <div
            style={{
              width: stageW,
              height: panelHeight,
              position: "relative",
              transformStyle: "preserve-3d",
              transform: mode === "standee" ? "rotateX(18deg)" : undefined,
            }}
          >
            {chain.map((p, i) => {
              const isActive = p.u > 0.004;
              return (
                <div
                  key={p.label}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: mode === "accordion" ? p.x : i * panelWidth,
                    width: panelWidth,
                    height: panelHeight,
                    transformStyle: "preserve-3d",
                    transformOrigin: mode === "accordion" ? (i % 2 === 0 ? "left center" : "right center") : "bottom center",
                    transform:
                      mode === "accordion"
                        ? `rotateY(${p.ang}deg) translateZ(${isActive ? 1 : 0}px)`
                        : `rotateX(${-90 * (1 - p.u)}deg) translateZ(${i * 2}px)`,
                    opacity: mode === "standee" && !isActive ? 0 : 1,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: `linear-gradient(180deg, ${theme.palette.surface}, ${paperColor})`,
                      border: `2px solid ${theme.palette.line}`,
                      borderLeft: `6px solid ${p.color ?? theme.palette.accent}`,
                      boxShadow: "0 16px 34px -16px rgba(0,0,0,0.55)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      padding: 22,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: theme.fonts.mono,
                        fontSize: 18,
                        letterSpacing: 3,
                        color: theme.palette.muted,
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      style={{
                        fontFamily: theme.fonts.serif,
                        fontSize: 34,
                        fontWeight: 900,
                        lineHeight: 1.25,
                        color: inkColor,
                        writingMode: mode === "accordion" ? "vertical-rl" : "horizontal-tb",
                        alignSelf: mode === "accordion" ? "flex-end" : "flex-start",
                      }}
                    >
                      {p.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 54,
          textAlign: "center",
          fontFamily: theme.fonts.mono,
          fontSize: 20,
          letterSpacing: 4,
          color: theme.palette.muted,
        }}
      >
        {`${mode.toUpperCase()} · ${panels.length} PANELS · ${foldAngle}°`}
      </div>
    </AbsoluteFill>
  );
};
