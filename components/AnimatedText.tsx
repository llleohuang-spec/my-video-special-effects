import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type AnimatedTextProps = {
  text: string;
  startFrame?: number;
  /** frames between characters */
  stagger?: number;
  color?: string;
  highlight?: string;
  highlightColor?: string;
  fontSize?: number;
  fontWeight?: number;
  letterSpacing?: number;
  lineHeight?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
  /** 0 = slide up, 1 = fade only */
  fadeOnly?: boolean;
};

/**
 * 逐字（中文友好）或整行出现的画面内文字。
 * 每个字符的动画完全由帧驱动，可确定性渲染。
 */
export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  startFrame = 0,
  stagger = 2,
  color = theme.palette.ink,
  highlight,
  highlightColor = theme.palette.accent,
  fontSize = theme.type.title,
  fontWeight = 700,
  letterSpacing = 0,
  lineHeight = 1.25,
  align = "left",
  style,
  fadeOnly = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = text.split("\n");
  let charIndex = 0;

  return (
    <div
      style={{
        fontFamily: theme.fonts.sans,
        fontSize,
        fontWeight,
        letterSpacing,
        lineHeight,
        color,
        textAlign: align,
        whiteSpace: "pre-wrap",
        ...style,
      }}
    >
      {lines.map((line, li) => {
        const parts = highlight ? line.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`)) : [line];
        return (
          <div key={li} style={{ display: "block" }}>
            {parts.map((part, pi) => (
              <span key={pi} style={{ color: pi % 2 === 1 ? highlightColor : color }}>
                {Array.from(part).map((char) => {
                  const delay = startFrame + charIndex * stagger;
                  charIndex += 1;
                  const progress = spring({
                    frame: frame - delay,
                    fps,
                    config: { damping: 200, mass: 0.6 },
                    durationInFrames: 18,
                  });
                  const opacity = interpolate(progress, [0, 1], [0, 1]);
                  const translateY = fadeOnly ? 0 : interpolate(progress, [0, 1], [fontSize * 0.35, 0]);
                  return (
                    <span
                      key={`${li}-${pi}-${char}`}
                      style={{
                        display: "inline-block",
                        opacity,
                        transform: `translateY(${translateY}px)`,
                        whiteSpace: "pre",
                      }}
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};
