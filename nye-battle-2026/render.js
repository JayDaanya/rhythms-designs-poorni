// Usage:
//   node render.js                    -> full render to out/video_silent.mp4 + out/cues.json
//   node render.js stills 3,10,25 dir -> PNG stills at given seconds into dir
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const [mode, times, dir] = process.argv.slice(2);
  const outDir = path.join(__dirname, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  await page.goto('file://' + path.join(__dirname, 'video.html') + '?render');
  await page.waitForFunction('window.READY === true');
  const meta = await page.evaluate(() => ({ cues: CUES, dur: DUR, fps: FPS }));
  fs.writeFileSync(path.join(outDir, 'cues.json'), JSON.stringify(meta, null, 1));

  if (mode === 'stills') {
    fs.mkdirSync(dir, { recursive: true });
    for (const s of times.split(',').map(Number)) {
      const b64 = await page.evaluate(t => { renderFrame(t); return cv.toDataURL('image/jpeg', 0.85).split(',')[1]; }, s);
      fs.writeFileSync(path.join(dir, `still_${String(s).padStart(5, '0')}.jpg`), Buffer.from(b64, 'base64'));
    }
    await browser.close();
    return;
  }

  const total = Math.round(meta.dur * meta.fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(meta.fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'medium', path.join(outDir, 'video_silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    const b64 = await page.evaluate(t => { renderFrame(t); return cv.toDataURL('image/jpeg', 0.94).split(',')[1]; }, f / meta.fps);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done');
})();
