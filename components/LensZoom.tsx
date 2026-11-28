import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type LensZoomProps = {
  /** 被放大的区域中心（画面坐标） */
  focus: [number, number];
  /** 放大镜圆心 */
  center: [number, number];
  radius?: number;
  scale?: number;
  startFrame?: number;
  borderColor?: string;
  children: React.ReactNode;
};

/**
 * 局部放大镜：把 focus 区域放大后显示在 center 的圆内。
 * 用于解释细节、小零件、文字参数。
 */
export const LensZoom: React.FC<LensZoomProps> = ({
  focus,
  center,
  radius = 180,
  scale = 2.2,
  startFrame = 0,
  borderColor = theme.palette.accent,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const grow = spring({ frame: frame - startFrame, fps, config: { damping: 16, stiffness: 120 }, durationInFrames: 24 });
  const r = radius * interpolate(grow, [0, 1], [0.2, 1]);
  const [fx, fy] = focus;
  const [cx, cy] = center;

  const tx = cx + (cx - r) - scale * fx;
  const ty = cy + (cy - r) - scale * fy;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: cx - r,
          top: cy - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          overflow: "hidden",
          border: `${3 * grow}px solid ${borderColor}`,
          boxShadow: `0 0 0 ${10 * grow}px rgba(0,0,0,0.04)`,
          background: theme.palette.background,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -(cx - r),
            top: -(cy - r),
            width,
            height,
            transformOrigin: "0 0",
            transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
