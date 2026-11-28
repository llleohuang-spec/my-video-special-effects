import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type SceneCutProps = {
  /** 本镜头总时长（帧），用于计算退场 */
  durationInFrames: number;
  children: React.ReactNode;
  background?: string;
  /** 入场/退场的失焦模糊上限（px） */
  blurAmount?: number;
  /** 入场推进的额外缩放（0.02 = 2%） */
  push?: number;
  /** 退场占用的帧数 */
  exitFrames?: number;
  style?: React.CSSProperties;
};

/**
 * 镜头级转场壳：快速推入 + 焦点模糊 + 退场收缩。
 *
 * 复刻自 FocusKinetic 每个 beat 的统一入场语法（SceneShell），
 * 让「快切 + 失焦」这套节奏可以复用，而不用每个镜头重写。
 * 使用镜头局部帧，可放在 <Sequence> 中；所有数值由帧计算。
 */
export const SceneCut: React.FC<SceneCutProps> = ({
  durationInFrames,
  children,
  background = theme.palette.background,
  blurAmount = 12,
  push = 0.035,
  exitFrames = 9,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterFrames = Math.max(6, Math.min(16, durationInFrames - exitFrames));
  const enter = spring({
    frame,
    fps,
    config: { damping: 200, mass: 0.5, stiffness: 210 },
    durationInFrames: enterFrames,
  });
  const exit = interpolate(frame, [durationInFrames - exitFrames, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const blur = (1 - enter) * blurAmount + (1 - exit) * blurAmount;
  const scale = 0.965 + push * enter + (1 - exit) * (push * 0.5);
  const opacity = Math.min(1, enter * 1.6) * exit;

  return (
    <AbsoluteFill
      style={{
        background,
        filter: `blur(${blur.toFixed(2)}px)`,
        transform: `scale(${scale.toFixed(4)})`,
        opacity,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
