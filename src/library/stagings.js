// Stagings: the sets. A staging is { fade, captions, slots, spots, defs, svg(L) }.
//   fade      colour of the flash when a scene cuts into this staging
//   captions  'top' (one chunk at a time over the scene) or 'card' (the chunks build up as the text of the card)
//   slots     where the cast stands, in the order of the script's cast list: x, y, sc (scale), dir (1 faces left, -1 mirrored),
//             enter (how the figure comes on when the scene's cut is "open": slides `dist` along `axis` between `from` and `to` seconds),
//             blink (seconds added to the person's blink phase), bubble (where this seat's speech bubble goes)
//   spots     named places a prop can go to, each with the layer it is drawn in
//   svg(L)    the drawing; L.props(layer) and L.fig(i) are filled in by the engine, so the order here is the stacking order
LIB.stagings['front'] = {   // a screen on the left, the lead beside it, three people in the front row with their backs to the camera edge
  fade: BG, captions: 'top',
  slots: [
    { x: 690, y: 932, sc: 1, dir: 1, blink: 0, enter: { axis: 'x', dist: 460, from: .1, to: .8 } },
    { x: 200, y: 1806, sc: 1.22, dir: -1, blink: 0, enter: { axis: 'y', dist: 520, from: .4, to: 1 } },
    { x: 540, y: 1792, sc: 1.22, dir: 1, blink: 0, enter: { axis: 'y', dist: 520, from: .55, to: 1.15 } },
    { x: 880, y: 1806, sc: 1.22, dir: 1, blink: 0, enter: { axis: 'y', dist: 520, from: .7, to: 1.3 } }],
  spots: { screen: { x: 72, y: 662, w: 456, h: 306, layer: 'screen' }, clock: { x: 908, y: 517, layer: 'badge' }, chip: { x: 800, y: 520, layer: 'badge' }, audience: { x: 310, y: 1120, layer: 'thought' } },
  defs: `<clipPath id="scr"><rect x="72" y="662" width="456" height="306" rx="8"/></clipPath>`,
  svg: function (L) { return `<circle cx="820" cy="800" r="520" fill="#E9DCC6"/><rect x="-60" y="1232" width="1200" height="760" fill="#E4D5BC"/>
    <g filter="url(#soft)"><rect x="50" y="640" width="500" height="350" rx="16" fill="${NAVY}"/><rect x="72" y="662" width="456" height="306" rx="8" fill="${PAPER}"/></g>
    <g clip-path="url(#scr)">${L.props('screen')}</g>
    ${L.props('badge')}${L.fig(0)}${L.props('thought')}${L.fig(1)}${L.fig(2)}${L.fig(3)}
    <g filter="url(#soft)"><rect x="-60" y="1756" width="1200" height="320" fill="${NAVY}"/></g><rect x="-60" y="1756" width="1200" height="14" fill="#fff" opacity=".12"/>`; }
};
LIB.stagings['side'] = {   // seen from the side: the lead standing on the left, three people behind a table on the right
  fade: BG, captions: 'top',
  slots: [
    { x: 170, y: 1262, sc: 1.15, dir: -1, blink: .4, bubble: { x: 290, y: 668, tail: -60, ox: 240, oy: 800, layer: 'top' } },
    { x: 570, y: 1356, sc: .96, dir: 1, blink: 0, bubble: { x: 560, y: 800, tail: 0, ox: 560, oy: 900, layer: 'top' } },
    { x: 770, y: 1344, sc: .96, dir: 1, blink: 0, bubble: { x: 765, y: 720, tail: 0, ox: 765, oy: 820, layer: 'top' } },
    { x: 968, y: 1356, sc: .96, dir: 1, blink: 0, bubble: { x: 960, y: 810, tail: 10, ox: 960, oy: 910, layer: 'top' } }],
  spots: { chip: { x: 300, y: 590, layer: 'top' }, wall: { dx: -95, floor: 1560, squash: .85, layer: 'top' } },
  defs: '',
  svg: function (L) { return `<circle cx="300" cy="1020" r="520" fill="#E9DCC6"/><rect x="-60" y="1560" width="1200" height="460" fill="#E4D5BC"/>
    ${L.fig(0)}${L.fig(1)}${L.fig(2)}${L.fig(3)}
    <g filter="url(#soft)"><rect x="440" y="1310" width="720" height="36" rx="8" fill="#18233A"/><rect x="472" y="1346" width="700" height="230" fill="${NAVY}"/></g>
    ${L.props('top')}`; }
};
LIB.stagings['end-card'] = {   // a navy card for the closing line: plain chunks are the title, the highlighted chunk is the punch line
  fade: NAVY, captions: 'card',
  slots: [],
  spots: { card: { layer: 'top' } },
  defs: '',
  svg: function (L) { return `<rect x="-60" y="-60" width="1200" height="2040" fill="${NAVY}"/>
    ${L.props('top')}`; }
};
