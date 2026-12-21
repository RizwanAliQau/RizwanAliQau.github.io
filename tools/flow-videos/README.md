# Flow videos

Source for the animated pipeline videos in `public/videos/`. Each video is a
deterministic SVG animation (`frame(t)` in `engine.js`) rendered frame by frame
in headless Chromium and encoded with ffmpeg.

| Scene | Output |
|-------|--------|
| `scene_screw.js` | `public/videos/screw-flow.{mp4,webm,jpg}` |
| `scene_block.js` | `public/videos/block-flow.{mp4,webm,jpg}` |
| `scene_cabinet.js` | `public/videos/cabinet-flow.{mp4,webm,jpg}` |
| `scene_pail.js` | `public/videos/pail-flow.{mp4,webm,jpg}` (PAI-Lib) |
| `scene_tasad.js` | `public/videos/tasad-flow.{mp4,webm,jpg}` (TASAD) |

The industrial project videos (screw, block, cabinet) are schematic: no client
names, captured images or internal metrics. The PAI-Lib and TASAD videos follow
the public open-source code.

## Regenerate

Needs Node 18+, ffmpeg on `PATH`, and Playwright (`npm i -D playwright && npx playwright install chromium`).

```bash
cd tools/flow-videos
node render.mjs screw ../../public/videos/screw-flow.mp4
ffmpeg -i ../../public/videos/screw-flow.mp4 -c:v libvpx-vp9 -crf 36 -b:v 0 -an ../../public/videos/screw-flow.webm
node render.mjs screw /tmp --stills 31   # summary frame, convert to screw-flow.jpg for the poster
```

Edit step labels and captions in the `steps` array of each scene; keep them in
sync with `video.steps` in `src/data/experience.ts` (industrial projects) or
`src/data/site.ts` (open-source code).
