import React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { theme } from "../theme";

export type FormulaProps = {
  latex: string;
  fontSize?: number;
  color?: string;
  displayMode?: boolean;
  style?: React.CSSProperties;
  opacity?: number;
};

/** KaTeX 公式。用 \\textcolor{}{} 或分步公式实现逐步推导。 */
export const Formula: React.FC<FormulaProps> = ({
  latex,
  fontSize = 48,
  color = theme.palette.ink,
  displayMode = true,
  style,
  opacity = 1,
}) => {
  const html = katex.renderToString(latex, {
    throwOnError: false,
    displayMode,
    output: "html",
  });
  return (
    <div
      style={{
        color,
        fontSize,
        opacity,
        fontFamily: theme.fonts.serif,
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
