import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

interface ImpactSpec {
  frame: number;
  amplitude: number;
  aberrationPx: number;
  flashOpacity: number;
  scalePunch: number;
  seed: number;
  isIaidoFinisher?: boolean;
}

const IMPACTS: ImpactSpec[] = [
  {
    frame: 165,
    amplitude: 24,
    aberrationPx: 8,
    flashOpacity: 0.55,
    scalePunch: 0.045,
    seed: 1.3,
  },
  {
    frame: 192,
    amplitude: 28,
    aberrationPx: 9.5,
    flashOpacity: 0.62,
    scalePunch: 0.052,
    seed: 2.7,
  },
  {
    frame: 216,
    amplitude: 33,
    aberrationPx: 11,
    flashOpacity: 0.7,
    scalePunch: 0.06,
    seed: 4.1,
  },
  {
    // Impacto máximo: corte de iaidô
    frame: 390,
    amplitude: 48,
    aberrationPx: 16,
    flashOpacity: 0.92,
    scalePunch: 0.085,
    seed: 6.4,
    isIaidoFinisher: true,
  },
];

const IMPACT_WINDOW_FRAMES = 22;

interface ImpactLayerProps {
  children: React.ReactNode;
}

/**
 * Camada de impacto cinematográfico:
 * - Camera shake elástico impulsionado por spring()
 * - Flash rápido de exatamente 2 frames nos golpes
 * - Aberração cromática RGB via filtro SVG determinístico
 * - Acento de corte de iaidô no frame 390
 */
export const ImpactLayer: React.FC<ImpactLayerProps> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let offsetX = 0;
  let offsetY = 0;
  let rotationDeg = 0;
  let scaleBoost = 0;
  let aberrationPx = 0;
  let flashOpacity = 0;
  let isIaidoFlash = false;
  let iaidoSlashProgress = 0;

  for (const impact of IMPACTS) {
    const localFrame = frame - impact.frame;
    if (localFrame < 0 || localFrame > IMPACT_WINDOW_FRAMES) {
      continue;
    }

    // Resposta física inicial com spring() combinada com decaimento amortecido
    const springVal = spring({
      frame: localFrame,
      fps,
      config: {
        damping: 8,
        stiffness: 280,
        mass: 0.5,
      },
    });

    const decay = Math.exp(-localFrame * 0.24);
    const envelope = (1.15 - Math.min(springVal, 1.15) * 0.35) * decay;

    offsetX +=
      Math.sin(localFrame * 2.9 + impact.seed) * impact.amplitude * envelope;
    offsetY +=
      Math.cos(localFrame * 3.7 + impact.seed * 1.4) *
      (impact.amplitude * 0.72) *
      envelope;
    rotationDeg +=
      Math.sin(localFrame * 2.3 + impact.seed * 0.8) *
      (impact.isIaidoFinisher ? 1.8 : 1.1) *
      envelope;

    scaleBoost = Math.max(scaleBoost, impact.scalePunch * decay);

    // Aberração cromática forte no impacto, dissipando em ~10 frames
    const chromaDecay = interpolate(localFrame, [0, 10], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    aberrationPx = Math.max(aberrationPx, impact.aberrationPx * chromaDecay);

    // Flash rápido de 2 frames (localFrame 0 e localFrame 1)
    if (localFrame === 0) {
      flashOpacity = Math.max(flashOpacity, impact.flashOpacity);
      if (impact.isIaidoFinisher) {
        isIaidoFlash = true;
      }
    } else if (localFrame === 1) {
      flashOpacity = Math.max(flashOpacity, impact.flashOpacity * 0.48);
      if (impact.isIaidoFinisher) {
        isIaidoFlash = true;
      }
    }

    if (impact.isIaidoFinisher && localFrame <= 5) {
      iaidoSlashProgress = interpolate(localFrame, [0, 5], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
  }

  // Margem de escala para impedir bordas pretas expostas durante o shake
  const shakeMarginScale =
    Math.abs(offsetX) > 0.2 || Math.abs(offsetY) > 0.2 ? 1.045 : 1;
  const totalScale = shakeMarginScale + scaleBoost;
  const hasChroma = aberrationPx >= 0.3;
  const filterId = 'impact-chromatic-aberration';

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#000000' }}>
      {/* Definição do filtro SVG de aberração cromática (RGB split) */}
      {hasChroma && (
        <svg
          width="0"
          height="0"
          style={{ position: 'absolute', pointerEvents: 'none' }}
          aria-hidden="true"
        >
          <defs>
            <filter
              id={filterId}
              x="-5%"
              y="-5%"
              width="110%"
              height="110%"
              colorInterpolationFilters="sRGB"
            >
              {/* Canal Vermelho deslocado para a esquerda */}
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="redChannel"
              />
              <feOffset
                in="redChannel"
                dx={-aberrationPx}
                dy={aberrationPx * 0.2}
                result="redShift"
              />

              {/* Canal Verde centralizado */}
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="greenChannel"
              />

              {/* Canal Azul deslocado para a direita */}
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blueChannel"
              />
              <feOffset
                in="blueChannel"
                dx={aberrationPx}
                dy={-aberrationPx * 0.2}
                result="blueShift"
              />

              {/* Recombinação aditiva (screen) */}
              <feBlend in="redShift" in2="greenChannel" mode="screen" result="rg" />
              <feBlend in="rg" in2="blueShift" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Conteúdo principal (vídeo) submetido ao camera shake e aberração cromática */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0) rotate(${rotationDeg.toFixed(2)}deg) scale(${totalScale.toFixed(4)})`,
          filter: hasChroma ? `url(#${filterId})` : undefined,
          willChange: 'transform',
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Rastro luminoso diagonal do corte de iaidô no frame 390 */}
      {iaidoSlashProgress > 0.01 && (
        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              top: '48%',
              left: '-20%',
              width: '140%',
              height: 10 + iaidoSlashProgress * 14,
              transform: 'rotate(-24deg)',
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(186,242,255,0.85) 25%, rgba(255,255,255,1) 50%, rgba(255,95,126,0.85) 75%, rgba(255,255,255,0) 100%)',
              boxShadow:
                '0 0 32px rgba(186, 242, 255, 0.9), 0 0 64px rgba(255, 255, 255, 0.75)',
              opacity: iaidoSlashProgress * 0.9,
              mixBlendMode: 'screen',
            }}
          />
        </AbsoluteFill>
      )}

      {/* Flash rápido de 2 frames */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: isIaidoFlash
              ? 'radial-gradient(circle at center, rgba(255,255,255,1) 0%, rgba(210,245,255,0.92) 55%, rgba(255,255,255,0.75) 100%)'
              : '#FFFFFF',
            opacity: flashOpacity,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
