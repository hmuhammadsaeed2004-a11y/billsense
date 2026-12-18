import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';

import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2SlabProblem } from './scenes/Scene2SlabProblem';
import { Scene3LandingAuth } from './scenes/Scene3LandingAuth';
import { Scene4AIPipeline } from './scenes/Scene4AIPipeline';
import { Scene5Dashboard } from './scenes/Scene5Dashboard';
import { Scene6BilingualAndPlan } from './scenes/Scene6BilingualAndPlan';
import { Scene7HistorySettingsAdmin } from './scenes/Scene7HistorySettingsAdmin';
import { Scene8Outro } from './scenes/Scene8Outro';

const T = 15; // 0.5s smooth transition

const NarratedScene = ({ audioFile, children }) => (
  <>
    {children}
    <Sequence from={8}>
      <Audio src={staticFile(audioFile)} volume={1} />
    </Sequence>
  </>
);

export const BillSenseDemo = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={335}>
        <NarratedScene audioFile="audio/scene1.wav">
          <Scene1Intro />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={430}>
        <NarratedScene audioFile="audio/scene2.wav">
          <Scene2SlabProblem />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-right' })}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={395}>
        <NarratedScene audioFile="audio/scene3.wav">
          <Scene3LandingAuth />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={475}>
        <NarratedScene audioFile="audio/scene4.wav">
          <Scene4AIPipeline />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-right' })}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={405}>
        <NarratedScene audioFile="audio/scene5.wav">
          <Scene5Dashboard />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={430}>
        <NarratedScene audioFile="audio/scene6.wav">
          <Scene6BilingualAndPlan />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-right' })}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={440}>
        <NarratedScene audioFile="audio/scene7.wav">
          <Scene7HistorySettingsAdmin />
        </NarratedScene>
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: T })}
      />

      <TransitionSeries.Sequence durationInFrames={445}>
        <NarratedScene audioFile="audio/scene8.wav">
          <Scene8Outro />
        </NarratedScene>
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
