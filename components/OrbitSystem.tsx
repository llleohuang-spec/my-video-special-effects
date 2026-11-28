import React from "react";
import { interpolate } from "remotion";
import { theme } from "../theme";
import { DrawPath } from "./DrawPath";
import { EarthGlobe } from "./EarthGlobe";
import {
  AXIS,
  AXIS_LEN,
  EARTH_R,
  EARTH_R as R,
  SEASON_POS,
  SUN,
  cameraAt,
  earthAt,
  normalize,
  orbitPathD,
  subsolarPoint,
  toScreen,
  type EarthState,
  type Vec,
} from "../data/astronomy";

export type OrbitSystemProps = { frame: number };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const arrowHead = (from: Vec, to: Vec, size: number): string => {
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  const p1 = `${to.x - Math.cos(a - 0.42) * size},${to.y - Math.sin(a - 0.42) * size}`;
  const p2 = `${to.x - Math.cos(a + 0.42) * size},${to.y - Math.sin(a + 0.42) * size}`;
  return `${to.x},${to.y} ${p1} ${p2}`;
};

/** 连续挂载的世界层：太阳、轨道、四季标记、平行光束、地球。 */
export const OrbitSystem: React.FC<OrbitSystemProps> = ({ frame }) => {
  const earth = earthAt(frame);
  const cam = cameraAt(frame);
  const ghostP = interpolate(frame, [92, 112, 300, 330], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const beamP = interpolate(frame, [288, 312], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // S01–S03 的光束长度保持原样；仅在特写镜头内缩短，避免光线戳到文字。
  const beamBlend = interpolate(frame, [296, 320], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const baseLen = 150 + 300 * clamp01((cam.z - 1.05) / 1.5);
  const closeLen = 110 + 110 * clamp01((cam.z - 1.05) / 1.5);
  const beamLen = baseLen + (closeLen - baseLen) * beamBlend;
  // 特写镜头只保留当前节气标签（由场景层绘制）；S06 起恢复全部四位置。
  const markerMask =
    frame < 300
      ? 1
      : frame < 585
        ? interpolate(frame, [300, 316], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : interpolate(frame, [585, 605], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 结尾镜头太阳缩小 15%，避免与下方地球贴近。
  const sunR = SUN.r * interpolate(frame, [585, 605], [1, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beamSize = Math.max(8, 10 * cam.z * 0.55);

  return (
    <g>
      <defs>
        <radialGradient id="sunFill">
          <stop offset="0%" stopColor={theme.palette.highlight} />
          <stop offset="65%" stopColor={theme.palette.accentSoft} />
          <stop offset="100%" stopColor={theme.palette.accent} stopOpacity={0.85} />
        </radialGradient>
      </defs>

      {/* 近圆轨道：用透视椭圆表达，公转方向在 S03 标出 */}
      <DrawPath
        d={orbitPathD}
        startFrame={0}
        durationInFrames={44}
        stroke={theme.palette.line}
        strokeWidth={2}
        opacity={0.95}
      />

      {/* 太阳：静态圆盘 + 一圈细环，不向四周发散装饰射线 */}
      <circle cx={SUN.x} cy={SUN.y} r={sunR + 22} fill="none" stroke={theme.palette.accentSoft} strokeWidth={1.5} opacity={0.55} />
      <circle cx={SUN.x} cy={SUN.y} r={sunR} fill="url(#sunFill)" />
      <circle cx={SUN.x} cy={SUN.y} r={sunR - 12} fill="none" stroke={theme.palette.surface} strokeWidth={1.5} opacity={0.45} />

      {/* 四个位置的幽灵轴：方向与当前地球完全一致 */}
      {ghostP > 0.001
        ? SEASON_POS.map((s) => (
            <g key={s.name} opacity={ghostP * 0.55}>
              <line
                x1={s.x - AXIS.x * AXIS_LEN * 0.86}
                y1={s.y - AXIS.y * AXIS_LEN * 0.86}
                x2={s.x + AXIS.x * AXIS_LEN * 0.86}
                y2={s.y + AXIS.y * AXIS_LEN * 0.86}
                stroke={theme.palette.muted}
                strokeWidth={2}
                strokeDasharray="8 7"
                vectorEffect="non-scaling-stroke"
              />
              <circle cx={s.x + AXIS.x * AXIS_LEN * 0.86} cy={s.y + AXIS.y * AXIS_LEN * 0.86} r={3} fill={theme.palette.muted} />
            </g>
          ))
        : null}

      {/* 四季标记：按公转顺序依次点亮，当前位置用暖色 */}
      {SEASON_POS.map((s, i) => {
        const start = 180 + i * 20;
        const p = interpolate(frame, [start, start + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const active = earth.season === s.name;
        const labelOffset = s.labelSide === "left" ? -26 : s.labelSide === "right" ? 26 : 0;
        // 地球经过春分点附近时，底部标签需要更靠下，避免压在地球上。
        const labelY = s.labelSide === "top" ? -30 : s.labelSide === "bottom" ? 92 : -24;
        // S06 结尾：地球正经过春分标记，标签改放到地球左下方约 70px 的纸色区，
        // 同时避开地轴南端与「S」标注；阈值只在两者足够接近时生效。
        const ms = toScreen(s, cam);
        const es = toScreen({ x: earth.x, y: earth.y }, cam);
        const nearEarth = frame >= 585 && Math.hypot(ms.x - es.x, ms.y - es.y) < 240;
        const avoidEarth = s.labelSide === "bottom" && nearEarth;
        const target = { x: es.x - 105, y: es.y + 70 };
        const lx = avoidEarth ? cam.fx + (target.x - 960) / cam.z : s.x + labelOffset;
        const ly = avoidEarth ? cam.fy + (target.y - 540) / cam.z : s.y + labelY;
        const anchor = avoidEarth ? "middle" : s.labelSide === "left" ? "end" : s.labelSide === "right" ? "start" : "middle";
        return (
          <g key={`m-${s.name}`} opacity={p * markerMask}>
            <circle cx={s.x} cy={s.y} r={9} fill={theme.palette.background} stroke={active ? theme.palette.accent : theme.palette.muted} strokeWidth={active ? 3 : 2} vectorEffect="non-scaling-stroke" />
            <circle cx={s.x} cy={s.y} r={3} fill={active ? theme.palette.accent : theme.palette.muted} />
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              fill={active ? theme.palette.accentInk : theme.palette.ink}
              fontFamily={theme.fonts.sans}
              fontSize={22}
              fontWeight={active ? 700 : 500}
              opacity={p}
            >
              {s.name}
            </text>
          </g>
        );
      })}

      {/* 平行阳光束：从太阳侧射向地球，落在向阳半球表面 */}
      {beamP > 0.001 ? <ParallelBeams earth={earth} length={beamLen} size={beamSize} p={beamP} /> : null}

      {/* 主体地球：跨镜头始终挂载 */}
      <EarthGlobe
        earth={earth}
        showSubsolar={frame >= 300}
        showLatitudes={true}
        showAxis={true}
      />
    </g>
  );
};

const ParallelBeams: React.FC<{ earth: EarthState; length: number; size: number; p: number }> = ({ earth, length, size, p }) => {
  const u = earth.sunDir;
  const q = normalize({ x: -u.y, y: u.x });
  const offsets = [-1.55 * R, -0.78 * R, 0, 0.78 * R, 1.55 * R];
  const sub = subsolarPoint(earth, EARTH_R);
  const subOffset = (sub.x - earth.x) * q.x + (sub.y - earth.y) * q.y;
  const subDepth = (sub.x - earth.x) * u.x + (sub.y - earth.y) * u.y;

  return (
    <g opacity={p}>
      {offsets.map((o, i) => {
        const depth = Math.sqrt(Math.max(1, R * R - o * o));
        const from = { x: earth.x + u.x * (depth + length) + q.x * o, y: earth.y + u.y * (depth + length) + q.y * o };
        const to = { x: earth.x + u.x * depth + q.x * o, y: earth.y + u.y * depth + q.y * o };
        return (
          <g key={i}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={theme.palette.accent}
              strokeWidth={i === 2 ? 3 : 2}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity={i === 2 ? 0.95 : 0.72}
            />
            <polygon points={arrowHead(from, to, size)} fill={theme.palette.accent} opacity={i === 2 ? 0.95 : 0.72} />
          </g>
        );
      })}
      {/* 命中直射点的那一条：强调「同一束光」 */}
      <g opacity={0.95}>
        <line
          x1={earth.x + u.x * (subDepth + length) + q.x * subOffset}
          y1={earth.y + u.y * (subDepth + length) + q.y * subOffset}
          x2={sub.x}
          y2={sub.y}
          stroke={theme.palette.accent}
          strokeWidth={3.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx={sub.x} cy={sub.y} r={7} fill="none" stroke={theme.palette.accent} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </g>
    </g>
  );
};
