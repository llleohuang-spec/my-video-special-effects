import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export type BoxedKeywordProps = {
  text: string;
  startFrame?: number;
  fontSize?: number;
  /** 色块底色，默认 accentSoft */
  boxColor?: string;
  textColor?: string;
  /** 内边距（px） */
  paddingX?: number;
  paddingY?: number;
  radius?: number;
  /** 入场方向 */
  from?: "left" | "right" | "bottom";
  fontWeight?: number;
  italic?: boolean;
  /** 右侧可挂一个短横线注记 */
  note?: string;
  noteColor?: string;
  style?: React.CSSProperties;
};

/**
 * 色块关键词：把关键词装进一个圆角色块，按方向推入。
 *
 * 复刻自 FocusKinetic 的 focus 场景（accentSoft 色块 + 推入 + 轻微推镜）。
 * 适合「重点知识高亮」「术语落地」「章节关键词」，替代整句加粗。
 * 色块只承担强调，不承担解释——解释仍交给旁白或标注。
 */
export const BoxedKeyword: React.FC<BoxedKeywordProps> = ({
  text,
  startFrame = 0,
  fontSize = 96,
  boxColor = theme.palette.accentSoft,
  textColor = theme.palette.ink,
  paddingX = 40,
  paddingY = 18,
  radius = 18,
  from = "left",
  fontWeight = 900,
  italic = false,
  note,
  noteColor = theme.palette.muted,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = spring({ frame: frame - startFrame, fps, config: { damping: 200, mass: 0.5, stiffness: 210 } });
  const noteIn = spring({ frame: frame - startFrame - 12, fps, config: { damping: 200, mass: 0.8, stiffness: 140 } });

  const axis = from === "bottom" ? "Y" : "X";
  const dir = from === "right" ? 1 : -1;
  const shift = axis === "X" ? `translateX(${dir * (1 - p) * 260}px)` : `translateY(${(1 - p) * 120}px)`;

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", ...style }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          padding: `${paddingY}px ${paddingX}px`,
          background: boxColor,
          borderRadius: radius,
          transform: `${shift} scale(${0.94 + 0.06 * p})`,
          opacity: Math.min(1, p * 2),
        }}
      >
        <span
          style={{
            fontFamily: theme.fonts.sans,
            fontSize,
            fontWeight,
            fontStyle: italic ? "italic" : "normal",
            letterSpacing: "-0.03em",
            color: textColor,
            lineHeight: 1,
            whiteSpace: "pre",
          }}
        >
          {text}
        </span>
      </div>

      {note ? (
        <div
          style={{
            marginTop: 18,
            marginLeft: 8,
            fontFamily: theme.fonts.mono,
            fontSize: 22,
            color: noteColor,
            opacity: Math.min(1, noteIn * 1.6),
            transform: `translateY(${(1 - noteIn) * 12}px)`,
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
};
