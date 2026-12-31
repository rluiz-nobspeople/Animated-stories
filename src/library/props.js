// Props: the small animated pieces a scene can place. Every prop made for a video stays here.
// A prop is { where, z, svg(id, it), draw(id, it, t), cues(it) }.
//   where  the place in the staging it goes to unless the record says otherwise (stagings.js lists the places each staging has)
//   z      stacking inside a layer; equal z stacks in the order the script declares them
//   it     the instance: { t0 start, t1 end or null, args, text, events: [{ t, t2, do, ... }], spot } with every time already in seconds
//   cues   sounds the prop makes, as [{ sfx, t }] (the sounds themselves are in audio.py)
function evs(it, name) { return it.events.filter(function (e) { return e.do == name; }); }

// ---- on the screen (the screen is 456 x 306; spot x, y is its top left corner) ----
LIB.props['chart'] = {
  where: 'screen', z: 0,   // three bars grow, then an arrow draws itself; done 1.7 s after it starts
  svg: function (id, it) { var x = it.spot.x, y = it.spot.y; return `<g id="${id}"><rect x="${x + 32}" y="${y + 34}" width="200" height="22" rx="6" fill="${NAVY}"/><rect x="${x + 32}" y="${y + 72}" width="130" height="12" rx="6" fill="${NAVY}" opacity=".3"/><rect id="${id}_b0" x="${x + 40}" y="${y + 204}" width="50" height="66" fill="${MUST}"/><rect id="${id}_b1" x="${x + 112}" y="${y + 168}" width="50" height="102" fill="${MUST}"/><rect id="${id}_b2" x="${x + 184}" y="${y + 130}" width="50" height="140" fill="${CORAL}"/><path id="${id}_arrow" d="M${x + 272},${y + 252} L${x + 384},${y + 124} M${x + 342},${y + 122} H${x + 386} V${y + 166}" fill="none" stroke="${CORAL}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100"/></g>`; },
  draw: function (id, it, t) { var by = it.spot.y + 270;
    [0, 1, 2].forEach(function (i) { var g = EASE.out(seg(t, it.t0 + .5 + i * .18, it.t0 + 1.1 + i * .18)); $(id + '_b' + i).setAttribute('transform', `translate(0,${by}) scale(1,${g}) translate(0,${-by})`); });
    $(id + '_arrow').setAttribute('stroke-dashoffset', 100 * (1 - EASE.out(seg(t, it.t0 + 1.1, it.t0 + 1.7)))); }
};
LIB.props['letter-card'] = {
  where: 'screen', z: 0,   // args: letter, solved (adds the green tick). The card breathes.
  svg: function (id, it) { var x = it.spot.x, y = it.spot.y; return `<g id="${id}"><rect x="${x + 32}" y="${y + 34}" width="200" height="22" rx="6" fill="${NAVY}"/><g id="${id}_card"><rect x="${x + 153}" y="${y + 98}" width="150" height="150" rx="14" fill="${TEAL}"/><text x="${x + 228}" y="${y + 214}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="120" fill="#fff">${it.args.letter}</text>${it.args.solved ? `<circle cx="${x + 308}" cy="${y + 98}" r="30" fill="#3E9B6E" stroke="#fff" stroke-width="6"/><path d="M${x + 294},${y + 98} l10,11 l19,-22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g></g>`; },
  draw: function (id, it, t) { var cx = it.spot.x + 228, cy = it.spot.y + 173; $(id + '_card').setAttribute('transform', `translate(${cx},${cy}) scale(${1 + .06 * Math.sin((t - it.t0) * 5)}) translate(${-cx},${-cy})`); }
};
LIB.props['blackout'] = {
  where: 'screen', z: 0,   // the screen goes dark between its "at" and its "until"
  svg: function (id, it) { var s = it.spot; return `<rect id="${id}" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="#141C2C" opacity="0"/>`; },
  draw: function (id, it, t) { $(id).setAttribute('opacity', .96 * EASE.io(seg(t, it.t0, it.t1))); }
};
LIB.props['flip-cards'] = {
  where: 'screen', z: 0,   // one card per "flip" event: a problem card (!) that turns into a mockup with a tick
  svg: function (id, it) { var sx = it.spot.x, sy = it.spot.y; return `<g id="${id}">${evs(it, 'flip').map(function (e, i) { var x = sx + 24 + i * 142; return `<g id="${id}_c${i}"><g id="${id}_p${i}"><rect x="${x}" y="${sy + 50}" width="124" height="206" rx="10" fill="#F6D9D2" stroke="${CORAL}" stroke-width="5"/><text x="${x + 62}" y="${sy + 184}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="96" fill="${CORAL}">!</text></g><g id="${id}_m${i}"><rect x="${x}" y="${sy + 50}" width="124" height="206" rx="10" fill="#fff" stroke="${NAVY}" stroke-width="5"/><rect x="${x + 14}" y="${sy + 66}" width="96" height="46" rx="5" fill="${[TEAL, MUST, CORAL][i % 3]}"/><path d="M${x + 14},${sy + 134} h96 M${x + 14},${sy + 156} h70 M${x + 14},${sy + 178} h84" stroke="${NAVY}" stroke-width="8" stroke-linecap="round" opacity=".35"/><circle cx="${x + 62}" cy="${sy + 222}" r="22" fill="#3E9B6E"/><path d="M${x + 51},${sy + 222} l8,9 l15,-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; }).join('')}</g>`; },
  draw: function (id, it, t) { var cy = it.spot.y + 153;
    evs(it, 'flip').forEach(function (e, i) { var fl = seg(t, e.t, e.t + .4), sx = Math.abs(Math.cos(fl * Math.PI)), cx = it.spot.x + 86 + i * 142, inn = EASE.out(seg(t, it.t0 + .2 + i * .1, it.t0 + .6 + i * .1));
      $(id + '_c' + i).setAttribute('transform', `translate(${cx},${cy + (1 - inn) * 260}) scale(${Math.max(.02, sx) * (1 + .08 * Math.sin(fl * Math.PI))},1) translate(${-cx},${-cy})`); $(id + '_p' + i).setAttribute('display', fl < .5 ? '' : 'none'); $(id + '_m' + i).setAttribute('display', fl < .5 ? 'none' : ''); }); },
  cues: function (it) { return evs(it, 'flip').map(function (e, i) { return { sfx: 'flip', t: e.t, i: i }; }); }
};

// ---- badges ----
LIB.props['clock'] = {
  where: 'clock', z: 10,   // args: shows (first reading). Events "show" change the reading (text); with pulse: true the chip swells and a bell rings.
  svg: function (id, it) { var x = it.spot.x, y = it.spot.y; return `<g id="${id}"><g filter="url(#soft)"><rect x="${x - 118}" y="${y - 47}" width="236" height="94" rx="47" fill="${NAVY}"/></g><circle id="${id}_dot" cx="${x - 70}" cy="${y}" r="13" fill="${CORAL}"/><text id="${id}_txt" x="${x - 42}" y="${y + 18}" font-family="Inter" font-weight="700" font-size="50" fill="${PAPER}">${it.args.shows}</text></g>`; },
  draw: function (id, it, t) { var x = it.spot.x, y = it.spot.y, tm = EASE.out(seg(t, it.t0 + .4, it.t0 + .9)), pulse = 1, txt = it.args.shows;
    evs(it, 'show').forEach(function (e) { if (t >= e.t) txt = e.text; if (e.pulse) pulse = 1 + .13 * Math.sin(Math.PI * seg(t, e.t, e.t + .45)); });
    $(id).setAttribute('transform', `translate(${x},${y}) scale(${(.7 + .3 * tm) * pulse}) translate(${-x},${-y})`); $(id).setAttribute('opacity', tm);
    $(id + '_txt').textContent = txt; $(id + '_dot').setAttribute('opacity', (t * 2 % 2) < 1 ? 1 : .25); },
  cues: function (it) { return evs(it, 'show').filter(function (e) { return e.pulse; }).map(function (e) { return { sfx: 'clock', t: e.t }; }); }
};
LIB.props['calendar-chip'] = {
  where: 'chip', z: 20,   // text: the label, per language. Pops in at "at".
  svg: function (id, it) { var x = it.spot.x, y = it.spot.y; return `<g id="${id}"><g filter="url(#soft)"><rect x="${x - 190}" y="${y - 52}" width="380" height="104" rx="52" fill="${NAVY}"/></g><rect x="${x - 152}" y="${y - 28}" width="52" height="54" rx="8" fill="${PAPER}"/><rect x="${x - 152}" y="${y - 28}" width="52" height="16" rx="6" fill="${CORAL}"/><text x="${x - 80}" y="${y + 17}" font-family="Inter" font-weight="700" font-size="${it.text.length > 9 ? 38 : 46}" fill="${PAPER}">${it.text}</text></g>`; },
  draw: function (id, it, t) { pop(id, t, it.t0, it.t1, it.spot.x, it.spot.y); }
};

// ---- thoughts and speech ----
function cloud(x, y) { return `<g fill="#fff"><ellipse cx="${x}" cy="${y}" rx="150" ry="84"/><circle cx="${x - 90}" cy="${y + 30}" r="60"/><circle cx="${x + 96}" cy="${y + 26}" r="64"/><circle cx="${x - 30}" cy="${y - 50}" r="70"/><circle cx="${x + 60}" cy="${y - 44}" r="60"/></g>`; }
function squig(x, y, c) { return `<path d="M${x - 46},${y - 22} h92 M${x - 46},${y} h70 M${x - 46},${y + 22} h84" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`; }
LIB.props['thought-cloud'] = {
  where: 'audience', z: 10,   // args: letter (in a coral disc), question (adds a "?")
  svg: function (id, it) { var x = it.spot.x, y = it.spot.y; return `<g id="${id}"><g filter="url(#soft)">${cloud(x, y)}</g><circle cx="${x - 160}" cy="${y + 120}" r="22" fill="#fff"/><circle cx="${x - 190}" cy="${y + 170}" r="13" fill="#fff"/><circle cx="${x - 48}" cy="${y - 8}" r="64" fill="${CORAL}"/><text x="${x - 48}" y="${y + 32}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="100" fill="#fff">${it.args.letter}</text>${it.args.question ? `<text x="${x + 62}" y="${y + 38}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="120" fill="${NAVY}">?</text>` : ''}</g>`; },
  draw: function (id, it, t) { pop(id, t, it.t0, it.t1, it.spot.x - 110, it.spot.y + 140); }
};
LIB.props['speech-bubble'] = {
  z: 10,   // from: the role who speaks (the staging knows where each seat's bubble goes). args: says "?" or "lines", color for the lines
  svg: function (id, it) { var s = it.spot, x = s.x, y = s.y, q = it.args.says == '?', w = q ? 190 : 170, h = q ? 170 : 120;
    var inner = q ? `<text x="${x}" y="${y + 46}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="130" fill="${CORAL}">?</text>` : squig(x, y, COLORS[it.args.color] || NAVY);
    return `<g id="${id}"><g filter="url(#soft)"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="34" fill="#fff"/><path d="M${x + s.tail - 22},${y + h / 2 - 4} L${x + s.tail},${y + h / 2 + 46} L${x + s.tail + 26},${y + h / 2 - 4}Z" fill="#fff"/></g>${inner}</g>`; },
  draw: function (id, it, t) { pop(id, t, it.t0, it.t1, it.spot.ox, it.spot.oy); }
};

// ---- metaphors ----
var SHARDS = [[440, 700, 530, 700, 520, 900, 440, 860], [440, 860, 520, 900, 530, 1080, 440, 1040], [440, 1040, 530, 1080, 500, 1250, 440, 1240], [500, 1250, 530, 1080, 530, 1400, 470, 1380], [440, 1240, 500, 1250, 470, 1380, 440, 1560], [470, 1380, 530, 1400, 530, 1560, 440, 1560]];
LIB.props['ice-wall'] = {
  where: 'wall', z: 30,   // grows from the floor when it starts. Events: "crack" (from at to until, up to "to" between 0 and 1) and "shatter".
  svg: function (id, it) { var s = it.spot; return `<g id="${id}" transform="translate(${s.dx},${s.floor}) scale(1,${s.squash}) translate(0,${-s.floor})"><g id="${id}_solid"><rect x="440" y="700" width="90" height="860" fill="#BFE3F3" opacity=".82"/><rect x="452" y="700" width="14" height="860" fill="#fff" opacity=".5"/></g>
      <path id="${id}_crack" d="M486,700 L470,860 L510,900 L474,1040 L522,1080 L490,1250 L516,1390 L478,1560 M470,860 L440,870 M510,900 L530,880 M474,1040 L440,1060 M490,1250 L530,1230" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" pathLength="100" stroke-dasharray="100"/>
      ${SHARDS.map(function (s, i) { return `<path id="${id}_sh${i}" d="M${s[0]},${s[1]} L${s[2]},${s[3]} L${s[4]},${s[5]} L${s[6]},${s[7]}Z" fill="#BFE3F3" stroke="#fff" stroke-width="4" opacity="0"/>`; }).join('')}</g>`; },
  draw: function (id, it, t) { var br = evs(it, 'shatter')[0], grow = EASE.out(seg(t, it.t0 + .15, it.t0 + 1.0)), cr = 0, x = br ? seg(t, br.t, br.t + .9) : 0;
    evs(it, 'crack').forEach(function (e) { cr = cr + (e.to - cr) * EASE[e.ease || 'io'](seg(t, e.t, e.t2)); });
    $(id + '_solid').setAttribute('transform', `translate(0,1560) scale(1,${Math.max(.001, grow)}) translate(0,-1560)`);
    $(id + '_crack').setAttribute('stroke-dashoffset', 100 * (1 - cr)); $(id + '_crack').setAttribute('opacity', x > 0 || grow < 1 ? 0 : 1); $(id + '_solid').setAttribute('opacity', x > 0 ? 0 : 1);
    SHARDS.forEach(function (s, i) { var dir = i % 2 ? 1 : -1, e = EASE.out(x); $(id + '_sh' + i).setAttribute('opacity', x > 0 ? 1 - x * x : 0); $(id + '_sh' + i).setAttribute('transform', `translate(${dir * e * (90 + i * 26)},${x * x * 520 - e * 80}) rotate(${dir * e * (40 + i * 12)},485,${760 + i * 140})`); }); },
  cues: function (it) { return evs(it, 'shatter').map(function (e) { return { sfx: 'shatter', t: e.t }; }); }
};
LIB.props['mountain'] = {
  where: 'card', z: 0,   // a range with a dotted trail to the summit. Event "flag": the flag goes up.
  svg: function (id) { return `<g id="${id}"><path d="M-60,1920 L260,1240 L420,1470 L640,1010 L1140,1920Z" fill="#2E3F5E"/><path d="M-60,1920 L120,1560 L330,1760 L640,1010 L800,1330 L940,1210 L1140,1560 L1140,1920Z" fill="#3A4F74"/>
    <path d="M640,1010 L584,1130 L620,1112 L650,1150 L680,1108 L712,1138Z" fill="${PAPER}"/><path id="${id}_trail" d="M120,1880 C260,1700 330,1640 420,1560 C500,1490 540,1300 632,1030" fill="none" stroke="${MUST}" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 22" />
    <g id="${id}_flag"><path d="M640,1010 V900" stroke="${PAPER}" stroke-width="8" stroke-linecap="round"/><path d="M640,902 L716,928 L640,956Z" fill="${CORAL}"/></g></g>`; },
  draw: function (id, it, t) { var f = evs(it, 'flag')[0], fl = f ? EASE.back(seg(t, f.t, f.t + .5)) : 1; $(id + '_flag').setAttribute('transform', `translate(640,1010) scale(1,${Math.max(0, fl)}) translate(-640,-1010)`); $(id + '_trail').setAttribute('stroke-dashoffset', -t * 30); }
};
