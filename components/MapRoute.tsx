import React from "react";
import { useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type MapRouteProps = {
  width: number;
  height: number;
  /** 归一化坐标（0–1）的途经点，至少 2 个 */
  points: [number, number][];
  startFrame?: number;
  durationInFrames?: number;
  routeColor?: string;
  pointColor?: string;
  markerColor?: string;
  strokeWidth?: number;
  showGrid?: boolean;
  gridColor?: string;
  labels?: string[];
  labelColor?: string;
  /** 是否显示右下角指北针 */
  showCompass?: boolean;
  /** 完成后是否保留路线 */
  hold?: boolean;
  style?: React.CSSProperties;
};

const dist = (a: [number, number], b: [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/**
 * 地图路线：在网格底图上按顺序绘制路径，途经点逐个出现，末端有移动标记。
 *
 * 用于「地图、地球及空间关系」类需求（物流路径、输电线路、施工动线、旅行轨迹）。
 * 底图是抽象网格，不是真实地理数据——需要真实底图时传 points 并叠加自己的底图。
 * 进度由帧计算，路径长度用归一化 dash 实现，确定性。
 */
export const MapRoute: React.FC<MapRouteProps> = ({
  width,
  height,
  points,
  startFrame = 0,
  durationInFrames = 45,
  routeColor = theme.palette.accent,
  pointColor = theme.palette.surface,
  markerColor = theme.palette.secondary,
  strokeWidth = 4,
  showGrid = true,
  gridColor = theme.palette.line,
  labels = [],
  labelColor = theme.palette.ink,
  showCompass = true,
  hold = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - startFrame);
  const duration = Math.max(1, durationInFrames);
  const raw = Math.min(1, local / duration);
  const p = hold ? raw : Math.max(0, 1 - raw);

  const pts = points.length >= 2 ? points : ([[0.15, 0.8], [0.85, 0.2]] as [number, number][]);
  const px = pts.map(([nx, ny]) => [nx * width, ny * height] as [number, number]);
  const segs = px.slice(1).map((b, i) => dist(px[i], b));
  const total = segs.reduce((a, b) => a + b, 0) || 1;

  // 当前标记位置
  let travelled = p * total;
  let marker = px[0];
  for (let i = 0; i < segs.length; i++) {
    if (travelled <= segs[i] || i === segs.length - 1) {
      const t = segs[i] === 0 ? 0 : Math.min(1, travelled / segs[i]);
      marker = [px[i][0] + (px[i + 1][0] - px[i][0]) * t, px[i][1] + (px[i + 1][1] - px[i][1]) * t];
      break;
    }
    travelled -= segs[i];
  }

  // 每个途经点出现的进度
  const cum: number[] = [0];
  for (let i = 0; i < segs.length; i++) cum.push(cum[i] + segs[i]);
  const shown = cum.map((c) => (total === 0 ? 1 : c / total) <= p + 1e-6);

  const d = px.map(([x1, y1], i) => `${i === 0 ? "M" : "L"}${x1.toFixed(1)},${y1.toFixed(1)}`).join(" ");

  const gridStep = 48;
  const gridLines: React.ReactNode[] = [];
  if (showGrid) {
    for (let gx = gridStep; gx < width; gx += gridStep) {
      gridLines.push(<line key={`vx-${gx}`} x1={gx} y1={0} x2={gx} y2={height} stroke={gridColor} strokeWidth={1} opacity={0.5} />);
    }
    for (let gy = gridStep; gy < height; gy += gridStep) {
      gridLines.push(<line key={`hy-${gy}`} x1={0} y1={gy} x2={width} y2={gy} stroke={gridColor} strokeWidth={1} opacity={0.5} />);
    }
  }

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, ...style }}>
      <svg width={width} height={height}>
        {gridLines}
        <path
          d={d}
          fill="none"
          stroke={routeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - p}
          opacity={0.95}
        />
        {px.map(([cx, cy], i) =>
          shown[i] ? (
            <g key={`pt-${i}`}>
              <circle cx={cx} cy={cy} r={7} fill={pointColor} stroke={routeColor} strokeWidth={2.5} />
              {labels[i] ? (
                <text x={cx + 12} y={cy - 10} fill={labelColor} fontSize={16} fontFamily={theme.fonts.mono}>
                  {labels[i]}
                </text>
              ) : null}
            </g>
          ) : null,
        )}
        <circle cx={marker[0]} cy={marker[1]} r={5} fill={markerColor} opacity={p > 0 && p < 1 ? 1 : 0.9} />
      </svg>
      {showCompass ? (
        <div
          style={{
            position: "absolute",
            right: 16,
            bottom: 14,
            fontFamily: theme.fonts.mono,
            fontSize: 14,
            color: theme.palette.muted,
            letterSpacing: "0.08em",
          }}
        >
          N ↑
        </div>
      ) : null}
    </div>
  );
};
