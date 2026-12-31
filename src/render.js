// node src/render.js meta | stills <t...> | check | video <out.mp4> <fromFrame> <toFrame>
// Run from the repo root. Plays what `node src/use.js content/<slug> <lang>` chose and writes to build/.
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright')); } const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
const { motionCheck } = require('./check.js');
(async () => {
  const [mode, ...rest] = process.argv.slice(2);
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = []; page.on('pageerror', e => { errors.push(e.message); console.log('ERR', e.message); }); page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto('file://' + path.resolve(__dirname, 'short.html')); await page.evaluate(() => document.fonts.ready);
  const total = await page.evaluate(() => window.TOTAL), meta = await page.evaluate(() => window.META), fps = 30;
  if (errors.length || !meta) { console.log('the player did not start: fix the script (see the ERR line above) or run `node src/use.js content/<slug> <lang>`'); await browser.close(); process.exit(1); }
  if (mode === 'meta') { const moods = JSON.parse(fs.readFileSync(path.join(__dirname, 'library', 'moods.json'), 'utf8')); for (const s of meta.sections) if (!moods[s.mood]) { console.log('ERR no music mood "' + s.mood + '" in src/library/moods.json'); await browser.close(); process.exit(1); }
    fs.mkdirSync('build', { recursive: true }); fs.writeFileSync('build/meta.json', JSON.stringify({ total, ...meta })); console.log('total', total.toFixed(2)); }
  else if (mode === 'stills') { for (const t of rest) { await page.evaluate(tt => { window.seek(tt); }, parseFloat(t)); await page.screenshot({ path: 'build/s_' + t + '.jpg', type: 'jpeg', quality: 78 }); } }
  else if (mode === 'check') { const rows = await motionCheck(page, total, fps), pad = Math.max(...rows.map(r => r[0].length)) + 1; for (const [k, line] of rows) console.log(k.padEnd(pad), line); }
  else { const out = rest[0], from = parseInt(rest[1]), to = Math.min(parseInt(rest[2]), Math.round(total * fps));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = from; i < to; i++) { await page.evaluate(tt => { window.seek(tt); }, i / fps); const buf = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await browser.close();
})();
