// The motion check: samples every frame and reports, per arm, the peak hand speed, the worst elbow jump and how often the hand
// target was out of reach (docs/MOTION.md). Used by `render.js check` and by scripts/accept.js.
exports.motionCheck = async function (page, total, fps) {
  const n = Math.round(total * fps); let prev = null; const worst = {};
  for (let i = 0; i < n; i++) { const r = await page.evaluate(tt => window.seek(tt), i / fps); const cur = JSON.parse(JSON.stringify(r));
    if (prev && prev.sc === cur.sc) for (const id in cur.probe) { if (!prev.probe[id]) continue; for (const w of ['F', 'N']) { const a = prev.probe[id][w], b = cur.probe[id][w]; const hj = Math.hypot(b.H[0] - a.H[0], b.H[1] - a.H[1]), ej = Math.hypot(b.E[0] - a.E[0], b.E[1] - a.E[1]);
      const k = id + ' ' + w; worst[k] = worst[k] || { v: 0, ej: 0, far: 0, tv: 0, te: 0 }; if (hj * fps > worst[k].v) { worst[k].v = hj * fps; worst[k].tv = i / fps; } if (ej - hj > worst[k].ej) { worst[k].ej = ej - hj; worst[k].te = i / fps; } if (b.far) worst[k].far++; } }
    prev = cur; }
  // one row per arm: [label, the numbers as printed]
  return Object.keys(worst).map(k => { const w = worst[k]; const flag = (w.v > 2800 || w.ej > 14 || w.far > 0) ? '  <-- FLAG' : '';
    return [k, ['vmax', String(Math.round(w.v)).padStart(5), '@' + w.tv.toFixed(2), ' elbowJump', w.ej.toFixed(1).padStart(5), '@' + w.te.toFixed(2), ' outOfReach', w.far, flag].join(' ')]; });
};
