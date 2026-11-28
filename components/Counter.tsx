import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type CounterProps = {
  from?: number;
  to: number;
  startFrame?: number;
  durationInFrames?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  style?: React.CSSProperties;
};

/** 数字滚动。用于数据、参数、时间轴读数。 */
export const Counter: React.FC<CounterProps> = ({
  from = 0,
  to,
  startFrame = 0,
  durationInFrames = 45,
  decimals = 0,
  prefix = "",
  suffix = "",
  fontSize = theme.type.title,
  color = theme.palette.ink,
  fontWeight = 700,
  style,
}) => {
  const frame = useCurrentFrame();
  const value = interpolate(frame, [startFrame, startFrame + durationInFrames], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (
    <span
      style={{
        fontFamily: theme.fonts.mono,
        fontSize,
        fontWeight,
        color,
        fontVariantNumeric: "tabular-nums",
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
