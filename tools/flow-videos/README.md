# Flow videos

Source for the animated pipeline videos in `public/videos/`. Each video is a
deterministic SVG animation (`frame(t)` in `engine.js`) rendered frame by frame
in headless Chromium and encoded with ffmpeg.

| Scene | Output |
|-------|--------|
| `scene_screw.js` | `public/videos/screw-flow.{mp4,webm,jpg}` |
| `scene_block.js` | `public/videos/block-flow.{mp4,webm,jpg}` |
| `scene_cabinet.js` | `public/videos/cabinet-flow.{mp4,webm,jpg}` |

The videos are schematic: no client names, captured images or internal metrics.

## Regenerate

Needs Node 18+, ffmpeg on `PATH`, and Playwright (`npm i -D playwright && npx playwright install chromium`).

```bash
cd tools/flow-videos
node render.mjs screw ../../public/videos/screw-flow.mp4
ffmpeg -i ../../public/videos/screw-flow.mp4 -c:v libvpx-vp9 -crf 36 -b:v 0 -an ../../public/videos/screw-flow.webm
node render.mjs screw /tmp --stills 31   # summary frame, convert to screw-flow.jpg for the poster
```

Edit step labels and captions in the `steps` array of each scene; keep them in
sync with `video.steps` in `src/data/experience.ts`.
