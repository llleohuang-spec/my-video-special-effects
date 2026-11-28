import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { scaleLinear } from "d3-scale";
import { line as d3line, curveMonotoneX } from "d3-shape";
import { theme } from "../theme";

export type LineChartProps = {
  data: number[];
  x: number;
  y: number;
  width: number;
  height: number;
  startFrame?: number;
  durationInFrames?: number;
  color?: string;
  fill?: string;
  axisColor?: string;
  xLabel?: string;
  yLabel?: string;
  showDots?: boolean;
  dotEvery?: number;
  strokeWidth?: number;
};

/** 折线图：坐标轴 + 逐段绘制曲线 + 可选数据点。 */
export const LineChart: React.FC<LineChartProps> = ({
  data,
  x,
  y,
  width,
  height,
  startFrame = 0,
  durationInFrames = 45,
  color = theme.palette.ink,
  fill = "none",
  axisColor = theme.palette.line,
  xLabel,
  yLabel,
  showDots = false,
  dotEvery = 1,
  strokeWidth = 3,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pad = (max - min) * 0.12 || 1;
  const sx = scaleLinear().domain([0, Math.max(1, data.length - 1)]).range([x, x + width]);
  const sy = scaleLinear().domain([min - pad, max + pad]).range([y + height, y]);
  const pts = data.map((d, i) => [sx(i), sy(d)] as [number, number]);
  const path = d3line().x((d) => d[0]).y((d) => d[1]).curve(curveMonotoneX)(pts) ?? "";

  return (
    <g>
      <line x1={x} y1={y + height} x2={x + width} y2={y + height} stroke={axisColor} strokeWidth={1.5} />
      <line x1={x} y1={y} x2={x} y2={y + height} stroke={axisColor} strokeWidth={1.5} />
      {[0, 0.5, 1].map((g) => (
        <line
          key={g}
          x1={x}
          y1={y + height * g}
          x2={x + width}
          y2={y + height * g}
          stroke={axisColor}
          strokeWidth={1}
          strokeDasharray="2 6"
          opacity={0.5}
        />
      ))}
      {fill !== "none" ? (
        <path
          d={`${path} L ${x + width} ${y + height} L ${x} ${y + height} Z`}
          fill={fill}
          opacity={0.25 * p}
        />
      ) : null}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${p} 1`}
      />
      {showDots
        ? pts.map(([px, py], i) =>
            i % dotEvery === 0 && i / Math.max(1, pts.length - 1) <= p ? (
              <circle key={i} cx={px} cy={py} r={4} fill={color} />
            ) : null,
          )
        : null}
      {xLabel ? (
        <text x={x + width / 2} y={y + height + 34} textAnchor="middle" fill={theme.palette.muted} fontFamily={theme.fonts.sans} fontSize={18}>
          {xLabel}
        </text>
      ) : null}
      {yLabel ? (
        <text
          x={x - 18}
          y={y + height / 2}
          textAnchor="middle"
          fill={theme.palette.muted}
          fontFamily={theme.fonts.sans}
          fontSize={18}
          transform={`rotate(-90 ${x - 18} ${y + height / 2})`}
        >
          {yLabel}
        </text>
      ) : null}
    </g>
  );
};
