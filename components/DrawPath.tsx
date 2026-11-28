import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type DrawPathProps = {
  d: string;
  startFrame?: number;
  durationInFrames?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  opacity?: number;
  linecap?: "butt" | "round" | "square";
  dashArray?: string;
};

/** SVG 路径逐段绘制。pathLength=1 使进度与真实路径长度无关。 */
export const DrawPath: React.FC<DrawPathProps> = ({
  d,
  startFrame = 0,
  durationInFrames = 40,
  stroke = theme.palette.ink,
  strokeWidth = 4,
  fill = "none",
  opacity = 1,
  linecap = "round",
  dashArray,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={linecap}
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={dashArray ?? `${p} 1`}
      opacity={opacity}
    />
  );
};
