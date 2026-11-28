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
  // trust:false 是 KaTeX 默认值，这里显式写出：\href / \htmlData / \includegraphics
  // 等需要信任的命令不会生成可执行 HTML，未转义内容一律转义。
  // maxExpand 限制宏展开规模，避免构造超长表达式拖垮渲染。两者都不改变正常公式的输出。
  const html = katex.renderToString(latex, {
    throwOnError: false,
    displayMode,
    output: "html",
    trust: false,
    maxExpand: 1000,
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
