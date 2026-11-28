import React from 'react';
import { Composition } from 'remotion';
import { FocusKinetic } from './FocusKinetic';
import { DURATION, FPS } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FocusKinetic"
        component={FocusKinetic}
        durationInFrames={DURATION}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
