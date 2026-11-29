import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type PageTurnProps = {
  /** 页码标签，至少 2 页（第一页是起始页） */
  pages: string[];
  startFrame?: number;
  /** 每翻一页占用的帧数 */
  framesPerPage?: number;
  /** 翻页方向：rtl = 右往左（中文书），ltr = 左往右 */
  direction?: "rtl" | "ltr";
  /** 翻页时的抬升高度（px） */
  lift?: number;
  /** 阴影强度 0–1 */
  shadow?: number;
  /** 落页回弹幅度（px） */
  landBounce?: number;
  perspective?: number;
  width?: number;
  height?: number;
  paperColor?: string;
  inkColor?: string;
  accentColor?: string;
  style?: React.CSSProperties;
};

/**
 * 纸张翻页：纸页绕书脊翻转 180°，带抬升、投影与落页回弹。
 *
 * 复刻自 popup-book-constraints src/scene.js 的 pagePos / pageTilt 轨道：
 * 翻页不是匀速旋转，而是「抬起 → 划过 → 落地回弹」三段；
 * 阴影跟着角度走（sin 包络），落地后 2—4 帧内小幅回弹。
 */
export const PageTurn: React.FC<PageTurnProps> = ({
  pages,
  startFrame = 0,
  framesPerPage = 26,
  direction = "rtl",
  lift = 34,
  shadow = 0.55,
  landBounce = 6,
  perspective = 1900,
  width = 1180,
  height = 740,
  paperColor = theme.palette.background,
  inkColor = theme.palette.ink,
  accentColor = theme.palette.accent,
  style,
}) => {
  const frame = useCurrentFrame();
  const sign = direction === "rtl" ? -1 : 1;

  const progressOf = (i: number) => {
    const t0 = startFrame + i * framesPerPage;
    return interpolate(frame, [t0, t0 + framesPerPage], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  };

  const bounceOf = (u: number) =>
    u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) * 0 + (u > 0.82 ? Math.sin((u - 0.82) * Math.PI * 3.2) * (1 - u) * landBounce : 0);

  return (
    <AbsoluteFill style={{ background: theme.palette.ink, ...style }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ perspective: `${perspective}px` }}>
          <div style={{ width, height, position: "relative", transformStyle: "preserve-3d" }}>
            {pages.map((label, i) => {
              const u = progressOf(i);
              const angle = sign * 180 * u;
              const raised = Math.sin(Math.PI * u) * lift;
              const bounce = bounceOf(u);
              return (
                <div
                  key={label}
                  style={{
                    position: "absolute",
                    inset: 0,
                    transformOrigin: direction === "rtl" ? "left center" : "right center",
                    transform: `translateY(${bounce}px) translateZ(${raised}px) rotateY(${angle}deg)`,
                    transformStyle: "preserve-3d",
                    opacity: i === 0 ? 1 : u > 0 ? 1 : 0,
                  }}
                >
                  <Face label={label} index={i} paperColor={paperColor} inkColor={inkColor} accentColor={accentColor} />
                  <Face
                    label={label}
                    index={i}
                    back
                    paperColor={paperColor}
                    inkColor={inkColor}
                    accentColor={accentColor}
                  />
                </div>
              );
            })}

            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: `linear-gradient(90deg, rgba(0,0,0,${0.45 * shadow}), transparent 42%)`,
                opacity: Math.sin(Math.PI * progressOf(pages.length - 1)) * 0.9,
              }}
            />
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
          letterSpacing: 3,
          color: theme.palette.muted,
        }}
      >
        {`PAGE ${Math.min(pages.length, 1 + pages.slice(1).filter((_, i) => progressOf(i) >= 0.5).length)} / ${pages.length}`}
      </div>
    </AbsoluteFill>
  );
};

const Face: React.FC<{
  label: string;
  index: number;
  back?: boolean;
  paperColor: string;
  inkColor: string;
  accentColor: string;
}> = ({ label, index, back, paperColor, inkColor, accentColor }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      transform: back ? "rotateY(180deg)" : undefined,
      backfaceVisibility: "hidden",
      background: back
        ? `linear-gradient(200deg, ${paperColor}, ${theme.palette.surface})`
        : `linear-gradient(160deg, ${theme.palette.surface}, ${paperColor})`,
      border: `2px solid ${theme.palette.line}`,
      boxShadow: "0 18px 40px -18px rgba(0,0,0,0.5)",
      padding: 72,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
    }}
  >
    <div style={{ fontFamily: theme.fonts.mono, fontSize: 20, letterSpacing: 4, color: theme.palette.muted }}>
      {back ? `P.${index + 1} · 背面` : `P.${index + 1}`}
    </div>
    <div style={{ fontFamily: theme.fonts.serif, fontSize: 76, fontWeight: 900, color: inkColor, letterSpacing: 2 }}>
      {label}
    </div>
    <div style={{ width: 180, height: 6, background: accentColor }} />
  </div>
);
