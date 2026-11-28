import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedText } from "../../../components/AnimatedText";
import { Formula } from "../../../components/Formula";
import { Callout } from "../../../components/Callout";
import { Arrow } from "../../../components/Arrow";
import { Leader } from "../../../components/Leader";
import { DrawPath } from "../../../components/DrawPath";
import { Camera } from "../../../components/Camera";
import { LensZoom } from "../../../components/LensZoom";
import { MorphShape } from "../../../components/MorphShape";
import { Particles } from "../../../components/Particles";
import { Counter } from "../../../components/Counter";
import { LineChart } from "../../../components/LineChart";
import { MetricBar } from "../../../components/MetricBar";
import { Wipe } from "../../../components/Wipe";
import { SafeArea } from "../../../components/SafeArea";
import { Gear } from "../../../components/Gear";
import { OrbitSystem } from "../../../components/OrbitSystem";
import { EarthGlobe } from "../../../components/EarthGlobe";
import { BeamInset } from "../../../components/BeamInset";
import { SceneCut } from "../../../components/SceneCut";
import { SpringText } from "../../../components/SpringText";
import { RingText } from "../../../components/RingText";
import { SplitEcho } from "../../../components/SplitEcho";
import { BoxedKeyword } from "../../../components/BoxedKeyword";
import { Spotlight } from "../../../components/Spotlight";
import { LightSweep } from "../../../components/LightSweep";
import { MapRoute } from "../../../components/MapRoute";
import { AudioBars } from "../../../components/AudioBars";
import { Linkage } from "../../../components/Linkage";

import { earthAt } from "../../../data/astronomy";
import { theme } from "../../../theme";

const CELL_W = 314;
const CELL_H = 214;
const COLS = 6;

const Cell: React.FC<{ label: string; id: string; children: React.ReactNode }> = ({ label, id, children }) => (
  <div
    style={{
      width: CELL_W,
      height: CELL_H,
      overflow: "hidden",
      background: theme.palette.background,
      border: `1px solid ${theme.palette.line}`,
      position: "relative",
    }}
  >
    <div style={{ width: 1920, height: 1080, transform: "scale(0.19635)", transformOrigin: "top left" }}>{children}</div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 54,
        padding: "0 12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(255,255,255,0.92)",
        borderTop: `1px solid ${theme.palette.line}`,
        fontFamily: theme.fonts.sans,
      }}
    >
      <span style={{ fontSize: 15, fontWeight: 600, color: theme.palette.ink }}>{label}</span>
      <span style={{ fontSize: 11, color: theme.palette.muted, fontFamily: theme.fonts.mono }}>{id}</span>
    </div>
  </div>
);

const square = (cx: number, cy: number, r: number, n: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const t = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    pts.push([cx + (Math.cos(a) / (t || 1)) * r, cy + (Math.sin(a) / (t || 1)) * r]);
  }
  return pts;
};
const circle = (cx: number, cy: number, r: number, n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });

export const Preview: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const earth = earthAt(180);
  const cells = [
    {
      label: "逐字标题",
      id: "animated-text",
      node: <AnimatedText text="蜂巢为什么是六边形" fontSize={104} startFrame={0} stagger={1.2} highlight="六边形" />,
    },
    {
      label: "公式",
      id: "formula",
      node: <Formula latex="A_6=\frac{3\sqrt{3}}{2}s^2" fontSize={86} />,
    },
    {
      label: "引线标注",
      id: "callout",
      node: (
        <svg width={1920} height={1080}>
          <Callout x={760} y={520} tx={1080} ty={360} text="齿顶圆 · 半径 1.0" startFrame={0} durationInFrames={40} fontSize={34} />
        </svg>
      ),
    },
    {
      label: "方向箭头",
      id: "arrow",
      node: (
        <svg width={1920} height={1080}>
          <Arrow from={[420, 620]} to={[1380, 420]} bend={0.25} label="能量流向" startFrame={0} durationInFrames={40} width={6} />
        </svg>
      ),
    },
    {
      label: "跟随引线",
      id: "leader",
      node: (
        <svg width={1920} height={1080}>
          <Leader x={700} y={560} tx={1020} ty={360} text="现在：夏至" p={0.7} fontSize={34} />
        </svg>
      ),
    },
    {
      label: "路径绘制",
      id: "draw-path",
      node: (
        <svg width={1920} height={1080}>
          <DrawPath d="M 260 760 C 620 220, 1280 880, 1660 320" startFrame={0} durationInFrames={40} stroke={theme.palette.accent} strokeWidth={8} />
        </svg>
      ),
    },
    {
      label: "镜头运动",
      id: "camera",
      node: (
        <Camera focus={[960, 540]} zoom={1.35} rotate={-4}>
          <AbsoluteFill style={{ background: theme.palette.background }}>
            <div style={{ position: "absolute", left: 560, top: 360, width: 800, height: 360, border: `4px solid ${theme.palette.ink}`, background: theme.palette.surface }} />
            <div style={{ position: "absolute", left: 620, top: 460, fontSize: 72, color: theme.palette.ink }}>镜头推近</div>
          </AbsoluteFill>
        </Camera>
      ),
    },
    {
      label: "局部放大",
      id: "lens-zoom",
      node: (
        <LensZoom focus={[760, 520]} center={[1320, 520]} radius={230} scale={2.4} startFrame={0}>
          <AbsoluteFill style={{ background: theme.palette.background }}>
            <div style={{ position: "absolute", left: 520, top: 420, width: 480, height: 200, border: `3px solid ${theme.palette.ink}` }} />
            <div style={{ position: "absolute", left: 560, top: 500, fontSize: 44, color: theme.palette.accent }}>0.00058</div>
          </AbsoluteFill>
        </LensZoom>
      ),
    },
    {
      label: "图形变形",
      id: "morph-shape",
      node: (
        <svg width={1920} height={1080}>
          <MorphShape from={square(960, 540, 260, 20)} to={circle(960, 540, 260, 20)} startFrame={0} durationInFrames={60} fill={theme.palette.accentSoft} stroke={theme.palette.ink} strokeWidth={6} />
        </svg>
      ),
    },
    {
      label: "粒子",
      id: "particles",
      node: (
        <svg width={1920} height={1080}>
          <Particles count={140} seed={7} width={width} height={height} color={theme.palette.secondary} size={7} speed={1.4} direction={-0.5} />
        </svg>
      ),
    },
    {
      label: "数字滚动",
      id: "counter",
      node: <Counter from={0} to={1.5} decimals={2} suffix="×" startFrame={0} durationInFrames={50} fontSize={150} />,
    },
    {
      label: "折线图",
      id: "line-chart",
      node: (
        <svg width={1920} height={1080}>
          <LineChart data={[12, 18, 15, 26, 24, 34, 31, 42]} x={300} y={300} width={1200} height={480} startFrame={0} durationInFrames={50} showDots />
        </svg>
      ),
    },
    {
      label: "读数条",
      id: "metric-bar",
      node: (
        <svg width={1920} height={1080}>
          <MetricBar x={260} y={420} width={1100} label="等面积墙长" value={1.0} max={1.3} color={theme.palette.accent} startFrame={0} durationInFrames={50} active />
        </svg>
      ),
    },
    {
      label: "擦拭转场",
      id: "wipe",
      node: (
        <AbsoluteFill style={{ background: theme.palette.surface }}>
          <Wipe startFrame={55} durationInFrames={20} direction="right" color={theme.palette.accentSoft} />
        </AbsoluteFill>
      ),
    },
    {
      label: "安全区",
      id: "safe-area",
      node: (
        <AbsoluteFill style={{ background: theme.palette.surface }}>
          <SafeArea show margin={0.06} />
        </AbsoluteFill>
      ),
    },
    {
      label: "二维齿轮",
      id: "gear",
      node: (
        <svg width={1920} height={1080}>
          <Gear cx={780} cy={540} radius={220} teeth={16} rotation={frame * 1.5} />
          <Gear cx={1180} cy={540} radius={110} teeth={8} rotation={-frame * 3 + 11} />
        </svg>
      ),
    },
    { label: "公转系统", id: "orbit-system", node: <svg width={1920} height={1080}><OrbitSystem frame={frame} /></svg> },
    {
      label: "倾斜地球",
      id: "earth-globe",
      node: (
        <svg width={1920} height={1080}>
          <EarthGlobe earth={earth} r={260} showAxis showLatitudes showSubsolar />
        </svg>
      ),
    },
    {
      label: "镜头转场",
      id: "scene-cut",
      node: (
        <SceneCut durationInFrames={200}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: theme.palette.surface, fontSize: 96, color: theme.palette.ink, fontFamily: theme.fonts.sans }}>
            推入 + 失焦
          </div>
        </SceneCut>
      ),
    },
    { label: "弹簧逐字", id: "spring-text", node: <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}><SpringText text="先看见，再解释" fontSize={130} stagger={1.2} /></div> },
    { label: "环形文字", id: "ring-text", node: <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}><RingText rings={[{ text: "KINETIC·TYPOGRAPHY·", radius: 300, fontSize: 38, speed: 0.9 }, { text: "FOCUS·ON·THE·GOOD·STUFF·", radius: 215, fontSize: 26, speed: -1.4, color: theme.palette.muted }]} plate="motion-library" size={720} /></div> },
    { label: "错位重影", id: "split-echo", node: <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}><SplitEcho text="错位重影" fontSize={190} /></div> },
    { label: "色块关键词", id: "boxed-keyword", node: <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}><BoxedKeyword text="转速比 i = 2" fontSize={86} note="z₂ / z₁" /></div> },
    { label: "聚光焦点", id: "spotlight", node: <div style={{ position: "absolute", inset: 0, background: theme.palette.background }}><div style={{ position: "absolute", left: 760, top: 440, width: 400, height: 200, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, color: theme.palette.ink, fontFamily: theme.fonts.sans }}>主体</div><Spotlight x={960} y={540} radius={240} /></div> },
    { label: "材质扫光", id: "light-sweep", node: <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ position: "relative", width: 900, height: 420 }}><LightSweep x={0} y={0} width={900} height={420} durationInFrames={60} repeat={3} baseColor={theme.palette.secondary} /></div></div> },
    { label: "地图路线", id: "map-route", node: <MapRoute width={1920} height={1080} points={[[0.12, 0.75], [0.32, 0.45], [0.52, 0.62], [0.72, 0.3], [0.9, 0.42]]} labels={["起点", "A", "B", "C", "终点"]} durationInFrames={200} /> },
    { label: "频谱柱", id: "audio-bars", node: <AudioBars x={160} y={340} width={1600} height={400} bars={64} seed={7} /> },
    { label: "四杆机构", id: "linkage", node: <Linkage x={780} y={720} crank={120} coupler={420} rocker={300} ground={380} showTrace /> },
    {
      label: "光束面板",
      id: "beam-inset",
      node: (
        <svg width={1920} height={1080}>
          <BeamInset x={560} y={380} ratio={2.1} energyLabel="能量密度 ×0.48" />
        </svg>
      ),
    },
  ];

  return (
    <AbsoluteFill style={{ background: "#E9E5DC", padding: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {cells.map((c) => (
          <Cell key={c.id} label={c.label} id={c.id}>
            {c.node}
          </Cell>
        ))}
      </div>
    </AbsoluteFill>
  );
};
