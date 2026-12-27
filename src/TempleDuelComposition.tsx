import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { CinematicSubtitles } from './components/CinematicSubtitles';
import { FilmOverlay } from './components/FilmOverlay';
import { ImpactLayer } from './components/ImpactLayer';
import { Letterbox } from './components/Letterbox';

export const TempleDuelComposition: React.FC = () => {
  const frame = useCurrentFrame();

  // Contraste cinematográfico sutil + resfriamento leve no bullet-time (240-330)
  const bulletTimeGrade =
    frame >= 240 && frame <= 330
      ? Math.min(
          interpolate(frame, [240, 255], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          interpolate(frame, [315, 330], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        )
      : 0;

  const contrast = 1.07 + bulletTimeGrade * 0.05;
  const saturate = 1.08 - bulletTimeGrade * 0.18;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <ImpactLayer>
        <OffthreadVideo
          src={staticFile('video_1.mp4')}
          volume={1}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: `contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)})`,
          }}
        />
      </ImpactLayer>

      <FilmOverlay />
      <Letterbox />
      <CinematicSubtitles />
    </AbsoluteFill>
  );
};
