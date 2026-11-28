import React from "react";
import { useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type AudioBarsProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** 柱数 */
  bars?: number;
  /** 伪随机种子，保证同帧可复现 */
  seed?: number;
  startFrame?: number;
  /** 每帧相位推进速度 */
  speed?: number;
  /** 最大振幅（0–1） */
  amplitude?: number;
  color?: string;
  /** 峰值柱颜色（每 beat 高亮） */
  accentColor?: string;
  /** 节拍间隔（帧），0 表示不使用节拍强调 */
  beatEvery?: number;
  /** 节拍脉冲强度（0–1） */
  beatPulse?: number;
  /** 是否上下镜像 */
  mirror?: boolean;
  showBaseline?: boolean;
  baselineColor?: string;
  style?: React.CSSProperties;
};

const hash = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * 确定性频谱柱：不依赖真实音频文件，用固定种子生成可复现的频谱形态。
 *
 * 用于「音乐卡点及频谱响应」类需求（音乐区、播客封面、节奏强调）。
 * 关键约束：同一 seed + 同一帧必然得到同一高度，导出可逐帧复现（MO-08）。
 * 真实音频接入时，把 `speed/amplitude` 换成音频包络即可，接口不变。
 * 幅度需受 AS-04 限制：默认 amplitude ≤ 0.6，避免整屏抖动。
 */
export const AudioBars: React.FC<AudioBarsProps> = ({
  x,
  y,
  width,
  height,
  bars = 48,
  seed = 1,
  startFrame = 0,
  speed = 0.06,
  amplitude = 0.55,
  color = theme.palette.secondary,
  accentColor = theme.palette.accent,
  beatEvery = 15,
  beatPulse = 0.18,
  mirror = false,
  showBaseline = true,
  baselineColor = theme.palette.line,
  style,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - startFrame);
  const count = Math.max(2, Math.floor(bars));
  const gap = 2;
  const barW = Math.max(1, (width - gap * (count - 1)) / count);
  const amp = Math.max(0, Math.min(1, amplitude));

  const beat = beatEvery > 0 ? (local % beatEvery) / beatEvery : 1;
  const pulse = beatEvery > 0 ? Math.max(0, 1 - beat / 0.18) * Math.max(0, Math.min(1, beatPulse)) : 0;

  const heights = Array.from({ length: count }, (_, i) => {
    const phase = local * speed + i * 0.37 + seed * 0.11;
    const base = 0.35 + 0.65 * Math.abs(Math.sin(phase) * Math.cos(phase * 0.53 + i * 0.11));
    const jitter = 0.85 + 0.3 * hash(i + seed * 17);
    return Math.min(1, base * jitter * (1 + pulse));
  });

  return (
    <div style={{ position: "absolute", left: x, top: y, width, height, ...style }}>
      {showBaseline ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: mirror ? height / 2 : height - 1,
            width,
            height: 1,
            background: baselineColor,
          }}
        />
      ) : null}

      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: mirror ? "center" : "flex-end", gap }}>
        {heights.map((h, i) => {
          const barH = Math.max(2, h * amp * height * (mirror ? 0.5 : 1));
          const hot = beatEvery > 0 && pulse > 0.6 && i % 7 === 0;
          return (
            <div
              key={i}
              style={{
                width: barW,
                height: barH,
                background: hot ? accentColor : color,
                borderRadius: Math.min(2, barW / 2),
                transform: mirror ? `translateY(0)` : undefined,
                alignSelf: mirror ? "center" : "flex-end",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
