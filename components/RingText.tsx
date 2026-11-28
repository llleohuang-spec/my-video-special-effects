import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type RingLayer = {
  /** 环形文字内容，建议以 · 结尾形成连续感 */
  text: string;
  radius: number;
  fontSize: number;
  /** 每帧旋转角度（度），负值反向 */
  speed: number;
  color?: string;
  opacity?: number;
};

export type RingTextProps = {
  rings: RingLayer[];
  /** 中心铭牌文字，省略则不显示 */
  plate?: string;
  plateColor?: string;
  plateBorderColor?: string;
  startFrame?: number;
  /** 整体尺寸（正方形边长） */
  size?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
};

/**
 * 旋转环形文字：多层同心环以不同速度反向旋转，中心可挂一枚铭牌。
 *
 * 复刻自 FocusKinetic 的 Ring 场景。适合片头、章节封面、品牌口号。
 * 所有角度由帧计算，导出可复现；不读取系统时间。
 */
export const RingText: React.FC<RingTextProps> = ({
  rings,
  plate,
  plateColor = theme.palette.ink,
  plateBorderColor = theme.palette.ink,
  startFrame = 0,
  size = 900,
  fontFamily = theme.fonts.sans,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  const enter = spring({ frame: local, fps, config: { damping: 200, mass: 1.1, stiffness: 90 } });
  const plateIn = spring({ frame: local - 8, fps, config: { damping: 9, mass: 0.6, stiffness: 160 } });
  const scale = 0.8 + 0.2 * Math.max(0, enter);

  return (
    <div style={{ position: "relative", width: size, height: size, transform: `scale(${scale})`, ...style }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {rings.map((ring, ri) => {
          const chars = ring.text.split("");
          const step = 360 / Math.max(1, chars.length);
          return (
            <div
              key={ri}
              style={{
                position: "absolute",
                width: ring.radius * 2,
                height: ring.radius * 2,
                transform: `rotate(${local * ring.speed}deg)`,
                opacity: (ring.opacity ?? 1) * Math.min(1, Math.max(0, enter * 1.4)),
              }}
            >
              {chars.map((char, i) => (
                <span
                  key={`${char}-${i}`}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    fontFamily,
                    fontSize: ring.fontSize,
                    fontWeight: 900,
                    fontStyle: "italic",
                    color: ring.color ?? theme.palette.ink,
                    transform: `rotate(${i * step}deg) translateY(${-ring.radius}px)`,
                    transformOrigin: "0 0",
                    lineHeight: 1,
                  }}
                >
                  {char}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      {plate ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) scale(${Math.max(0, plateIn)})`,
            background: theme.palette.surface,
            border: `2px solid ${plateBorderColor}`,
            borderRadius: theme.radius,
            padding: "10px 18px",
            fontFamily: theme.fonts.mono,
            fontSize: 20,
            letterSpacing: "0.02em",
            color: plateColor,
            whiteSpace: "nowrap",
          }}
        >
          {plate}
        </div>
      ) : null}
    </div>
  );
};
