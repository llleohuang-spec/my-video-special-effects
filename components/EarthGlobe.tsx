import React from "react";
import { theme } from "../theme";
import { AXIS, AXIS_LEN, EARTH_R, subsolarPoint, type EarthState } from "../data/astronomy";

export type EarthGlobeProps = {
  earth: EarthState;
  r?: number;
  /** 0–1，整体显影（主要用于特写进入） */
  p?: number;
  showSubsolar?: boolean;
  showLatitudes?: boolean;
  showAxis?: boolean;
};

/**
 * 地球球体（世界坐标）。
 * 结构：暖侧光/冷侧影的球、赤道与南北回归线、恒定向右上倾斜的地轴、晨昏线、直射点。
 * 地轴方向来自 data/astronomy.ts 的 AXIS，四个位置完全相同，不会随季节翻转。
 */
export const EarthGlobe: React.FC<EarthGlobeProps> = ({
  earth,
  r = EARTH_R,
  p = 1,
  showSubsolar = false,
  showLatitudes = true,
  showAxis = true,
}) => {
  const { x: cx, y: cy, sunDir } = earth;
  const q = { x: -sunDir.y, y: sunDir.x };
  const north = { x: cx + AXIS.x * AXIS_LEN, y: cy + AXIS.y * AXIS_LEN };
  const south = { x: cx - AXIS.x * AXIS_LEN, y: cy - AXIS.y * AXIS_LEN };
  const tiltPx = r * 0.399;
  const northTropic = { x: cx + AXIS.x * tiltPx, y: cy + AXIS.y * tiltPx };
  const southTropic = { x: cx - AXIS.x * tiltPx, y: cy - AXIS.y * tiltPx };
  const sub = subsolarPoint(earth, r);
  const uid = React.useId().replace(/[:]/g, "");
  const dayId = `globeDay-${uid}`;
  const clipId = `globeClip-${uid}`;

  const big = 4 * r;
  const darkPoly = [
    `${cx + q.x * big},${cy + q.y * big}`,
    `${cx - sunDir.x * big + q.x * big},${cy - sunDir.y * big + q.y * big}`,
    `${cx - sunDir.x * big - q.x * big},${cy - sunDir.y * big - q.y * big}`,
    `${cx - q.x * big},${cy - q.y * big}`,
  ].join(" ");

  return (
    <g opacity={p}>
      <defs>
        <linearGradient
          id={dayId}
          gradientUnits="userSpaceOnUse"
          x1={cx + sunDir.x * r}
          y1={cy + sunDir.y * r}
          x2={cx - sunDir.x * r}
          y2={cy - sunDir.y * r}
        >
          <stop offset="0%" stopColor={theme.palette.accentSoft} stopOpacity={0.55} />
          <stop offset="48%" stopColor={theme.palette.surface} />
          <stop offset="100%" stopColor={theme.palette.secondary} stopOpacity={0.22} />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      <circle cx={cx} cy={cy} r={r + 3} fill="none" stroke={theme.palette.ink} strokeWidth={2} vectorEffect="non-scaling-stroke" opacity={0.85} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${dayId})`} />

      <g clipPath={`url(#${clipId})`}>
        <polygon points={darkPoly} fill={theme.palette.secondary} opacity={0.2} />
        {showLatitudes ? (
          <g fill="none" stroke={theme.palette.ink} strokeWidth={1.4} vectorEffect="non-scaling-stroke" opacity={0.6}>
            <ellipse cx={cx} cy={cy} rx={r * 0.98} ry={r * 0.26} transform={`rotate(23.5 ${cx} ${cy})`} />
            <ellipse cx={northTropic.x} cy={northTropic.y} rx={r * 0.9} ry={r * 0.22} transform={`rotate(23.5 ${northTropic.x} ${northTropic.y})`} strokeDasharray="5 6" />
            <ellipse cx={southTropic.x} cy={southTropic.y} rx={r * 0.9} ry={r * 0.22} transform={`rotate(23.5 ${southTropic.x} ${southTropic.y})`} strokeDasharray="5 6" />
          </g>
        ) : null}
        <line
          x1={cx - q.x * r}
          y1={cy - q.y * r}
          x2={cx + q.x * r}
          y2={cy + q.y * r}
          stroke={theme.palette.secondary}
          strokeWidth={1.6}
          strokeDasharray="7 7"
          vectorEffect="non-scaling-stroke"
          opacity={0.7}
        />
      </g>

      {showAxis ? (
        <g>
          <line
            x1={south.x}
            y1={south.y}
            x2={north.x}
            y2={north.y}
            stroke={theme.palette.ink}
            strokeWidth={3.4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={north.x} cy={north.y} r={4} fill={theme.palette.ink} />
          <text
            x={north.x + 12}
            y={north.y - 6}
            fill={theme.palette.ink}
            fontFamily={theme.fonts.mono}
            fontSize={18}
            fontWeight={700}
          >
            N
          </text>
          <text
            x={south.x + 12}
            y={south.y + 22}
            fill={theme.palette.muted}
            fontFamily={theme.fonts.mono}
            fontSize={16}
          >
            S
          </text>
        </g>
      ) : null}

      {showSubsolar ? (
        <g>
          <circle cx={sub.x} cy={sub.y} r={9} fill={theme.palette.surface} opacity={0.95} />
          <circle cx={sub.x} cy={sub.y} r={5.5} fill={theme.palette.accent} />
        </g>
      ) : null}
    </g>
  );
};
