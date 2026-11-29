import React from "react";
import { registerRoot, Composition } from "remotion";
import { Preview } from "./Preview";
import {
  ComboGearRatio,
  ComboOrbitSeason,
  ComboLogisticsRoute,
  ComboMechanismExplain,
  ComboPopupReveal,
  ComboPaperSequence,
  ComboConstraintPull,
} from "./Combinations";
import { Single } from "./Single";

registerRoot(() => (
  <>
    <Composition id="Preview" component={Preview} durationInFrames={720} fps={30} width={1920} height={1080} />
    <Composition id="ComboGearRatio" component={ComboGearRatio} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ComboOrbitSeason" component={ComboOrbitSeason} durationInFrames={420} fps={30} width={1920} height={1080} />
    <Composition id="ComboLogisticsRoute" component={ComboLogisticsRoute} durationInFrames={360} fps={30} width={1920} height={1080} />
    <Composition id="ComboMechanismExplain" component={ComboMechanismExplain} durationInFrames={450} fps={30} width={1920} height={1080} />
    <Composition id="ComboPopupReveal" component={ComboPopupReveal} durationInFrames={240} fps={30} width={1920} height={1080} />
    <Composition id="ComboPaperSequence" component={ComboPaperSequence} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="ComboConstraintPull" component={ComboConstraintPull} durationInFrames={420} fps={30} width={1920} height={1080} />
    <Composition id="Single" component={Single} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{ id: "scene-cut" }} />
  </>
));
