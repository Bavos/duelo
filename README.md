# Temple Duel Blockbuster (Remotion)

Projeto Remotion (React + TypeScript) para aplicar pós-produção cinematográfica "blockbuster" sobre `public/video_1.mp4` (`1080x1920`, `30fps`, `15s` / `450 frames`), preservando o áudio original.

## Estrutura do Projeto

- `src/TempleDuelComposition.tsx` — Composição principal usando `<OffthreadVideo src={staticFile('video_1.mp4')} />` com áudio original preservado.
- `src/components/Letterbox.tsx` — Barras cinematográficas dinâmicas (fecham na tensão `30–120`, abrem na luta `120–240` e retornam sutis no final).
- `src/components/CinematicSubtitles.tsx` — Legendas na zona segura inferior (Reels/TikTok/Shorts):
  - Frames `45–78`: `"Acabou aqui."` (tom ciano)
  - Frames `81–123`: `"Sua era acabou."` (tom vermelho-carmesim)
- `src/components/ImpactLayer.tsx` — Camera shake com `spring()`, flash de 2 frames e aberração cromática nos frames `165`, `192`, `216` e impacto máximo no corte de iaidô (`390`).
- `src/components/FilmOverlay.tsx` — Vinheta anamórfica pulsante no bullet-time (`240–330`) e granulação 35mm em SVG durante todo o vídeo.
- `scripts/render.mjs` — Renderizador programático (`@remotion/bundler` + `@remotion/renderer`, `h264`, `crf: 18`) salvando em `out/temple-duel-blockbuster.mp4`.
- `.github/workflows/render.yml` — Pipeline CI que baixa `public/video_1.mp4` via `gdown`, renderiza e publica o MP4 como artefato.

## Como usar localmente

```bash
npm install
# Coloque video_1.mp4 em public/video_1.mp4 (ignorado pelo Git)
npm run studio
npm run render
```

## Publicar no GitHub

```bash
git remote add origin https://github.com/<SEU_USUARIO>/<SEU_REPO>.git
git push -u origin main
```

Ao fazer `push` na branch `main` (ou acionar manualmente via **Actions > Render Temple Duel Blockbuster > Run workflow**), o vídeo renderizado será disponibilizado como artefato `temple-duel-blockbuster`.
