import React from "react";
import { theme } from "../theme";

export type BeamInsetProps = {
  /** 面板左上角（屏幕坐标） */
  x: number;
  y: number;
  /** 光斑相对宽度，例如 1.0 / 2.1 */
  ratio: number;
  p?: number;
  energyLabel: string;
  energyColor?: string;
};

const PANEL_W = 390;
const PANEL_H = 184;

/**
 * 有实底、有细边框的独立信息面板（屏幕空间）。
 * 面板内只有两项：「平行光宽度」和相对宽度倍数；
 * 结论与小注分两行放在面板下方，彼此留足行距。
 */
export const BeamInset: React.FC<BeamInsetProps> = ({ x, y, ratio, p = 1, energyLabel, energyColor = theme.palette.accent }) => {
  return (
    <g transform={`translate(${x} ${y})`} opacity={p}>
      <text x={0} y={-22} fill={theme.palette.muted} fontFamily={theme.fonts.sans} fontSize={24} letterSpacing={0.5}>
        同样宽的一束平行光
      </text>

      <rect x={0} y={0} width={PANEL_W} height={PANEL_H} fill={theme.palette.surface} stroke={theme.palette.line} strokeWidth={1} />
      <g transform="translate(16 16)">
        <text x={0} y={26} fill={theme.palette.muted} fontFamily={theme.fonts.sans} fontSize={24}>
          平行光宽度
        </text>

        {/* 三束等宽平行光的小型示意 */}
        <g transform={`translate(${PANEL_W - 92} 8)`} stroke={theme.palette.accent} strokeWidth={2} opacity={0.85}>
          <line x1={0} y1={0} x2={0} y2={54} />
          <line x1={22} y1={0} x2={22} y2={54} />
          <line x1={44} y1={0} x2={44} y2={54} />
          <path d="M -5 46 L 0 56 L 5 46 M 17 46 L 22 56 L 27 46 M 39 46 L 44 56 L 49 46" fill="none" />
        </g>

        <text x={0} y={132} fill={energyColor} fontFamily={theme.fonts.mono} fontSize={58} fontWeight={700}>
          {ratio.toFixed(1)}×
        </text>
      </g>

      {/* 结论与小注分行，均落在纸色背景上 */}
      <text x={0} y={PANEL_H + 46} fill={energyColor} fontFamily={theme.fonts.sans} fontSize={27} fontWeight={700}>
        {energyLabel}
      </text>
      <text x={0} y={PANEL_H + 86} fill={theme.palette.muted} fontFamily={theme.fonts.sans} fontSize={20}>
        以北纬 40° 为例 · 示意比例
      </text>
    </g>
  );
};
