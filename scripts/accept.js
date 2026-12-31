// Acceptance test of the generic player against an older hand-coded short.
//   node scripts/accept.js <lang> [step] [ref] [content]
//     lang     pt or en
//     step     also compare every step-th frame (default 3; 1 is every frame)
//     ref      git commit that holds the hand-coded src/short.html and the timing to compare at (default: the pilot commit, v3)
//     content  content folder (default content/perdi-a-sala)
// Renders both players in the same browser, with the same measured line lengths, and compares:
//   1. the picture, pixel for pixel (lossless PNG), at the middle of every line, around every cut and on every step-th frame
//   2. the motion check, number for number
// Exit code 0 only if both players draw the same pictures and give the same check. Differing frames are written to build/accept/.
// A frame that differs with the film played in order is compared again in a clean browser (see the note on text below);
// the report lists every such frame.
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright')); }
const { execSync } = require('child_process'); const fs = require('fs'), path = require('path');
const { motionCheck } = require('../src/check.js');
(async () => {
  const lang = process.argv[2], step = parseInt(process.argv[3] || '3'), ref = process.argv[4] || 'dbf4d1f', content = process.argv[5] || 'content/perdi-a-sala';
  if (!lang) { console.error('usage: node scripts/accept.js <lang> [step] [ref] [content]'); process.exit(2); }
  const root = path.resolve(__dirname, '..'), git = f => execSync(`git show ${ref}:${f}`, { cwd: root, maxBuffer: 1 << 26 }).toString();
  const timing = git(`${content}/timing_${lang}.js`), script = 'window.CONTENT=' + JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, content, 'script.json'), 'utf8'))) + ';';
  const oldHtml = path.join(root, 'src', `_baseline_${lang}_${process.pid}.html`); fs.writeFileSync(oldHtml, git('src/short.html'));   // next to short.html so the fonts resolve
  const browsers = []; let failed = 0;
  async function open(file) {   // one browser per player: see the note on text drawing below
    const browser = await chromium.launch(); browsers.push(browser); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); page.on('pageerror', e => { console.log('ERR', e.message); failed++; });
    await page.route('**/timing.js', r => r.fulfill({ contentType: 'text/javascript', body: timing })); await page.route('**/content.js', r => r.fulfill({ contentType: 'text/javascript', body: script }));
    await page.goto('file://' + file); await page.evaluate(() => document.fonts.ready);
    const cdp = await page.context().newCDPSession(page);
    return { page, total: await page.evaluate(() => window.TOTAL), meta: await page.evaluate(() => window.META),
      shot: async n => { await page.evaluate(t => { window.seek(t); }, n / 30); return (await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data; } };
  }
  const a = await open(oldHtml), b = await open(path.join(root, 'src', 'short.html'));
  console.log(`[${lang}] old ${ref}: ${a.total.toFixed(2)} s   new: ${b.total.toFixed(2)} s`); if (a.total !== b.total) { console.log('  DIFFERENT length'); failed++; }
  // 1. pictures
  const frames = new Map(); const n = Math.round(a.total * 30);
  a.meta.S.forEach((s, i) => frames.set(Math.round((s + a.meta.D[i] / 2) * 30), 'middle of line ' + (i + 1)));
  (a.meta.ev ? a.meta.ev.cuts : a.meta.cuts).forEach((c, i) => { for (const d of [-6, -2, 0, 2, 6]) { const f = Math.round(c * 30) + d; if (!frames.has(f)) frames.set(f, `cut ${i + 1} ${d < 0 ? d : '+' + d}`); } });
  for (let i = 0; i < n; i += step) if (!frames.has(i)) frames.set(i, '');
  // Text and the browser's font cache. Chromium keeps fonts by size rounded to a hundredth of a pixel, and the first exact size
  // seen in a bucket is used for every later text in that bucket. Under the slow camera zoom the size of every text changes a
  // little on each frame, so the exact size a short text gets (and with it the sub-pixel place of its letters) can depend on
  // which texts the page drew earlier in the film. Measured on frames 705 to 707 of the English render: the label "2 days later"
  // is 215.39 units long on the old player and 215.48 on the new one, and the same on both from frame 708 on.
  // So: each player has a browser of its own, both play the film in order, and a frame that differs is shown again by each
  // player in a browser that has drawn nothing else. Identical there means the two players draw the same picture, and the
  // report lists those frames with the size of the difference seen in the run. A real difference stays and fails the test.
  let same = 0, named = 0, namedSame = 0; const bad = [], suspect = [];
  for (const [f, name] of [...frames].sort((x, y) => x[0] - y[0])) {
    const pa = await a.shot(f), pb = await b.shot(f); if (name) named++;
    if (pa === pb) { same++; if (name) namedSame++; } else suspect.push([f, name, pa, pb]);
  }
  console.log(`[${lang}] pictures: ${same} of ${frames.size} frames identical with the film played in order (of which ${namedSame} of ${named} at the middle of a line or around a cut; every ${step === 1 ? '' : step + (step === 2 ? 'nd' : step === 3 ? 'rd' : 'th') + ' '}frame of ${n} sampled)`);
  const save = (f, pa, pb) => { const dir = path.join(root, 'build', 'accept'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `${lang}_${f}_old.png`), Buffer.from(pa, 'base64')); fs.writeFileSync(path.join(dir, `${lang}_${f}_new.png`), Buffer.from(pb, 'base64')); };
  if (suspect.length > 40) { for (const [f, name, pa, pb] of suspect.slice(0, 12)) save(f, pa, pb); bad.push(...suspect.map(x => x[0] + (x[1] ? ' (' + x[1] + ')' : ''))); }
  else if (suspect.length) {
    const tool = await browsers[0].newPage();   // counts the pixels that differ between two captures
    const count = (pa, pb) => tool.evaluate(async ([pa, pb]) => { const px = async s => { const i = new Image(); await new Promise(r => { i.onload = r; i.src = 'data:image/png;base64,' + s; }); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return [x.getImageData(0, 0, c.width, c.height).data, c.width]; };
      const [da, w] = await px(pa), [db] = await px(pb); let k = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2]) { k++; const x = (i / 4) % w, y = Math.floor(i / 4 / w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return `${k} pixels in a ${x1 - x0 + 1} x ${y1 - y0 + 1} box at ${x0},${y0}`; }, [pa, pb]);
    const clean = [];
    for (const [f, name, pa, pb] of suspect) { const ca = await open(oldHtml), cb = await open(path.join(root, 'src', 'short.html')); const qa = await ca.shot(f), qb = await cb.shot(f); await browsers.pop().close(); await browsers.pop().close();
      const label = f + (name ? ' (' + name + ')' : '');
      if (qa === qb) clean.push(`${label}: ${await count(pa, pb)}`); else { bad.push(label + ': ' + await count(qa, qb)); save(f, qa, qb); } }
    if (clean.length) console.log(`  ${clean.length} frame(s) differed in the run and are identical when each player shows them in a clean browser (text placed a fraction of a pixel apart, see the note in scripts/accept.js):\n    ` + clean.join('\n    '));
  }
  if (bad.length) { console.log('  DIFFERENT at frames:\n    ' + bad.join('\n    ')); failed++; }
  // 2. motion check
  const ra = await motionCheck(a.page, a.total, 30), rb = await motionCheck(b.page, b.total, 30); let rows = 0;
  if (ra.length !== rb.length) { console.log(`  DIFFERENT number of arms checked: ${ra.length} and ${rb.length}`); failed++; }
  for (let i = 0; i < Math.min(ra.length, rb.length); i++) { if (ra[i][1] === rb[i][1]) rows++; else { console.log(`  DIFFERENT ${ra[i][0]} | ${rb[i][0]}\n    old ${ra[i][1]}\n    new ${rb[i][1]}`); failed++; } }
  console.log(`[${lang}] motion check: ${rows} of ${ra.length} rows identical`); for (const r of rb) if (r[1].includes('FLAG')) console.log('  ' + r[0] + '  ' + r[1].trim());
  for (const x of browsers) await x.close(); try { fs.unlinkSync(oldHtml); } catch (e) {}
  console.log(`[${lang}] ${failed ? 'FAILED' : 'PASSED'}`); process.exit(failed ? 1 : 0);
})();
