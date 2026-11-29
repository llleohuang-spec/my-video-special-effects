import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type PopUpBookProps = {
  /** 每一层的标签（从书页底部往上） */
  layers: string[];
  /** 封面打开进度 0–1；不传则按 startFrame + coverFrames 自动播放 */
  open?: number;
  startFrame?: number;
  /** 封面打开占用的帧数 */
  coverFrames?: number;
  /** 相邻两层立起的帧间隔 */
  layerStagger?: number;
  /** 每层立起占用的帧数 */
  layerFrames?: number;
  /** 立起过冲幅度（0 = 不过冲，1 = back 曲线默认过冲） */
  overshoot?: number;
  /** 3D 透视距离（px） */
  perspective?: number;
  /** 书本宽度 / 高度（px） */
  width?: number;
  height?: number;
  paperColor?: string;
  coverColor?: string;
  accentColor?: string;
  inkColor?: string;
  style?: React.CSSProperties;
};

/**
 * 立体书展开：封面绕书脊立起 → 多层纸 standee 依次从平躺立起。
 *
 * 复刻自 popup-book-constraints（nolangz/popup-book-constraints @ 2663a5e）
 * src/scene.js 的 cover / standee / rise() 机制：
 *   cover.rotation.x = -open * 90°
 *   pivot.rotation.x = -90° * (1 - rise)
 * 所有运动只由 useCurrentFrame() 驱动，无随机、无 CSS 动画。
 */
export const PopUpBook: React.FC<PopUpBookProps> = ({
  layers,
  open,
  startFrame = 0,
  coverFrames = 24,
  layerStagger = 7,
  layerFrames = 18,
  overshoot = 1,
  perspective = 1600,
  width = 1180,
  height = 720,
  paperColor = theme.palette.background,
  coverColor = theme.palette.secondary,
  accentColor = theme.palette.accent,
  inkColor = theme.palette.ink,
  style,
}) => {
  const frame = useCurrentFrame();

  const cover = interpolate(frame, [startFrame, startFrame + coverFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const a = open ?? cover;

  const riseOf = (i: number) => {
    const start = startFrame + Math.round(coverFrames * 0.55) + i * layerStagger;
    return interpolate(frame, [start, start + layerFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: overshoot > 0 ? Easing.out(Easing.back(overshoot * 1.7)) : Easing.out(Easing.cubic),
    });
  };

  const pageW = width / 2;
  const n = layers.length;

  return (
    <AbsoluteFill style={{ background: theme.palette.ink, ...style }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ perspective: `${perspective}px`, perspectiveOrigin: "50% 40%" }}>
          <div
            style={{
              width,
              height: height * 0.62,
              position: "relative",
              transform: "rotateX(56deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {[0, 1].map((k) => (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: k * pageW,
                  top: 0,
                  width: pageW,
                  height: "100%",
                  background: `linear-gradient(${k === 0 ? 100 : 260}deg, ${paperColor}, ${theme.palette.surface})`,
                  boxShadow: k === 0 ? "inset -18px 0 28px -18px rgba(0,0,0,0.45)" : "inset 18px 0 28px -18px rgba(0,0,0,0.45)",
                  borderTop: `2px solid ${theme.palette.line}`,
                }}
              />
            ))}

            {layers.map((label, i) => {
              const u = riseOf(i);
              const y = height * (0.66 - i * 0.055);
              const w = width * (0.62 - i * 0.04);
              return (
                <div
                  key={label}
                  style={{
                    position: "absolute",
                    left: (width - w) / 2,
                    top: y - height * 0.3,
                    width: w,
                    height: height * 0.3,
                    transformOrigin: "bottom center",
                    transform: `rotateX(${-90 * (1 - u)}deg) translateZ(${i * 2 + 1}px)`,
                    opacity: u > 0.004 ? 1 : 0,
                    backfaceVisibility: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: `linear-gradient(180deg, ${theme.palette.surface} 0%, ${paperColor} 78%)`,
                      border: `2px solid ${theme.palette.line}`,
                      borderBottom: `4px solid ${accentColor}`,
                      boxShadow: `0 ${10 + i * 2}px 18px -8px rgba(0,0,0,0.45)`,
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      paddingBottom: 18,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: theme.fonts.serif,
                        fontSize: 30 - i,
                        fontWeight: 900,
                        color: inkColor,
                        letterSpacing: 2,
                      }}
                    >
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}

            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: pageW,
                height: "100%",
                transformOrigin: "left center",
                transform: `rotateY(${-90 * (1 - a)}deg) translateZ(6px)`,
                background: `linear-gradient(120deg, ${coverColor}, ${theme.palette.ink})`,
                border: `2px solid ${theme.palette.ink}`,
                boxShadow: `${18 * (1 - a) + 4}px 0 26px -12px rgba(0,0,0,0.6)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backfaceVisibility: "hidden",
              }}
            >
              <div
                style={{
                  writingMode: "vertical-rl",
                  fontFamily: theme.fonts.serif,
                  fontSize: 54,
                  fontWeight: 900,
                  letterSpacing: 10,
                  color: theme.palette.background,
                  opacity: 0.92,
                }}
              >
                立体书
              </div>
            </div>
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
          fontFamily: theme.fonts.sans,
          fontSize: 22,
          letterSpacing: 4,
          color: theme.palette.muted,
        }}
      >
        {`POP-UP BOOK · ${n} LAYERS`}
      </div>
    </AbsoluteFill>
  );
};
