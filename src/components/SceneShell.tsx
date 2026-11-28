import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SNAP } from '../theme';

type Props = {
  duration: number;
  background: string;
  children: React.ReactNode;
  /** blur amount (px) applied at the edges of the cut */
  blurAmount?: number;
};

/**
 * Every beat in the reference enters on a fast push-in with a touch of focus
 * blur and leaves the same way. SceneShell reproduces that grammar once and
 * lets each scene stay purely typographic.
 */
export const SceneShell: React.FC<Props> = ({
  duration,
  background,
  children,
  blurAmount = 12,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: SNAP,
    durationInFrames: Math.max(6, Math.min(16, duration)),
  });
  const exit = interpolate(frame, [duration - 9, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const blur = (1 - enter) * blurAmount + (1 - exit) * blurAmount;
  const scale = 0.965 + 0.035 * enter + (1 - exit) * 0.02;

  return (
    <AbsoluteFill
      style={{
        background,
        filter: `blur(${blur.toFixed(2)}px)`,
        transform: `scale(${scale.toFixed(4)})`,
        opacity: Math.min(1, enter * 1.6) * exit,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
