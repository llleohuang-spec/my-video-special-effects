import React from "react";
import { useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type LightSweepProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  startFrame?: number;
  /** 单次扫光时长（帧） */
  durationInFrames?: number;
  /** 扫光次数，> 1 时循环 */
  repeat?: number;
  /** 光带角度（度） */
  angle?: number;
  /** 光带宽度（占容器宽度的百分比） */
  bandWidth?: number;
  /** 高光颜色（rgba） */
  color?: string;
  /** 底材颜色 */
  baseColor?: string;
  radius?: number;
  style?: React.CSSProperties;
};

/**
 * 材质扫光：一条柔和的高光带以固定角度掠过平面，模拟金属/玻璃/亚克力表面反光。
 *
 * 用于「三维材质及光影」类需求（产品外观、面板、卡片、机械外壳）。
 * 纯 CSS 渐变 + 帧驱动位移，无 shader 依赖，确定性可渲染。
 * 注意：只作用于装饰层，不得覆盖需要阅读的文字（TY-06）。
 */
export const LightSweep: React.FC<LightSweepProps> = ({
  x,
  y,
  width,
  height,
  startFrame = 0,
  durationInFrames = 36,
  repeat = 1,
  angle = 18,
  bandWidth = 34,
  color = "rgba(255,255,255,0.85)",
  baseColor = theme.palette.line,
  radius = theme.radius,
  style,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - startFrame);
  const duration = Math.max(1, durationInFrames);
  const loops = Math.max(1, Math.floor(repeat));
  const total = duration * loops;

  let p = 0;
  if (local >= total) {
    p = 1;
  } else {
    p = (local % duration) / duration;
  }

  const band = Math.max(1, Math.min(90, bandWidth));
  const half = band / 2;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: radius,
        overflow: "hidden",
        background: baseColor,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-50%",
          left: "-60%",
          width: "220%",
          height: "200%",
          transform: `translateX(${(p * 2 - 1) * 50}%) rotate(${angle}deg)`,
          background: `linear-gradient(90deg, transparent 0%, transparent ${50 - half}%, ${color} ${50 - half * 0.35}%, ${color} ${50 + half * 0.35}%, transparent ${50 + half}%, transparent 100%)`,
          opacity: local >= total ? 0 : 1,
        }}
      />
    </div>
  );
};
