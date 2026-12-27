import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const COMPOSITION_ID = 'TempleDuelBlockbuster';
const ENTRY_POINT = path.join(projectRoot, 'src', 'index.ts');
const VIDEO_INPUT_PATH = path.join(projectRoot, 'public', 'video_1.mp4');
const OUTPUT_DIR = path.join(projectRoot, 'out');
const OUTPUT_PATH = path.join(OUTPUT_DIR, 'temple-duel-blockbuster.mp4');

async function main() {
  if (!fs.existsSync(VIDEO_INPUT_PATH)) {
    console.error(
      `[render] Erro: arquivo de entrada não encontrado em ${VIDEO_INPUT_PATH}.`
    );
    console.error(
      '[render] Baixe ou coloque o vídeo em public/video_1.mp4 antes de renderizar.'
    );
    process.exit(1);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  console.log('[render] Empacotando projeto Remotion...');
  const serveUrl = await bundle({
    entryPoint: ENTRY_POINT,
    webpackOverride: (config) => config,
  });

  console.log(`[render] Selecionando composição "${COMPOSITION_ID}"...`);
  const composition = await selectComposition({
    serveUrl,
    id: COMPOSITION_ID,
  });

  console.log(
    `[render] Renderizando ${composition.width}x${composition.height} @ ${composition.fps}fps (${composition.durationInFrames} frames)...`
  );

  let lastLoggedPercent = -1;

  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 18,
    pixelFormat: 'yuv420p',
    audioCodec: 'aac',
    outputLocation: OUTPUT_PATH,
    overwrite: true,
    onProgress: ({ progress }) => {
      const percent = Math.floor(progress * 100);
      if (percent >= lastLoggedPercent + 10 || percent === 100) {
        lastLoggedPercent = percent;
        console.log(`[render] Progresso: ${percent}%`);
      }
    },
  });

  console.log(`[render] Concluído com sucesso: ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error('[render] Falha na renderização:', error);
  process.exit(1);
});
