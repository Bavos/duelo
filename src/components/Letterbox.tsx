import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

/**
 * Barras cinematográficas (letterbox) dinâmicas:
 * - Frames 0-30: abertas (0px)
 * - Frames 30-120: fecham suavemente na tensão (até 160px em cada extremidade)
 * - Frames 120-240: abrem para a luta (voltam a 0px)
 * - Frames 355-450: retornam de forma sutil (84px) para o desfecho cinematográfico
 */
export const Letterbox: React.FC = () => {
  const frame = useCurrentFrame();

  let barHeight = 0;

  if (frame >= 30 && frame < 120) {
    // Fecha suavemente na tensão (30 -> 72) e mantém pressão sutil até 120
    const tensionClose = interpolate(frame, [30, 72], [0, 148], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    const extraCreep = interpolate(frame, [72, 120], [0, 14], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.quad),
    });
    barHeight = tensionClose + extraCreep;
  } else if (frame >= 120 && frame <= 240) {
    // Abre na explosão da luta (120 -> 156) e permanece aberto até 240
    barHeight = interpolate(frame, [120, 156], [162, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
  } else if (frame >= 355) {
    // Retorno sutil no final (enquadrando o corte de iaidô e encerramento)
    barHeight = interpolate(frame, [355, 415], [0, 84], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  }

  if (barHeight <= 0.5) {
    return null;
  }

  const borderOpacity = interpolate(barHeight, [0, 40], [0, 0.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: barHeight,
          backgroundColor: '#000000',
          borderBottom: `1px solid rgba(255, 255, 255, ${borderOpacity.toFixed(3)})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: barHeight,
          backgroundColor: '#000000',
          borderTop: `1px solid rgba(255, 255, 255, ${borderOpacity.toFixed(3)})`,
        }}
      />
    </AbsoluteFill>
  );
};
