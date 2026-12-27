import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

/**
 * Sobreposição cinematográfica de película e lente:
 * - Vinheta anamórfica pulsante durante o bullet-time (frames 240-330)
 * - Vinheta base muito sutil no restante do vídeo
 * - Granulação de película 35mm em SVG determinística durante todo o vídeo
 */
export const FilmOverlay: React.FC = () => {
  const frame = useCurrentFrame();

  // Envelope do bullet-time (frames 240 a 330)
  let bulletTimeWeight = 0;
  if (frame >= 240 && frame <= 330) {
    const fadeIn = interpolate(frame, [240, 254], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    const fadeOut = interpolate(frame, [314, 330], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    });
    bulletTimeWeight = Math.min(fadeIn, fadeOut);
  }

  // Pulso orgânico (~1.05 Hz em 30fps) durante o bullet-time
  const pulseWave = 0.5 + 0.5 * Math.sin((frame - 240) * 0.22);
  const anamorphicOpacity = bulletTimeWeight * (0.58 + 0.28 * pulseWave);
  const flareOpacity = bulletTimeWeight * (0.14 + 0.12 * pulseWave);

  // Semente determinística por frame para granulação 35mm viva a cada quadro
  const grainSeed = (frame % 90) + 1;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Vinheta cinematográfica base discreta em todo o vídeo */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.44) 100%)',
        }}
      />

      {/* Vinheta anamórfica pulsante no bullet-time (frames 240-330) */}
      {anamorphicOpacity > 0.005 && (
        <>
          <AbsoluteFill
            style={{
              opacity: anamorphicOpacity,
              background:
                'radial-gradient(ellipse 64% 52% at 50% 50%, rgba(0,0,0,0) 34%, rgba(6, 16, 30, 0.58) 72%, rgba(0, 0, 0, 0.92) 100%)',
            }}
          />
          {/* Reflexo anamórfico horizontal sutil acompanhando o pulso */}
          <div
            style={{
              position: 'absolute',
              top: '48.5%',
              left: 0,
              right: 0,
              height: '3%',
              opacity: flareOpacity,
              background:
                'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.45) 35%, rgba(224,249,255,0.65) 50%, rgba(56,189,248,0.45) 65%, rgba(56,189,248,0) 100%)',
              filter: 'blur(18px)',
              mixBlendMode: 'screen',
            }}
          />
        </>
      )}

      {/* Granulação de película 35mm sutil em SVG durante todo o vídeo */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.085,
          mixBlendMode: 'overlay',
        }}
        aria-hidden="true"
      >
        <filter id="film-grain-35mm">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={2}
            seed={grainSeed}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#film-grain-35mm)" />
      </svg>
    </AbsoluteFill>
  );
};
