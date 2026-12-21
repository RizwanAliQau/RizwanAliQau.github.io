// usage: node render.mjs <scene> <out.mp4|stills-dir> [--stills t1,t2,...] [--fps 30]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
const [,, scene, out, ...rest] = process.argv;
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const fps = +opt('--fps', 30);
const stills = opt('--stills', null);
const dir = path.dirname(new URL(import.meta.url).pathname);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await page.goto(`file://${dir}/player.html?scene=${scene}`);
await page.waitForFunction(() => window.READY === true);
await page.evaluate(() => document.fonts.ready);
const total = await page.evaluate(() => window.DURATION);
const shoot = async (t) => { await page.evaluate((x) => window.seek(x), t); return page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); };
if (stills) {
  const fs = await import('node:fs');
  for (const t of stills.split(',').map(Number)) fs.writeFileSync(`${out}/${scene}-${String(t).padStart(5, '0')}.png`, await shoot(t));
  console.log(`${scene}: duration ${total.toFixed(1)}s, stills written`, errors.length ? errors : '');
} else {
  const n = Math.round(total * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'slow', '-tune', 'animation', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) { const buf = await shoot(i / fps); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`${scene}: ${n} frames, ${total.toFixed(1)}s ->`, out, errors.length ? errors : '');
}
await browser.close();
