// node src/render.js meta | stills <t...> | check | video <out.mp4> <fromFrame> <toFrame>
// Run from the repo root. Reads src/timing.js (copy the language's timing file there first) and writes to build/.
// With FILM=content/<slug> (and FILM_LANG=pt|en) it plays that folder's script.json in the generic player, src/film.html,
// instead of the pilot's hand-made src/short.html. FILM_PAGE names another player file in src/ (a frozen copy, so a long build is not disturbed by edits).
const { chromium } = require('./pw.js'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
(async () => {
  const [mode, ...rest] = process.argv.slice(2);
  const film = process.env.FILM, rec = film ? JSON.parse(fs.readFileSync(path.join(film, 'script.json'), 'utf8')) : null, fmt = rec ? rec.format : { w: 1080, h: 1920 };
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: fmt.w, height: fmt.h } });
  if (film) { await page.addInitScript({ content: 'window.FILM=' + JSON.stringify(rec) + ';' }); await page.addInitScript({ path: path.join(film, 'timing_' + (process.env.FILM_LANG || 'pt') + '.js') }); }
  page.on('pageerror', e => console.log('ERR', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto('file://' + path.resolve(__dirname, film ? (process.env.FILM_PAGE || 'film.html') : 'short.html')); await page.evaluate(() => document.fonts.ready);
  const total = await page.evaluate(() => window.TOTAL), meta = await page.evaluate(() => window.META), fps = 30;
  fs.mkdirSync('build', { recursive: true });
  if (mode === 'meta') { fs.writeFileSync('build/meta.json', JSON.stringify({ total, ...meta })); console.log('total', total.toFixed(2)); }
  else if (mode === 'stills') { for (const t of rest) { await page.evaluate(tt => { window.seek(tt); }, parseFloat(t)); await page.screenshot({ path: 'build/s_' + t + '.jpg', type: 'jpeg', quality: 78 }); } }
  else if (mode === 'check') { const n = Math.round(total * fps); let prev = null, pprev = null; const worst = {};
    for (let i = 0; i < n; i++) { const r = await page.evaluate(tt => window.seek(tt), i / fps); const cur = JSON.parse(JSON.stringify(r));
      if (prev && prev.sc === cur.sc) for (const id in cur.probe) { if (!prev.probe[id]) continue; for (const w of ['F', 'N']) { const a = prev.probe[id][w], b = cur.probe[id][w]; const hj = Math.hypot(b.H[0] - a.H[0], b.H[1] - a.H[1]), ej = Math.hypot(b.E[0] - a.E[0], b.E[1] - a.E[1]);
        const k = id + w; worst[k] = worst[k] || { v: 0, ej: 0, far: 0, tv: 0, te: 0 }; if (hj * fps > worst[k].v) { worst[k].v = hj * fps; worst[k].tv = i / fps; } if (ej - hj > worst[k].ej) { worst[k].ej = ej - hj; worst[k].te = i / fps; } if (b.far) worst[k].far++; } }
      prev = cur; }
    for (const k in worst) { const w = worst[k]; const flag = (w.v > 2800 || w.ej > 14 || w.far > 0) ? '  <-- FLAG' : ''; console.log(k.padEnd(5), 'vmax', String(Math.round(w.v)).padStart(5), '@' + w.tv.toFixed(2), ' elbowJump', w.ej.toFixed(1).padStart(5), '@' + w.te.toFixed(2), ' outOfReach', w.far, flag); } }
  else { const out = rest[0], from = parseInt(rest[1]), to = Math.min(parseInt(rest[2]), Math.round(total * fps));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = from; i < to; i++) { await page.evaluate(tt => { window.seek(tt); }, i / fps); const buf = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await browser.close();
})();
