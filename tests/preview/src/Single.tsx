import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../../../theme";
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
import { PopUpBook } from "../../../components/PopUpBook";
import { PageTurn } from "../../../components/PageTurn";
import { FoldPop } from "../../../components/FoldPop";
import { PullTab } from "../../../components/PullTab";
import { StopMotion } from "../../../components/StopMotion";

/** 单组件预览：用 --props='{"id":"linkage"}' 指定，输出 1920x1080 静帧。 */
export const Single: React.FC<{ id: string }> = ({ id }) => {
  const frame = useCurrentFrame();
  const center = (children: React.ReactNode) => (
    <AbsoluteFill style={{ background: theme.palette.background, alignItems: "center", justifyContent: "center", display: "flex" }}>
      {children}
    </AbsoluteFill>
  );

  switch (id) {
    case "scene-cut":
      return (
        <SceneCut durationInFrames={200}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: theme.palette.surface, fontSize: 96, fontFamily: theme.fonts.sans, color: theme.palette.ink }}>
            推入 + 失焦
          </div>
        </SceneCut>
      );
    case "spring-text":
      return center(<SpringText text="先看见，再解释" fontSize={130} stagger={1.2} />);
    case "ring-text":
      return center(
        <RingText
          rings={[
            { text: "KINETIC·TYPOGRAPHY·", radius: 340, fontSize: 44, speed: 0.9 },
            { text: "FOCUS·ON·THE·GOOD·STUFF·", radius: 245, fontSize: 30, speed: -1.4, color: theme.palette.muted },
          ]}
          plate="motion-library"
          size={820}
        />,
      );
    case "split-echo":
      return center(<SplitEcho text="错位重影" fontSize={220} />);
    case "boxed-keyword":
      return center(<BoxedKeyword text="转速比 i = 2" fontSize={100} note="z₂ / z₁" />);
    case "spotlight":
      return (
        <AbsoluteFill style={{ background: theme.palette.background }}>
          <div style={{ position: "absolute", left: 760, top: 440, width: 400, height: 200, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontFamily: theme.fonts.sans, color: theme.palette.ink }}>
            主体
          </div>
          <Spotlight x={960} y={540} radius={250} />
        </AbsoluteFill>
      );
    case "light-sweep":
      return (
        <AbsoluteFill style={{ background: theme.palette.background, alignItems: "center", justifyContent: "center", display: "flex" }}>
          <div style={{ position: "relative", width: 1100, height: 520 }}>
            <LightSweep x={0} y={0} width={1100} height={520} durationInFrames={60} repeat={3} baseColor={theme.palette.secondary} />
          </div>
        </AbsoluteFill>
      );
    case "map-route":
      return <MapRoute width={1920} height={1080} points={[[0.12, 0.75], [0.32, 0.45], [0.52, 0.62], [0.72, 0.3], [0.9, 0.42]]} labels={["起点", "A", "B", "C", "终点"]} durationInFrames={200} />;
    case "audio-bars":
      return <AudioBars x={160} y={340} width={1600} height={400} bars={64} seed={7} />;
    case "linkage":
      return (
        <AbsoluteFill style={{ background: theme.palette.background }}>
          <Linkage x={780} y={720} crank={120} coupler={420} rocker={300} ground={380} showTrace />
        </AbsoluteFill>
      );
    case "popup-book":
      return (
        <PopUpBook
          layers={["世界观·故事", "时间跨度", "时代背景", "画面风格", "节奏·声音"]}
          startFrame={10}
          coverFrames={24}
          layerStagger={7}
          layerFrames={18}
        />
      );
    case "page-turn":
      return (
        <PageTurn
          pages={["五个拉条 · 五个约束", "每拉一条，多一层"]}
          startFrame={10}
          framesPerPage={40}
          direction="rtl"
        />
      );
    case "fold-pop":
      return (
        <FoldPop
          panels={[{ label: "起因" }, { label: "转折" }, { label: "高潮" }, { label: "落点" }]}
          mode="accordion"
          foldAngle={52}
          startFrame={10}
          stagger={8}
          framesPerPanel={16}
        />
      );
    case "pull-tab":
      return (
        <PullTab
          tabs={[
            { label: "世界观·故事", pullAt: 20, checkAt: 38 },
            { label: "时间跨度", pullAt: 50, checkAt: 68 },
            { label: "时代背景", pullAt: 80, checkAt: 98 },
            { label: "画面风格", pullAt: 110, checkAt: 128 },
            { label: "节奏·声音", pullAt: 140, checkAt: 158 },
          ]}
          startFrame={10}
          tabStep={4}
        />
      );
    case "stop-motion":
      return (
        <StopMotion cadence={12} jitter={1} boil={1} grain={1} flicker={1} vignette={0.5}>
          <AbsoluteFill style={{ background: theme.palette.background, alignItems: "center", justifyContent: "center", display: "flex" }}>
            <div style={{ fontFamily: theme.fonts.serif, fontSize: 120, fontWeight: 900, color: theme.palette.ink, letterSpacing: 6 }}>
              手工拍摄
            </div>
          </AbsoluteFill>
        </StopMotion>
      );
    default:
      return <AbsoluteFill style={{ background: theme.palette.background, alignItems: "center", justifyContent: "center", fontSize: 48 }}>{`未知组件：${id}（frame ${frame}）`}</AbsoluteFill>;
  }
};
