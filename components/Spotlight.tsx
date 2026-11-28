import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type SpotlightProps = {
  /** 焦点圆心（画面坐标） */
  x: number;
  y: number;
  /** 焦点半径（px） */
  radius?: number;
  startFrame?: number;
  /** 聚光进入的帧数 */
  enterFrames?: number;
  /** 遮罩颜色（rgba 字符串），用深色压暗非焦点区域 */
  shadeColor?: string;
  /** 焦点边缘羽化宽度（px） */
  feather?: number;
  /** 是否在焦点外圈加一圈细描边 */
  ring?: boolean;
  ringColor?: string;
  style?: React.CSSProperties;
};

/**
 * 聚光焦点：压暗画面其余部分，只留一个圆形亮区。
 *
 * 用于「同一画面里引导观众看向唯一主体」，对应规则 VC-02 / CP-04。
 * 进入时半径由 0 扩到目标值；半径与羽化全部由帧计算。
 * 只压暗不改色，避免破坏 CL-04 的语义色。
 */
export const Spotlight: React.FC<SpotlightProps> = ({
  x,
  y,
  radius = 260,
  startFrame = 0,
  enterFrames = 14,
  shadeColor = "rgba(16,16,16,0.55)",
  feather = 60,
  ring = true,
  ringColor = theme.palette.accent,
  style,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - startFrame);
  const grow = interpolate(local, [0, Math.max(1, enterFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const r = radius * grow;
  const outer = Math.max(r + feather, 1);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", ...style }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${x}px ${y}px, transparent 0px, transparent ${r.toFixed(1)}px, ${shadeColor} ${outer.toFixed(1)}px)`,
        }}
      />
      {ring && r > 1 ? (
        <div
          style={{
            position: "absolute",
            left: x - r,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            border: `2px solid ${ringColor}`,
            opacity: 0.9,
          }}
        />
      ) : null}
    </div>
  );
};
