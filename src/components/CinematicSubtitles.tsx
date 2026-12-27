import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
  textColor: string;
  glowColor: string;
  accentColor: string;
}

const SUBTITLE_CUES: SubtitleCue[] = [
  {
    id: 'acabou-aqui',
    startFrame: 45,
    endFrame: 78,
    text: 'Acabou aqui.',
    textColor: '#E0F9FF',
    glowColor: 'rgba(34, 211, 238, 0.72)',
    accentColor: 'rgba(56, 189, 248, 0.35)',
  },
  {
    id: 'sua-era-acabou',
    startFrame: 81,
    endFrame: 123,
    text: 'Sua era acabou.',
    textColor: '#FFE4EA',
    glowColor: 'rgba(220, 20, 60, 0.80)',
    accentColor: 'rgba(244, 63, 94, 0.38)',
  },
];

/**
 * Legendas cinematográficas limpas na zona segura inferior (Reels/TikTok/Shorts).
 * Posicionadas acima da área de interface dos apps verticais (bottom: 350px em 1080x1920).
 */
export const CinematicSubtitles: React.FC = () => {
  const frame = useCurrentFrame();

  const activeCue = SUBTITLE_CUES.find(
    (cue) => frame >= cue.startFrame && frame <= cue.endFrame
  );

  if (!activeCue) {
    return null;
  }

  const fadeInDuration = 6;
  const fadeOutDuration = 6;

  const opacityIn = interpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + fadeInDuration],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const opacityOut = interpolate(
    frame,
    [activeCue.endFrame - fadeOutDuration, activeCue.endFrame],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    }
  );

  const opacity = Math.min(opacityIn, opacityOut);

  const translateY = interpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + fadeInDuration + 2],
    [10, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const letterSpacing = interpolate(
    frame,
    [activeCue.startFrame, activeCue.endFrame],
    [0.14, 0.19],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 350,
        paddingLeft: 84,
        paddingRight: 84,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY.toFixed(2)}px)`,
          textAlign: 'center',
          position: 'relative',
          padding: '12px 28px',
        }}
      >
        {/* Halo discreto de leitura sem poluir o quadro */}
        <div
          style={{
            position: 'absolute',
            inset: '-10px -36px',
            background: `radial-gradient(ellipse at center, rgba(0, 0, 0, 0.42) 0%, ${activeCue.accentColor} 32%, rgba(0, 0, 0, 0) 72%)`,
            filter: 'blur(12px)',
            zIndex: 0,
          }}
        />
        <span
          style={{
            position: 'relative',
            zIndex: 1,
            fontFamily:
              '"Cinzel", "Trajan Pro", "Palatino Linotype", "Georgia", serif',
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: `${letterSpacing.toFixed(3)}em`,
            textTransform: 'uppercase',
            color: activeCue.textColor,
            lineHeight: 1.25,
            textShadow: [
              '0 2px 10px rgba(0, 0, 0, 0.85)',
              `0 0 18px ${activeCue.glowColor}`,
              `0 0 36px ${activeCue.glowColor}`,
            ].join(', '),
          }}
        >
          {activeCue.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
