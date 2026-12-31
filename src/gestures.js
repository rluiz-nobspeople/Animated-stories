// node src/gestures.js check | sheet | video <out.mp4>   (run from the repo root)
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright')); } const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('file://' + path.resolve(__dirname, 'gestures.html')); await page.evaluate(() => document.fonts.ready);
  const total = await page.evaluate(() => window.TOTAL), names = await page.evaluate(() => window.NAMES), fps = 30, n = Math.round(total * fps), GD = total / names.length;
  if (mode === 'check') {
    const fr = []; for (let i = 0; i < n; i++) fr.push(await page.evaluate(t => window.seek(t), i / fps));
    const rep = names.map(() => ({ maxV: 0, maxA: 0, elbowJump: 0, clamped: 0, bone: 0 }));
    const S = { F: [-48, -198], N: [50, -198] };
    for (let i = 2; i < n; i++) { const a = fr[i - 2], b = fr[i - 1], c = fr[i]; if (a.gi !== c.gi) continue; const r = rep[c.gi];
      for (const w of ['F', 'N']) { const v1 = Math.hypot(b[w].H[0] - a[w].H[0], b[w].H[1] - a[w].H[1]) * fps, v2 = Math.hypot(c[w].H[0] - b[w].H[0], c[w].H[1] - b[w].H[1]) * fps;
        r.maxV = Math.max(r.maxV, v2); r.maxA = Math.max(r.maxA, Math.abs(v2 - v1) * fps);
        const ej = Math.hypot(c[w].E[0] - b[w].E[0], c[w].E[1] - b[w].E[1]), hj = Math.hypot(c[w].H[0] - b[w].H[0], c[w].H[1] - b[w].H[1]); r.elbowJump = Math.max(r.elbowJump, ej - hj);
        if (c[w].clamped) r.clamped++;
        const l1 = Math.hypot(c[w].E[0] - S[w][0], c[w].E[1] - S[w][1]), l2 = Math.hypot(c[w].H[0] - c[w].E[0], c[w].H[1] - c[w].E[1]); r.bone = Math.max(r.bone, l1 - 96, l2 - 96); } }
    names.forEach((nm, i) => { const r = rep[i]; console.log(nm.padEnd(24), 'vmax', Math.round(r.maxV), 'px/s  amax', Math.round(r.maxA), ' elbowJump', r.elbowJump.toFixed(1), ' clamped', r.clamped, ' boneErr', r.bone.toFixed(2)); });
  } else if (mode === 'sheet') {
    for (let g = 0; g < names.length; g++) for (const [k, t] of [0.1, 0.52, 0.85, 1.5, 2.2].entries()) { await page.evaluate(tt => window.seek(tt), g * GD + t); await page.screenshot({ path: `build/g${g}_${k}.jpg`, type: 'jpeg', quality: 80, clip: { x: 0, y: 60, width: 1080, height: 1860 } }); }
  } else { const out = process.argv[3];
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) { await page.evaluate(tt => window.seek(tt), i / fps); const buf = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await browser.close();
})();
