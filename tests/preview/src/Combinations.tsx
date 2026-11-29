import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Gear } from "../../../components/Gear";
import { DrawPath } from "../../../components/DrawPath";
import { Counter } from "../../../components/Counter";
import { Formula } from "../../../components/Formula";
import { OrbitSystem } from "../../../components/OrbitSystem";
import { EarthGlobe } from "../../../components/EarthGlobe";
import { Callout } from "../../../components/Callout";
import { MapRoute } from "../../../components/MapRoute";
import { MetricBar } from "../../../components/MetricBar";
import { BoxedKeyword } from "../../../components/BoxedKeyword";
import { Linkage } from "../../../components/Linkage";
import { Camera } from "../../../components/Camera";
import { PopUpBook } from "../../../components/PopUpBook";
import { PageTurn } from "../../../components/PageTurn";
import { PullTab } from "../../../components/PullTab";
import { StopMotion } from "../../../components/StopMotion";
import { earthAt } from "../../../data/astronomy";
import { theme } from "../../../theme";

/** SVG 片段层（Gear / DrawPath / OrbitSystem / EarthGlobe / Callout / MetricBar 都返回 <g>） */
const SvgLayer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: theme.palette.background }}>{children}</AbsoluteFill>
);

/** combo-gear-ratio：两级齿轮 i = z2/z1 = 32/16 = 2（两轮节圆相切，转速比 1:2） */
export const ComboGearRatio: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage>
      <SvgLayer>
        <Gear cx={700} cy={520} radius={120} teeth={16} rotation={frame * 2} />
        <Gear cx={1060} cy={520} radius={240} teeth={32} rotation={-frame * 1} />
        <DrawPath
          d="M 700 400 A 120 120 0 1 1 700 640 A 120 120 0 1 1 700 400"
          startFrame={0}
          durationInFrames={24}
          strokeWidth={4}
          stroke={theme.palette.accent}
        />
      </SvgLayer>
      <Counter
        from={0}
        to={10}
        startFrame={30}
        durationInFrames={90}
        suffix=" 圈"
        fontSize={72}
        style={{ position: "absolute", left: 200, top: 880 }}
      />
      <Formula
        latex="i=\frac{z_2}{z_1}=\frac{32}{16}=2"
        fontSize={44}
        displayMode
        style={{ position: "absolute", left: 1180, top: 850, opacity: 1 }}
      />
    </Stage>
  );
};

/** combo-orbit-season：四季由地轴倾角与公转位置共同决定 */
export const ComboOrbitSeason: React.FC = () => {
  const frame = useCurrentFrame();
  const earth = earthAt(frame);
  return (
    <Stage>
      <SvgLayer>
        <OrbitSystem frame={frame} />
        <EarthGlobe earth={earth} r={110} showAxis showSubsolar />
        <Callout
          x={earth.x}
          y={earth.y}
          tx={earth.x + 190}
          ty={earth.y + 170}
          text="地轴倾角 23.5°"
          startFrame={45}
          durationInFrames={180}
          fontSize={32}
          side="right"
        />
      </SvgLayer>
      <Formula
        latex="\delta=-23.5^{\circ}\cos\theta"
        fontSize={38}
        displayMode
        style={{ position: "absolute", left: 120, top: 850, opacity: 1 }}
      />
    </Stage>
  );
};

/** combo-logistics-route：网格地图 + 路线 + 里程条 + 色块关键词 */
export const ComboLogisticsRoute: React.FC = () => (
  <Stage>
    <MapRoute
      width={1920}
      height={1080}
      points={[
        [0.1, 0.78],
        [0.35, 0.55],
        [0.6, 0.66],
        [0.88, 0.26],
      ]}
      labels={["起点", "A", "B", "终点"]}
      startFrame={0}
      durationInFrames={200}
      strokeWidth={6}
    />
    <SvgLayer>
      <MetricBar
        x={1250}
        y={220}
        width={520}
        label="里程完成度"
        value={0.72}
        max={1}
        color={theme.palette.accent}
        startFrame={120}
        durationInFrames={60}
      />
    </SvgLayer>
    <BoxedKeyword
      text="全程 1 860 km"
      startFrame={240}
      fontSize={64}
      from="bottom"
      note="含 3 个中转节点"
      style={{ position: "absolute", left: 140, bottom: 120 }}
    />
  </Stage>
);

/** combo-mechanism-explain：四杆机构 + 两处标注 + 结论词 */
export const ComboMechanismExplain: React.FC = () => (
  <Stage>
    <Linkage x={760} y={640} crank={120} coupler={420} rocker={300} ground={380} showTrace />
    <SvgLayer>
      <Callout
        x={760}
        y={640}
        tx={300}
        ty={320}
        text="曲柄 · 等速回转"
        startFrame={90}
        durationInFrames={150}
        fontSize={32}
        side="left"
      />
      <Callout
        x={1140}
        y={640}
        tx={1560}
        ty={320}
        text="摇杆 · 往复摆动"
        startFrame={210}
        durationInFrames={150}
        fontSize={32}
        side="right"
      />
    </SvgLayer>
    <BoxedKeyword
      text="转动 → 摆动"
      startFrame={330}
      fontSize={64}
      from="bottom"
      style={{ position: "absolute", left: 740, bottom: 90 }}
    />
  </Stage>
);

/** combo-popup-reveal：平面 → 封面立起 → 五层 standee 逐层立起 → 立完再推近（PC-02：先动作后镜头） */
export const ComboPopupReveal: React.FC = () => (
  <StopMotion cadence={12} jitter={1} boil={0} grain={0} flicker={1} vignette={0.55}>
    <Camera focus={[960, 540]} zoom={1}>
      <PopUpBook
        layers={["世界观·故事", "时间跨度", "时代背景", "画面风格", "节奏·声音"]}
        startFrame={6}
        coverFrames={24}
        layerStagger={7}
        layerFrames={18}
        overshoot={1}
      />
    </Camera>
  </StopMotion>
);

/** combo-paper-sequence：翻页建立新场景 → 五条拉条逐条滑出 → 标签扬起 → 勾选落下（PC-04：只有落点卡拍） */
export const ComboPaperSequence: React.FC = () => (
  <StopMotion cadence={12} jitter={1} boil={0} grain={0} flicker={1} vignette={0.5}>
    <Sequence from={0} durationInFrames={90}>
      <PageTurn pages={["上一页", "五个拉条 · 五个约束"]} startFrame={0} framesPerPage={60} direction="rtl" landBounce={6} />
    </Sequence>
    <Sequence from={48} durationInFrames={252}>
      <PullTab
        tabs={[
          { label: "世界观·故事", pullAt: 12, checkAt: 30 },
          { label: "时间跨度", pullAt: 42, checkAt: 60 },
          { label: "时代背景", pullAt: 72, checkAt: 90 },
          { label: "画面风格", pullAt: 102, checkAt: 120 },
          { label: "节奏·声音", pullAt: 132, checkAt: 150 },
        ]}
        startFrame={0}
        tabStep={4}
        fan={7}
        tagTilt={-26}
      />
    </Sequence>
  </StopMotion>
);

/** combo-constraint-pull：五条约束依次拉出 → 结论词盖章（specific：选题/评审/立项题材） */
export const ComboConstraintPull: React.FC = () => (
  <StopMotion cadence={12} jitter={1} boil={0} grain={0} flicker={1} vignette={0.5}>
    <PullTab
      tabs={[
        { label: "世界观·故事", pullAt: 30, checkAt: 52 },
        { label: "时间跨度", pullAt: 96, checkAt: 118 },
        { label: "时代背景", pullAt: 162, checkAt: 184 },
        { label: "画面风格", pullAt: 228, checkAt: 250 },
        { label: "节奏·声音", pullAt: 294, checkAt: 316 },
      ]}
      startFrame={0}
      tabStep={5}
      fan={7}
      pullDistance={46}
      tagTilt={-26}
    />
    <BoxedKeyword
      text="五条全中，书才立得住"
      startFrame={336}
      fontSize={76}
      from="bottom"
      note="约束 = 门槛"
      style={{ position: "absolute", left: 520, top: 120 }}
    />
  </StopMotion>
);
