import React from 'react';
import { Composition } from 'remotion';
import { TempleDuelComposition } from './TempleDuelComposition';

export const COMPOSITION_ID = 'TempleDuelBlockbuster';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={COMPOSITION_ID}
      component={TempleDuelComposition}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
