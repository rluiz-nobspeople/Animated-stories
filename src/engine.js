// The player. Reads window.CONTENT (a script.json, see docs/SCENE_SPEC.md) and window.TIMING (the measured length of every
// narration line in one language), builds the scenes out of the library and exposes window.seek(t), window.TOTAL, window.META.
// Nothing in here knows about a particular video: a new video is a new script.json.
(function () {
  function fail(msg) { throw new Error('script.json: ' + msg); }
  var C = window.CONTENT, TM = window.TIMING;
  if (!C || !TM) fail('no content loaded. Run: node src/use.js content/<slug> <lang>');
  var LANG = TM.lang, D = TM.durs, SC = C.scenes, PRE = .35, POST = .45, TAIL = 1.4;
  if (D.length != SC.length) fail('timing has ' + D.length + ' lines and the script has ' + SC.length + ' scenes');

  // ---------- time: everything hangs on the measured length of each line ----------
  var S = [], acc = 0; D.forEach(function (d) { S.push(acc + PRE); acc += PRE + d + POST; }); var TOTAL = acc + TAIL;
  function T(i, f) { return S[i - 1] + D[i - 1] * f; } function W(i) { return i > D.length ? acc : S[i - 1] - PRE; }
  // "at" in a record: a number is a fraction of this scene's line; "in" and "out" are the cuts into and out of the scene,
  // optionally with a short offset in seconds ("in+0.15", "out-0.2")
  function when(n, v, what) {
    if (typeof v == 'number') return T(n, v);
    var m = /^(in|out)([+-]\d*\.?\d+)?$/.exec(v); if (!m) fail('scene ' + n + ': cannot read the time ' + JSON.stringify(v) + ' of ' + what);
    var b = W(m[1] == 'in' ? n : n + 1); return m[2] ? b + parseFloat(m[2]) : b;
  }

  // ---------- cast and stagings ----------
  var ROLES = (C.cast || []).map(function (c) { if (!LIB.cast[c.character]) fail('cast: no character "' + c.character + '" in the library'); return c.role; });
  var STG = [], opened = {};   // stagings in order of first use; the time each one opens with its entrance
  SC.forEach(function (s, i) {
    var n = i + 1; if (s.n != n) fail('scene ' + n + ' is numbered ' + s.n);
    if (!LIB.stagings[s.staging]) fail('scene ' + n + ': no staging "' + s.staging + '" in the library');
    if (STG.indexOf(s.staging) < 0) STG.push(s.staging);
    if (['open', 'none', 'fade'].indexOf(s.cut) < 0) fail('scene ' + n + ': cut must be "open", "none" or "fade"');
    if (s.cut == 'open') opened[s.staging] = W(n);
    if (!s.captions || !s.captions[LANG]) fail('scene ' + n + ': no captions for "' + LANG + '"');
    if (!s.music) fail('scene ' + n + ': no music mood');
  });
  var CUTS = []; SC.forEach(function (s, i) { if (s.cut == 'fade') CUTS.push(i + 1); });

  // ---------- characters: one track of poses and motions per role in each staging ----------
  var CH = [], track = {};
  STG.forEach(function (st, si) {
    var def = LIB.stagings[st], used = {};
    SC.forEach(function (s) { if (s.staging == st) for (var r in s.cast || {}) used[r] = 1; });
    ROLES.forEach(function (role, ri) {
      if (!used[role]) return;
      var slot = def.slots[ri]; if (!slot) fail('staging "' + st + '" has no place for "' + role + '" (it seats ' + def.slots.length + ')');
      var who = LIB.cast[C.cast[ri].character];
      var ch = { id: 'f' + si + '_' + ri, label: st + '/' + role, staging: st, slot: ri, who: who, raw: [], mo: [], blink: blinker(who.blink[0], who.blink[1] + slot.blink) };
      ch.base = function (t) {
        var x = slot.x, y = slot.y, e = slot.enter;
        if (e) { var t0 = st in opened ? opened[st] : -1e9, off = (1 - EASE.out(seg(t, t0 + e.from, t0 + e.to))) * e.dist; if (e.axis == 'x') x = x + off; else y = y + off; }
        return { x: x, y: y, sc: slot.sc, dir: slot.dir };
      };
      ch.extra = function (t, p) {
        ch.mo.forEach(function (m) { var d = LIB.motions[m.name]; if (d.once ? (t - m.t0 > 0 && t - m.t0 < d.once) : (t > m.t0 && t < m.t1)) d.run(t, m, p, who); });
      };
      CH.push(ch); track[st + '/' + role] = ch;
    });
  });
  SC.forEach(function (s, i) {
    var n = i + 1;
    for (var role in s.cast || {}) {
      var ch = track[s.staging + '/' + role], where = 'scene ' + n + ', ' + role;
      if (!ch) fail(where + ': not in the cast list');
      s.cast[role].forEach(function (e) {
        function running(name) { for (var j = ch.mo.length - 1; j >= 0; j--) if (ch.mo[j].name == name) return ch.mo[j]; fail(where + ': "' + name + '" was never started'); }
        function start(name, t0, t1) { if (!LIB.motions[name]) fail(where + ': no motion "' + name + '" in the library'); ch.mo.push({ name: name, t0: t0, t1: t1, tf: t0 }); }
        if ('stop' in e) { running(e.stop).t1 = when(n, e.at, where); return; }
        if ('full' in e) { running(e.full).tf = when(n, e.at, where); return; }
        if (!('pose' in e)) { if (!e.motion) fail(where + ': an entry needs a pose, a motion, a stop or a full'); start(e.motion, when(n, e.at, where), 'until' in e ? when(n, e.until, where) : Infinity); return; }
        // a pose. Without "at" it is the pose the character has had since the film began (only as their first entry)
        if (!('at' in e) && ch.raw.length) fail(where + ': only the first pose of a character may leave out "at"');
        var t = 'at' in e ? when(n, e.at, where) : 0, def = e.pose == 'hold' ? null : LIB.poses[e.pose];
        if (e.pose != 'hold' && !def) fail(where + ': no pose "' + e.pose + '" in the library');
        if (e.ease && !EASE[e.ease]) fail(where + ': no easing "' + e.ease + '"');
        var o = {}, k; for (k in def || {}) o[k] = def[k]; for (k in e.with || {}) { if (!(k in REST)) fail(where + ': "' + k + '" is not a pose channel'); o[k] = e.with[k]; }
        ch.raw.push({ t: t, o: o, layered: !def || def.layer, ease: e.ease, where: where });
        if ('hold' in e) ch.raw.push({ t: when(n, e.hold, where), o: {}, layered: 1, where: where });
        if (e.motion) start(e.motion, t, 'hold' in e ? when(n, e.hold, where) : Infinity);
      });
    }
  });
  CH.forEach(function (ch) {
    if (ch.raw.length < 2) fail(ch.label + ': a character needs at least two poses');
    var prev = P({}), last = -Infinity;
    ch.keys = ch.raw.map(function (r) { if (r.t < last) fail(r.where + ': poses are out of order in time'); last = r.t; var p = P(r.o, r.layered ? prev : REST); prev = p; return [r.t, p, r.ease]; });
  });

  // ---------- props: declared in one scene, kept in later ones ----------
  var PROPS = [], byId = {};
  SC.forEach(function (s, i) {
    var n = i + 1, st = LIB.stagings[s.staging];
    function events(it, list) { (list || []).forEach(function (e) { var x = {}; for (var k in e) x[k] = e[k]; x.t = when(n, e.at, it.id); x.t2 = 'until' in e ? when(n, e.until, it.id) : null; it.events.push(x); }); }
    (s.screen || []).map(function (r) { return [r, 'screen']; }).concat((s.props || []).map(function (r) { return [r, null]; })).forEach(function (pair) {
      var r = pair[0], it;
      if (r.keep) {
        it = byId[r.keep]; if (!it) fail('scene ' + n + ': keeps "' + r.keep + '", which no earlier scene has');
        if (it.staging != s.staging) fail('scene ' + n + ': "' + r.keep + '" belongs to the staging "' + it.staging + '"');
        if ('until' in r) it.t1 = when(n, r.until, it.id);
      } else {
        var def = LIB.props[r.prop]; if (!def) fail('scene ' + n + ': no prop "' + r.prop + '" in the library');
        var id = r.id || r.prop; if (byId[id]) fail('scene ' + n + ': there is already a prop called "' + id + '" (give this one an "id", or "keep" the earlier one)');
        var spot;
        if (r.from) { var ri = ROLES.indexOf(r.from); spot = ri >= 0 && st.slots[ri] && st.slots[ri].bubble; if (!spot) fail('scene ' + n + ': "' + r.from + '" has no speech bubble place in the staging "' + s.staging + '"'); }
        else { var w = pair[1] || r.where || def.where; spot = st.spots[w]; if (!spot) fail('scene ' + n + ': the staging "' + s.staging + '" has no place "' + w + '" for the prop "' + r.prop + '"'); }
        var text = r.text && typeof r.text == 'object' ? r.text[LANG] : r.text; if (r.text && text == null) fail('scene ' + n + ': "' + id + '" has no text for "' + LANG + '"');
        it = byId[id] = { id: id, dom: 'p' + PROPS.length, def: def, staging: s.staging, spot: spot, order: PROPS.length, scenes: {}, t0: when(n, 'at' in r ? r.at : 'in', id), t1: 'until' in r ? when(n, r.until, id) : null, args: r.args || {}, text: text, events: [] };
        PROPS.push(it);
      }
      it.scenes[n] = 1; events(it, r.events);
    });
  });

  // ---------- captions ----------
  var TXT = SC.map(function (s) { return s.captions[LANG].map(function (c) { return c.replace(/\*([^*]+)\*/g, '<b>$1</b>'); }); });
  function plain(c) { return c.replace(/<[^>]+>/g, ''); }
  var CARD = {};   // for 'card' stagings: when each chunk comes in
  SC.forEach(function (s, i) { if (LIB.stagings[s.staging].captions == 'card') { var at = s.captions.at; if (!at || at.length != TXT[i].length) fail('scene ' + (i + 1) + ': a card needs captions.at with one time per chunk'); CARD[i + 1] = at.map(function (a) { return when(i + 1, a, 'captions'); }); } });

  // ---------- sound: music sections and cues for audio.py ----------
  var sections = []; SC.forEach(function (s, i) { if (!i || s.music != SC[i - 1].music) sections.push({ mood: s.music, start: W(i + 1) }); });
  var cues = CUTS.map(function (c) { return { sfx: 'cut', t: W(c) }; });
  PROPS.forEach(function (it) { if (it.def.cues) cues = cues.concat(it.def.cues(it)); });
  for (var cn in CARD) TXT[cn - 1].forEach(function (c, j) { if (/^<b>.*<\/b>$/.test(c)) cues.push({ sfx: 'end', t: CARD[cn][j] }); });

  // ---------- the page ----------
  function layer(st) {
    return {
      props: function (name) { return PROPS.filter(function (it) { return it.staging == st && it.spot.layer == name; }).sort(function (a, b) { return a.def.z - b.def.z || a.order - b.order; }).map(function (it) { return it.def.svg(it.dom, it); }).join(''); },
      fig: function (i) { var ch = CH.filter(function (c) { return c.staging == st && c.slot == i; })[0]; return ch ? fig(ch.id, ch.who.look) : ''; }
    };
  }
  document.getElementById('stage').innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>
  ${DEFS}
  ${STG.map(function (st) { return LIB.stagings[st].defs; }).join('')}</defs>
  <g id="world">
  ${STG.map(function (st, i) { return `<g id="st${i}">${LIB.stagings[st].svg(layer(st))}</g>`; }).join('\n  ')}
  </g><rect id="fade" width="1080" height="1920" fill="${BG}" opacity="0"/><rect width="1080" height="1920" filter="url(#grain)"/></svg><div id="cap"></div><div id="end"></div>`;

  function scene(t) { for (var i = D.length; i >= 1; i--) if (t >= W(i)) return i; return 1; }
  window.seek = function (t) {
    var sc = scene(t), st = SC[sc - 1].staging;
    STG.forEach(function (s, i) { $('st' + i).setAttribute('display', s == st ? '' : 'none'); });
    // a slow push in over every scene
    var u = seg(t, W(sc), W(sc + 1)); $('world').setAttribute('transform', `translate(540,1000) scale(${1 + .035 * u}) translate(-540,-1000)`);
    // cuts flash in the colour of the staging they go to
    var f = 0, col = LIB.stagings[st].fade; CUTS.forEach(function (c) { var x = 1 - Math.abs(t - W(c)) / .14; if (x > 0) col = LIB.stagings[SC[c - 1].staging].fade; f = Math.max(f, x); });
    $('fade').setAttribute('opacity', cl(f)); $('fade').setAttribute('fill', col);
    // captions
    var cap = $('cap'), end = $('end'), ch = TXT[sc - 1];
    if (CARD[sc]) {
      cap.innerHTML = '';
      end.innerHTML = ch.map(function (c, j) {
        var m = /^<b>(.*)<\/b>$/.exec(c), a0 = CARD[sc][j];
        if (m) { var b = EASE.back(seg(t, a0, a0 + .5)); return `<b style="opacity:${cl(b * 2)};transform:scale(${.85 + .15 * b});transform-origin:left center">${m[1]}</b>`; }
        var a = EASE.out(seg(t, a0, a0 + .5)); return `<span style="display:block;opacity:${a};transform:translateY(${(1 - a) * 40}px)">${c}</span>`;
      }).join('');
    } else {
      end.innerHTML = ''; var tot = ch.reduce(function (s, c) { return s + plain(c).length + 6; }, 0), accu = 0, cur = 0, st0 = 0;
      for (var i = 0; i < ch.length; i++) { var len = plain(ch[i]).length + 6, a0 = T(sc, accu / tot); if (t >= a0 - .12) { cur = i; st0 = a0 - .12; } accu += len; }
      var e = EASE.out(seg(t, st0, st0 + .28)); cap.innerHTML = t < W(sc) + .1 ? '' : `<span style="display:block;opacity:${e};transform:translateY(${(1 - e) * 30}px)">${ch[cur]}</span>`;
    }
    PROPS.forEach(function (it) { var on = it.staging == st && it.scenes[sc]; $(it.dom).setAttribute('display', on ? '' : 'none'); if (on) it.def.draw(it.dom, it, t); });
    CH.forEach(function (c) { if (c.staging == st) drawChar(c, t); });
    return { sc: sc, probe: PROBE };
  };
  window.TOTAL = TOTAL;
  window.META = { slug: C.slug, lang: LANG, S: S, D: D, W: SC.map(function (s, i) { return W(i + 1); }), cuts: CUTS.map(W), sections: sections, cues: cues };
  window.seek(0);
})();
