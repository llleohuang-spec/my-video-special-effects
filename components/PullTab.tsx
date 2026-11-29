import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type PullTabItem = {
  label: string;
  /** 拉出这一条的帧（不传=只停在待拉状态） */
  pullAt?: number;
  /** 打勾的帧（不传=pullAt + 8） */
  checkAt?: number;
};

export type PullTabProps = {
  tabs: PullTabItem[];
  startFrame?: number;
  /** 相邻两条滑出的帧间隔 */
  tabStep?: number;
  /** 拉出距离（px） */
  pullDistance?: number;
  /** 标签最终仰角（度，负值向后仰） */
  tagTilt?: number;
  /** 扇形张开角度（度，中间为 0） */
  fan?: number;
  /** 纸片长度（px） */
  tabLength?: number;
  perspective?: number;
  paperColor?: string;
  inkColor?: string;
  accentColor?: string;
  style?: React.CSSProperties;
};

/**
 * 拉条机关：纸片滑出 → 标签扬起 → 勾选落下。
 *
 * 复刻自 popup-book-constraints src/scene.js 的 TR.tabs：
 * slide.z 先归位，到 pull[i] 再拉出 PULL 距离；tagPivot.rotation.x 用 back 曲线扬到 -25°；
 * check 用 scale 弹入。扇形 yaw 让五条纸片往两边张开，避免重叠。
 */
export const PullTab: React.FC<PullTabProps> = ({
  tabs,
  startFrame = 0,
  tabStep = 4,
  pullDistance = 46,
  tagTilt = -26,
  fan = 7,
  tabLength = 300,
  perspective = 1500,
  paperColor = theme.palette.background,
  inkColor = theme.palette.ink,
  accentColor = theme.palette.accent,
  style,
}) => {
  const frame = useCurrentFrame();
  const mid = (tabs.length - 1) / 2;

  const slideOf = (i: number) =>
    interpolate(frame, [startFrame + i * tabStep, startFrame + i * tabStep + 16], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });

  const pullOf = (i: number) => {
    const at = tabs[i].pullAt;
    if (at === undefined) return 0;
    return interpolate(frame, [at, at + 11], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  };

  const tagOf = (i: number) => {
    const at = (tabs[i].pullAt ?? startFrame + i * tabStep) + 6;
    return interpolate(frame, [at, at + 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.6)),
    });
  };

  const checkOf = (i: number) => {
    const at = tabs[i].checkAt ?? (tabs[i].pullAt !== undefined ? tabs[i].pullAt! + 8 : undefined);
    if (at === undefined) return 0;
    return interpolate(frame, [at, at + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(2.2)),
    });
  };

  return (
    <AbsoluteFill style={{ background: theme.palette.ink, ...style }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 150 }}>
        <div style={{ perspective: `${perspective}px`, perspectiveOrigin: "50% 100%" }}>
          <div style={{ display: "flex", gap: 26, alignItems: "flex-end", transformStyle: "preserve-3d" }}>
            {tabs.map((tab, i) => {
              const slide = slideOf(i);
              const pull = pullOf(i);
              const tag = tagOf(i);
              const check = checkOf(i);
              const yaw = (i - mid) * fan;
              return (
                <div
                  key={tab.label}
                  style={{
                    position: "relative",
                    width: 168,
                    height: tabLength + 150,
                    transformStyle: "preserve-3d",
                    transform: `rotateY(${yaw}deg)`,
                  }}
                >
                  {/* 纸片本体：从书里滑出 */}
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: 0,
                      width: "100%",
                      height: tabLength,
                      background: `linear-gradient(180deg, ${paperColor}, ${theme.palette.surface})`,
                      border: `2px solid ${theme.palette.line}`,
                      boxShadow: "0 14px 30px -14px rgba(0,0,0,0.6)",
                      transform: `translateY(${(1 - slide) * (tabLength * 1.05) - pull * pullDistance}px)`,
                      opacity: slide > 0.004 ? 1 : 0,
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      paddingBottom: 14,
                    }}
                  >
                    <span style={{ fontFamily: theme.fonts.mono, fontSize: 16, color: theme.palette.muted, letterSpacing: 2 }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* 标签：绕纸片顶端扬起 */}
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      bottom: tabLength - pull * pullDistance,
                      width: 300,
                      height: 116,
                      marginLeft: -150,
                      transformOrigin: "bottom center",
                      transform: `rotateX(${-90 + (90 - tagTilt) * tag}deg)`,
                      transformStyle: "preserve-3d",
                      opacity: tag > 0.004 ? 1 : 0,
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        background: `linear-gradient(160deg, ${theme.palette.surface}, ${paperColor})`,
                        border: `2px solid ${theme.palette.line}`,
                        borderBottom: `5px solid ${accentColor}`,
                        boxShadow: "0 12px 26px -12px rgba(0,0,0,0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 12,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: theme.fonts.serif,
                          fontSize: 30,
                          fontWeight: 900,
                          color: inkColor,
                          textAlign: "center",
                          lineHeight: 1.2,
                        }}
                      >
                        {tab.label}
                      </span>
                    </div>

                    {/* 勾选：弹入 */}
                    <div
                      style={{
                        position: "absolute",
                        right: -14,
                        top: -14,
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        background: accentColor,
                        color: theme.palette.surface,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 26,
                        fontWeight: 900,
                        transform: `scale(${Math.max(0.001, check)})`,
                        opacity: check > 0.004 ? 1 : 0,
                      }}
                    >
                      ✓
                    </div>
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
          top: 64,
          textAlign: "center",
          fontFamily: theme.fonts.serif,
          fontSize: 40,
          fontWeight: 900,
          letterSpacing: 6,
          color: paperColor,
        }}
      >
        五个拉条 · 五个约束
      </div>
    </AbsoluteFill>
  );
};
