import { Easing, interpolate } from "remotion";

/**
 * 四季动画的「物理」单一来源。
 * 所有坐标都是世界坐标（像素，zoom=1 时与屏幕坐标一致）。
 */

export const PI = Math.PI;
export const TILT_DEG = 23.5;
export const DEG = PI / 180;

export const SUN = { x: 960, y: 540, r: 126 } as const;
export const ORBIT = { rx: 560, ry: 215 } as const;
export const EARTH_R = 58;
export const AXIS_LEN = EARTH_R * 1.62;

/** 地轴北端方向：相对公转平面法线倾斜 23.5°，屏幕上恒定向右上。 */
export const AXIS = {
  x: Math.sin(TILT_DEG * DEG),
  y: -Math.cos(TILT_DEG * DEG),
} as const;

export type Vec = { x: number; y: number };
export type Season = "夏至" | "秋分" | "冬至" | "春分";

/** 四个节气的世界位置。公转相位 theta 递增时依次：夏至→秋分→冬至→春分。 */
export const SEASON_POS: Array<{ name: Season; theta: number; x: number; y: number; labelSide: "left" | "right" | "top" | "bottom" }> = [
  { name: "夏至", theta: PI, x: SUN.x - ORBIT.rx, y: SUN.y, labelSide: "left" },
  { name: "秋分", theta: 1.5 * PI, x: SUN.x, y: SUN.y - ORBIT.ry, labelSide: "top" },
  { name: "冬至", theta: 2 * PI, x: SUN.x + ORBIT.rx, y: SUN.y, labelSide: "right" },
  { name: "春分", theta: 0.5 * PI, x: SUN.x, y: SUN.y + ORBIT.ry, labelSide: "bottom" },
];

/** 公转相位关键帧（单位 PI）。[start, end] 内连续、匀速分段。 */
const THETA_KEYS: Array<[number, number]> = [
  [0, 2.0],
  [90, 2.1],
  [180, 2.4],
  [300, 3.0],
  [450, 3.08],
  [585, 4.0],
  [720, 4.62],
];

export const thetaAt = (frame: number): number =>
  interpolate(
    frame,
    THETA_KEYS.map((k) => k[0]),
    THETA_KEYS.map((k) => k[1] * PI),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

export const orbitPoint = (theta: number): Vec => ({
  x: SUN.x + ORBIT.rx * Math.cos(theta),
  y: SUN.y + ORBIT.ry * Math.sin(theta),
});

/** 按世界坐标欧氏距离取离地球最近的节气标记（用于「现在：X」标注）。 */
export const nearestSeasonByDistance = (p: Vec): Season => {
  let best = Infinity;
  let name: Season = "夏至";
  for (const s of SEASON_POS) {
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d < best) {
      best = d;
      name = s.name;
    }
  }
  return name;
};

/** 赤纬：夏至 +23.5°，冬至 −23.5°，二分 0°。 */
export const declinationAt = (theta: number): number => -TILT_DEG * Math.cos(theta);

export const normalize = (v: Vec): Vec => {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
};

export type EarthState = {
  theta: number;
  x: number;
  y: number;
  delta: number;
  /** 从地球指向太阳的单位向量 */
  sunDir: Vec;
  /** 与 sunDir 垂直、偏向北半球的单位向量 */
  northPerp: Vec;
  season: Season;
};

export const earthAt = (frame: number): EarthState => {
  const theta = thetaAt(frame);
  const p = orbitPoint(theta);
  const sunDir = normalize({ x: SUN.x - p.x, y: SUN.y - p.y });
  const dot = AXIS.x * sunDir.x + AXIS.y * sunDir.y;
  const northPerp = normalize({ x: AXIS.x - dot * sunDir.x, y: AXIS.y - dot * sunDir.y });

  let season: Season = "夏至";
  let best = Infinity;
  for (const s of SEASON_POS) {
    const d = Math.abs(Math.atan2(Math.sin(theta - s.theta), Math.cos(theta - s.theta)));
    if (d < best) {
      best = d;
      season = s.name;
    }
  }

  return { theta, x: p.x, y: p.y, delta: declinationAt(theta), sunDir, northPerp, season };
};

/** 直射点：向阳半球上由赤纬决定的球面点（投影示意）。 */
export const subsolarPoint = (earth: EarthState, r = EARTH_R): Vec => {
  const d = earth.delta * DEG;
  return {
    x: earth.x + r * (Math.cos(d) * earth.sunDir.x + Math.sin(d) * earth.northPerp.x),
    y: earth.y + r * (Math.cos(d) * earth.sunDir.y + Math.sin(d) * earth.northPerp.y),
  };
};

/** 北纬 40° 的正午太阳高度角（简化模型）。 */
export const solarElevation = (delta: number, latitude = 40): number => 90 - Math.abs(latitude - delta);

/** 北纬 40° 的昼长（小时），标准天文公式。 */
export const dayLength = (delta: number, latitude = 40): number => {
  const x = -Math.tan(latitude * DEG) * Math.tan(delta * DEG);
  return (24 * Math.acos(Math.max(-1, Math.min(1, x)))) / PI;
};

export type CameraKey = { f: number; fx: number; fy: number; z: number };

/** 全局相机：世界点 (fx,fy) 被放到屏幕中心，然后按 z 缩放。 */
export const CAMERA_KEYS: CameraKey[] = [
  { f: 0, fx: 960, fy: 540, z: 1.0 },
  { f: 90, fx: 960, fy: 540, z: 1.0 },
  { f: 180, fx: 1080, fy: 680, z: 1.3 },
  { f: 230, fx: 960, fy: 540, z: 1.05 },
  { f: 300, fx: 960, fy: 540, z: 1.05 },
  { f: 345, fx: 430, fy: 500, z: 2.6 },
  { f: 450, fx: 420, fy: 490, z: 2.8 },
  { f: 480, fx: 960, fy: 540, z: 1.05 },
  { f: 535, fx: 960, fy: 540, z: 1.05 },
  { f: 555, fx: 1390, fy: 500, z: 2.55 },
  { f: 585, fx: 1500, fy: 540, z: 2.8 },
  { f: 625, fx: 1000, fy: 540, z: 1.45 },
  { f: 720, fx: 820, fy: 540, z: 0.92 },
];

const easeCamera = Easing.inOut(Easing.cubic);

export const cameraAt = (frame: number) => {
  const fs = CAMERA_KEYS.map((k) => k.f);
  const opts = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: easeCamera };
  return {
    fx: interpolate(frame, fs, CAMERA_KEYS.map((k) => k.fx), opts),
    fy: interpolate(frame, fs, CAMERA_KEYS.map((k) => k.fy), opts),
    z: interpolate(frame, fs, CAMERA_KEYS.map((k) => k.z), opts),
  };
};

/** 世界坐标 → 屏幕坐标。 */
export const toScreen = (p: Vec, cam: ReturnType<typeof cameraAt>, width = 1920, height = 1080): Vec => ({
  x: width / 2 + (p.x - cam.fx) * cam.z,
  y: height / 2 + (p.y - cam.fy) * cam.z,
});

export const orbitPathD = `M ${SUN.x - ORBIT.rx} ${SUN.y} A ${ORBIT.rx} ${ORBIT.ry} 0 1 1 ${SUN.x + ORBIT.rx} ${SUN.y} A ${ORBIT.rx} ${ORBIT.ry} 0 1 1 ${SUN.x - ORBIT.rx} ${SUN.y}`;
