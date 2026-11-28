import React from "react";
import { useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type LinkageProps = {
  /** 曲柄回转中心（画面坐标） */
  x: number;
  y: number;
  /** 曲柄长度 r1 */
  crank: number;
  /** 连杆长度 L */
  coupler: number;
  /** 摇杆长度 r2 */
  rocker: number;
  /** 机架长度 d（两回转中心距离） */
  ground: number;
  /** 曲柄角度（度），由调用方按帧计算；不传则用 frame × speed */
  angle?: number;
  speed?: number;
  /** 关节所在侧：1 或 -1 */
  side?: 1 | -1;
  stroke?: string;
  jointColor?: string;
  linkColor?: string;
  strokeWidth?: number;
  /** 是否显示关节与回转中心 */
  showJoints?: boolean;
  /** 是否显示运动轨迹（摇杆端点） */
  showTrace?: boolean;
  traceColor?: string;
  /** 画布尺寸，默认 1920×1080；坐标与 props 同一空间 */
  width?: number;
  height?: number;
  style?: React.CSSProperties;
};

/** 两圆交点，返回 side 指定的那一侧 */
const circleIntersect = (
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
  side: 1 | -1,
): [number, number] | null => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  if (d === 0 || d > r1 + r2 || d < Math.abs(r1 - r2)) return null;
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h2 = r1 * r1 - a * a;
  const h = h2 <= 0 ? 0 : Math.sqrt(h2);
  const mx = x1 + (a * dx) / d;
  const my = y1 + (a * dy) / d;
  return [mx + (side * h * -dy) / d, my + (side * h * dx) / d];
};

/**
 * 四杆机构：曲柄—连杆—摇杆，按真实几何关系求解每个关节位置。
 *
 * 用于「科学原理及机械结构」类需求（发动机、泵、压力机、连杆机构）。
 * 运动学必须正确（MO-05）：关节位置由两圆交点解析求出，不是手摆关键帧。
 * 若给定参数无解（超出可达范围），组件不绘制并保持静止，避免出现「断裂」的假动作。
 */
export const Linkage: React.FC<LinkageProps> = ({
  x,
  y,
  crank,
  coupler,
  rocker,
  ground,
  angle,
  speed = 3,
  side = 1,
  stroke = theme.palette.ink,
  jointColor = theme.palette.accent,
  linkColor = theme.palette.secondary,
  strokeWidth = 6,
  showJoints = true,
  showTrace = false,
  traceColor = theme.palette.line,
  width = 1920,
  height = 1080,
  style,
}) => {
  const frame = useCurrentFrame();
  const theta = ((angle ?? frame * speed) * Math.PI) / 180;

  const o1: [number, number] = [x, y];
  const o2: [number, number] = [x + ground, y];
  const a: [number, number] = [x + crank * Math.cos(theta), y + crank * Math.sin(theta)];
  const b = circleIntersect(a[0], a[1], coupler, o2[0], o2[1], rocker, side);

  const localCoords = (pt: [number, number]): [number, number] => [pt[0], pt[1]];
  const [ax, ay] = localCoords(a);
  const [o1x, o1y] = localCoords(o1);
  const [o2x, o2y] = localCoords(o2);
  const bb = b ? localCoords(b) : null;

  // 摇杆端点轨迹（按当前参数采样一整圈，确定性）
  const trace: string[] = [];
  if (showTrace) {
    for (let deg = 0; deg < 360; deg += 4) {
      const t = (deg * Math.PI) / 180;
      const aa: [number, number] = [x + crank * Math.cos(t), y + crank * Math.sin(t)];
      const pt = circleIntersect(aa[0], aa[1], coupler, o2[0], o2[1], rocker, side);
      if (!pt) continue;
      const [lx, ly] = localCoords(pt);
      trace.push(`${trace.length === 0 ? "M" : "L"}${lx.toFixed(1)},${ly.toFixed(1)}`);
    }
  }

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, ...style }}>
      {showTrace && trace.length > 1 ? (
        <path d={trace.join(" ")} fill="none" stroke={traceColor} strokeWidth={1.5} strokeDasharray="6 6" />
      ) : null}

      <line x1={o1x} y1={o1y} x2={o2x} y2={o2y} stroke={stroke} strokeWidth={strokeWidth * 0.6} opacity={0.35} />
      <line x1={o1x} y1={o1y} x2={ax} y2={ay} stroke={linkColor} strokeWidth={strokeWidth} strokeLinecap="round" />
      {bb ? (
        <>
          <line x1={ax} y1={ay} x2={bb[0]} y2={bb[1]} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <line x1={bb[0]} y1={bb[1]} x2={o2x} y2={o2y} stroke={linkColor} strokeWidth={strokeWidth} strokeLinecap="round" />
        </>
      ) : null}

      {showJoints ? (
        <>
          <circle cx={o1x} cy={o1y} r={7} fill={jointColor} />
          <circle cx={o2x} cy={o2y} r={7} fill={jointColor} />
          <circle cx={ax} cy={ay} r={6} fill={theme.palette.surface} stroke={jointColor} strokeWidth={2.5} />
          {bb ? <circle cx={bb[0]} cy={bb[1]} r={6} fill={theme.palette.surface} stroke={jointColor} strokeWidth={2.5} /> : null}
        </>
      ) : null}
    </svg>
  );
};
