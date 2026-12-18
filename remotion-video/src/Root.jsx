import React from 'react';
import { Composition } from 'remotion';
import { BillSenseDemo } from './BillSenseDemo';

export const RemotionRoot = () => {
  return (
    <Composition
      id="BillSenseDemo"
      component={BillSenseDemo}
      durationInFrames={3250}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
