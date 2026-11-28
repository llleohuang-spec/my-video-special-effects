import React from "react";
import { useVideoConfig } from "remotion";

/**
 * 安全区参考线（开发期检查用，正式渲染时 show=false）。
 * 默认留出 6% 边距，避免文字贴边。
 */
export const SafeArea: React.FC<{ show?: boolean; margin?: number; color?: string }> = ({
  show = false,
  margin = 0.06,
  color = "rgba(196,85,45,0.35)",
}) => {
  const { width, height } = useVideoConfig();
  if (!show) return null;
  const mx = width * margin;
  const my = height * margin;
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <rect x={mx} y={my} width={width - mx * 2} height={height - my * 2} fill="none" stroke={color} strokeWidth={2} strokeDasharray="8 8" />
      <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke={color} strokeWidth={1} strokeDasharray="4 10" />
      <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke={color} strokeWidth={1} strokeDasharray="4 10" />
    </svg>
  );
};
