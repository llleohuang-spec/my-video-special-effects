import React from "react";
import { theme } from "../theme";

export type GearProps = {
  cx: number;
  cy: number;
  radius: number;
  teeth?: number;
  /** 旋转角度（度），由帧计算 */
  rotation?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  holeRadius?: number;
  toothDepth?: number;
};

const gearPath = (radius: number, teeth: number, depth: number): string => {
  const step = (Math.PI * 2) / teeth;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const outer = radius;
    const inner = radius - depth;
    const w = step * 0.28;
    pts.push(`${Math.cos(a0 - w) * inner},${Math.sin(a0 - w) * inner}`);
    pts.push(`${Math.cos(a0 - w * 0.55) * outer},${Math.sin(a0 - w * 0.55) * outer}`);
    pts.push(`${Math.cos(a0 + w * 0.55) * outer},${Math.sin(a0 + w * 0.55) * outer}`);
    pts.push(`${Math.cos(a0 + w) * inner},${Math.sin(a0 + w) * inner}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

/** 齿轮。rotation 需按真实传动比计算（r1*w1 = r2*w2）。 */
export const Gear: React.FC<GearProps> = ({
  cx,
  cy,
  radius,
  teeth = 16,
  rotation = 0,
  fill = theme.palette.line,
  stroke = theme.palette.ink,
  strokeWidth = 2,
  holeRadius,
  toothDepth,
}) => {
  const depth = toothDepth ?? radius * 0.12;
  const hole = holeRadius ?? radius * 0.22;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotation})`}>
      <path d={gearPath(radius, teeth, depth)} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      <circle r={hole} fill={theme.palette.surface} stroke={stroke} strokeWidth={strokeWidth} />
      {[0, 90, 180, 270].map((a) => (
        <line
          key={a}
          x1={Math.cos((a * Math.PI) / 180) * hole}
          y1={Math.sin((a * Math.PI) / 180) * hole}
          x2={Math.cos((a * Math.PI) / 180) * (radius - depth)}
          y2={Math.sin((a * Math.PI) / 180) * (radius - depth)}
          stroke={stroke}
          strokeWidth={strokeWidth * 0.7}
          opacity={0.35}
        />
      ))}
    </g>
  );
};
