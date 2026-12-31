// The character rig: figure drawing, two-bone arms with inverse kinematics, pose interpolation, easing. See docs/MOTION.md.
// Nothing in here knows about a particular video.
var HEAD = 'M-62,-340 Q-62,-372 -30,-372 L30,-372 Q62,-372 62,-340 L62,-252 Q62,-205 18,-205 L-18,-205 Q-62,-205 -62,-252Z';
var TORSO = 'M-60,-222 Q0,-236 60,-222 C64,-130 54,-44 46,6 L-46,6 C-54,-44 -64,-130 -60,-222Z';
var EYES = [[-36, -300], [8, -300]], L1 = 96, L2 = 96, SH = { F: [-48, -198], N: [50, -198] };
function fig(id, o) {
  var k = o.skin, ks = o.skinS;
  function armEl(w) {
    return `<path id="${id}a${w}" fill="none" stroke="${o.top}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 2px 0 ${o.topS})"/><path id="${id}c${w}" fill="none" stroke="${PAPER}" stroke-width="30"/>
    <g id="${id}h${w}">${w == 'F' ? `<path id="${id}ptr" d="M0,-10 L0,-150" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/><g id="${id}pad"><rect x="-44" y="-74" width="64" height="84" rx="6" fill="${PAPER}" stroke="${NAVY}" stroke-width="5"/><path d="M-32,-52 h40 M-32,-36 h40 M-32,-20 h26" stroke="${NAVY}" stroke-width="4" opacity=".5"/></g><rect id="${id}ix" x="-6" y="-46" width="12" height="34" rx="6" fill="${k}"/>` : `<g id="${id}ph"><rect x="-22" y="-62" width="44" height="78" rx="8" fill="${INK}"/><rect x="-17" y="-56" width="34" height="62" rx="4" fill="#8FC4EA"/></g>`}
    <circle r="17" fill="${k}" stroke="${ks}" stroke-width="2.5"/><ellipse cx="-15" cy="-6" rx="7" ry="11" fill="${k}" transform="rotate(-30 -15 -6)"/></g>`;
  }
  var g = `<g id="${id}"><defs><clipPath id="${id}cp"><path d="${HEAD}"/></clipPath></defs>${o.legs ? `<ellipse id="${id}shd" cx="-6" cy="298" rx="100" ry="13" fill="#000" opacity=".13"/>` : ''}<g id="${id}body">`;
  if (o.legs) g += `<path d="M-42,-8 L-2,-8 L-20,282 L-40,282Z M2,-8 L42,-8 L34,282 L14,282Z" fill="${o.legs}"/><path d="M-44,280 q-34,2 -40,18 L-16,298 L-16,280Z M10,280 q-34,2 -40,18 L38,298 L38,280Z" fill="#5A3A28"/>`;
  g += `<g id="${id}up"><path d="${TORSO}" fill="${o.top}"/>`;
  g += o.kind == 'blazer' ? `<path d="M-34,-226 L-10,-120 L16,-226Z" fill="${PAPER}"/><path d="M-13,-196 L-5,-196 L-3,-138 L-9,-126 L-15,-138Z" fill="${CORAL}"/><path d="M-34,-226 L-10,-120 L-44,-170Z M16,-226 L-10,-120 L30,-168Z" fill="${o.topS}"/>` : `<path d="M-44,-224 Q-8,-196 30,-226 L30,-232 L-44,-230Z" fill="${o.topS}"/>`;
  g += armEl('F') + `<g id="${id}hd">${o.hairBack ? `<path d="${o.hairBack}" fill="${o.hair}"/>` : ''}<ellipse cx="64" cy="-286" rx="10" ry="17" fill="${ks}"/><path d="${HEAD}" fill="${k}"/>`;
  if (o.beard) g += `<g clip-path="url(#${id}cp)"><path d="M-70,-262 C-40,-250 -30,-262 -14,-258 C4,-262 30,-250 70,-270 L70,-190 L-70,-190Z" fill="${o.hair}"/></g>`;
  g += Array.isArray(o.hairFront) ? `<g fill="${o.hair}">${o.hairFront.map(function (c) { return `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`; }).join('')}</g>` : `<path d="${o.hairFront}" fill="${o.hair}"/>`;
  EYES.forEach(function (e, i) { g += `<ellipse cx="${e[0]}" cy="${e[1]}" rx="12" ry="14" fill="#fff"/><circle id="${id}pu${i}" r="5.5" fill="${INK}"/><rect id="${id}lid${i}" x="${e[0] - 14}" y="${e[1] - 16}" width="28" height="0" fill="${k}"/><path id="${id}ll${i}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path id="${id}b${i}" stroke="${o.beard ? INK : o.hair}" stroke-width="6" stroke-linecap="round"/>`; });
  g += `<path d="M-20,-292 L-32,-266 L-18,-262" fill="none" stroke="${ks}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path id="${id}mo" fill="none" stroke="${o.beard ? '#EADDCB' : INK}" stroke-width="5" stroke-linecap="round"/><ellipse id="${id}mo2" cx="-15" cy="-238" rx="11" ry="0" fill="${INK}"/>`;
  if (o.glasses) g += `<g fill="none" stroke="${INK}" stroke-width="5"><circle cx="-36" cy="-300" r="19"/><circle cx="8" cy="-300" r="19"/><path d="M-17,-302 Q-14,-306 -11,-302 M27,-302 L62,-296"/></g>`;
  if (o.sweat) g += `<path id="${id}sw" d="M56,-352 q15,22 0,38 q-15,-16 0,-38Z" fill="#8FC4EA" opacity="0"/>`;
  return g + `</g>` + armEl('N') + `</g></g></g>`;
}

function $(i) { return document.getElementById(i); }
function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function seg(t, a, b) { return cl((t - a) / (b - a)); }
var EASE = { io: function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out: function (x) { return 1 - Math.pow(1 - x, 3); }, over: function (x) { return x < .7 ? EASE.io(x / .7) * 1.07 : 1.07 - .07 * EASE.io((x - .7) / .3); }, back: function (x) { var c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); } };
// every channel a pose can set, with its value at rest
var REST = { F: [-58, -12], N: [60, -12], lean: 0, head: 0, bob: 0, sq: 0, brow: 0, browY: 0, smile: .2, lid: 0, px: 0, py: 0, pointF: 0, open: 0, ptr: 0, pad: 0, ph: 0, sw: 0 };
function P(o, base) { var r = {}, b = base || REST; for (var k in REST) r[k] = (o && k in o) ? o[k] : b[k]; return r; }
function toPolar(w, p) { var s = SH[w], dx = p[0] - s[0], dy = p[1] - s[1]; return [Math.atan2(dy, dx), Math.hypot(dx, dy)]; }
function lerpHand(w, a, b, u) { var A = toPolar(w, a), B = toPolar(w, b), da = B[0] - A[0]; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; var ang = A[0] + da * u, r = A[1] + (B[1] - A[1]) * u, s = SH[w]; return [s[0] + Math.cos(ang) * r, s[1] + Math.sin(ang) * r]; }
function cands(w, H) { var s = SH[w], dx = H[0] - s[0], dy = H[1] - s[1], d0 = Math.max(1e-6, Math.hypot(dx, dy)), d = Math.max(6, Math.min(L1 + L2 - 1, d0)), k = d / d0; dx *= k; dy *= k; var h = Math.sqrt(Math.max(0, L1 * L1 - d * d / 4)); return { mx: s[0] + dx / 2, my: s[1] + dy / 2, nx: -dy / d, ny: dx / d, h: h, H: [s[0] + dx, s[1] + dy] }; }
function side(w, H) { var c = cands(w, H), o = w == 'N' ? 1 : -1; function sc(g) { return (c.my + g * c.ny * c.h) + .8 * o * (c.mx + g * c.nx * c.h); } return sc(1) >= sc(-1) ? 1 : -1; }
// ch.keys is a list of [time, pose, ease]; ch.extra(t, pose) layers the running motions on top
function poseAt(ch, t) {
  var k = ch.keys, i = 1; while (i < k.length - 1 && t > k[i][0]) i++;
  var a = k[i - 1], b = k[i], u = cl((t - a[0]) / Math.max(1e-6, b[0] - a[0])), e = EASE[b[2] || 'io'](u), es = EASE.io(u), r = {};
  for (var c in REST) r[c] = (c == 'F' || c == 'N') ? lerpHand(c, a[1][c], b[1][c], e) : a[1][c] + (b[1][c] - a[1][c]) * e;
  r.sF = side('F', a[1].F) + (side('F', b[1].F) - side('F', a[1].F)) * es; r.sN = side('N', a[1].N) + (side('N', b[1].N) - side('N', a[1].N)) * es;
  if (ch.extra) ch.extra(t, r); return r;
}
var PROBE = {};   // elbow and hand of every arm drawn, read by `render.js check`
function drawChar(ch, t) {
  var id = ch.id, p = poseAt(ch, t), ph = poseAt(ch, t - .07), b = ch.base(t);
  $(id).setAttribute('transform', `translate(${b.x},${b.y}) scale(${b.sc * b.dir},${b.sc})`);
  $(id + 'body').setAttribute('transform', `translate(0,${298 + p.bob}) scale(${1 + p.sq},${1 - p.sq}) translate(0,-298)`);
  $(id + 'up').setAttribute('transform', `rotate(${p.lean})`); $(id + 'hd').setAttribute('transform', `rotate(${ph.head},0,-215)`);
  PROBE[ch.label] = {};
  ['F', 'N'].forEach(function (w) {
    var c = cands(w, p[w]), sg = w == 'F' ? p.sF : p.sN, E = [c.mx + c.nx * c.h * sg, c.my + c.ny * c.h * sg], H = c.H, s = SH[w];
    $(id + 'a' + w).setAttribute('d', `M${s[0]},${s[1]} L${E[0]},${E[1]} L${H[0]},${H[1]}`);
    var fl = Math.max(1, Math.hypot(H[0] - E[0], H[1] - E[1])), ux = (H[0] - E[0]) / fl, uy = (H[1] - E[1]) / fl;
    $(id + 'c' + w).setAttribute('d', `M${H[0] - ux * 30},${H[1] - uy * 30} L${H[0] - ux * 16},${H[1] - uy * 16}`);
    $(id + 'h' + w).setAttribute('transform', `translate(${H[0]},${H[1]}) rotate(${Math.atan2(uy, ux) * 180 / Math.PI + 90})`);
    PROBE[ch.label][w] = { E: E, H: H, far: Math.hypot(p[w][0] - H[0], p[w][1] - H[1]) > .5 };
  });
  $(id + 'ix').setAttribute('opacity', cl(p.pointF * 1.4)); $(id + 'ptr').setAttribute('opacity', cl(p.ptr)); $(id + 'pad').setAttribute('opacity', cl(p.pad * 1.5)); $(id + 'ph').setAttribute('opacity', cl(p.ph * 1.5));
  var bl = ch.blink ? ch.blink(t) : 0;
  EYES.forEach(function (e, i) {
    var lid = cl(Math.max(p.lid, bl)), h = 30 * lid, inner = i == 0 ? 1 : -1, by = e[1] - 26 + p.browY;
    $(id + 'pu' + i).setAttribute('cx', e[0] - 3 + p.px); $(id + 'pu' + i).setAttribute('cy', e[1] + 1 + p.py);
    $(id + 'lid' + i).setAttribute('height', h); $(id + 'll' + i).setAttribute('d', lid > .12 ? `M${e[0] - 13},${e[1] - 16 + h} L${e[0] + 13},${e[1] - 16 + h}` : '');
    $(id + 'b' + i).setAttribute('d', `M${e[0] - 13},${by + inner * p.brow * 6} L${e[0] + 13},${by - inner * p.brow * 6}`);
  });
  var sm = p.smile * 10, op = cl(p.open); $(id + 'mo').setAttribute('d', `M-34,${-242 - sm * .3} Q-16,${-242 + sm} 2,${-242 - sm * .3}`); $(id + 'mo').setAttribute('opacity', 1 - cl(op * 3));
  $(id + 'mo2').setAttribute('ry', 16 * op); $(id + 'mo2').setAttribute('cy', -238 + 4 * op);
  var sw = $(id + 'sw'); if (sw) { var d = p.sw % 1; sw.setAttribute('opacity', p.sw <= 0 ? 0 : cl(d * 6) * cl((1 - d) * 5)); sw.setAttribute('transform', `translate(0,${d * d * 80})`); }
}
function blinker(period, phase) { return function (t) { var x = ((t + phase) % period + period) % period, d = Math.abs(x - period / 2); return d < .11 ? 1 - d / .11 : 0; }; }
// scale in with a small overshoot at time a, and out again at time b (b null: stays)
function pop(id, t, a, b, ox, oy) { var u = EASE.back(seg(t, a, a + .35)) * (b == null ? 1 : 1 - EASE.io(seg(t, b, b + .25))); $(id).setAttribute('transform', `translate(${ox},${oy}) scale(${Math.max(0, u)}) translate(${-ox},${-oy})`); $(id).setAttribute('opacity', cl(u * 2)); }
