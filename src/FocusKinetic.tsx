import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BEATS, COLORS } from './theme';
import {
  SceneAnything,
  SceneAnythingBig,
  SceneFocus,
  SceneFocusOn,
  SceneFolder,
  SceneI,
  SceneKorean,
  SceneOutro,
  SceneSpiral,
} from './scenes';

const SCENES: Record<string, React.FC> = {
  i: SceneI,
  focus: SceneFocus,
  'anything-diagonal': SceneAnything,
  spiral: SceneSpiral,
  'anything-big': SceneAnythingBig,
  korean: SceneKorean,
  folder: SceneFolder,
  'focus-on': SceneFocusOn,
  outro: SceneOutro,
};

/**
 * Focus · Kinetic Typography
 *
 * A frame-accurate rebuild of the reference recording: 18 seconds, 30fps,
 * nine typographic beats, paper-white canvas and one electric blue accent.
 * Every beat is a <Sequence> so the cut points stay editable in one table.
 */
export const FocusKinetic: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.paper }}>
      {BEATS.map((beat) => {
        const Scene = SCENES[beat.id];
        if (!Scene) {
          return null;
        }
        return (
          <Sequence key={beat.id} from={beat.from} durationInFrames={beat.duration} name={beat.id}>
            <Scene />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
