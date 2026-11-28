import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type WipeProps = {
  startFrame: number;
  durationInFrames?: number;
  direction?: "left" | "right" | "up" | "down";
  color?: string;
  /** 是否保留覆盖（用于遮罩切换） */
  hold?: boolean;
};

/**
 * 擦拭转场：一条色带扫过画面。
 * 只作为镜头衔接，不要用它替代物体运动。
 */
export const Wipe: React.FC<WipeProps> = ({
  startFrame,
  durationInFrames = 20,
  direction = "right",
  color = theme.palette.background,
  hold = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (!hold && (frame < startFrame || frame > startFrame + durationInFrames)) return null;

  const vertical = direction === "up" || direction === "down";
  const size = vertical ? height : width;
  const edge = size * p;
  const clip =
    direction === "right"
      ? `polygon(0 0, ${edge}px 0, ${edge - 60}px 100%, 0 100%)`
      : direction === "left"
        ? `polygon(${width}px 0, ${width}px 100%, ${width - edge}px 100%, ${width - edge + 60}px 0)`
        : direction === "down"
          ? `polygon(0 0, 100% 0, 100% ${edge}px, 0 ${edge - 60}px)`
          : `polygon(0 ${height}px, 100% ${height}px, 100% ${height - edge}px, 0 ${height - edge + 60}px)`;

  return <div style={{ position: "absolute", inset: 0, background: color, clipPath: clip }} />;
};
