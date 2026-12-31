// Named poses. A pose sets some of the channels in REST (rig.js); the rest stay at rest.
// Hands (F far arm, N near arm) are targets in the figure's own space, so a pose works mirrored.
// "layer: 1" marks a pose that is put on top of the pose before it instead of starting from rest.
LIB.poses = {
  rest: {},
  // presenting (these hold the pointer: ptr)
  point: { F: [-222, -236], pointF: 0, ptr: 1, lean: -4, head: -5, px: -3, smile: .7, brow: -.2, browY: -3 },
  'point-low': { F: [-150, -110], ptr: 1, head: 4, brow: 1, browY: -4, smile: -.5, py: 4, px: 3 },
  neck: { F: [-120, -80], ptr: 1, N: [80, -338], head: 8, lean: 2, brow: 1, browY: -4, smile: -.6, py: 4, px: 2 },
  stop: { F: [-92, -40], N: [92, -44], ptr: 1, head: 3, brow: .5, browY: -3, smile: -.2, py: 3 },
  // talking with someone
  uneasy: { brow: .4, browY: -3, smile: 0 },
  ask: { F: [-176, -196], lean: -6, head: -3, brow: .5, browY: -7, smile: .25, px: -3 },
  listen: { lean: -9, head: -6, N: [-44, -226], brow: .2, browY: -4, smile: .15, px: -3 },
  notes: { F: [-104, -150], N: [-64, -166], pad: 1, lean: -5, head: -9, py: 5, px: -2, smile: .2 },
  warm: { smile: .8, brow: .3, browY: -5, px: -3 },
  give: { F: [-196, -176], lean: -6, smile: 1, brow: .4, browY: -7, px: -3 },
  // audience, bored
  chin: { N: [-44, -226], F: [-70, -40], head: 6, lid: .55, brow: -.3, browY: 4, smile: -.2, lean: -3, py: 3 },
  cross: { F: [28, -116], N: [-30, -100], lid: .5, brow: -.6, browY: 4, smile: -.3, head: -2, py: 3 },
  phone: { N: [-40, -124], F: [-64, -60], ph: 1, head: -9, py: 6, lid: .45, brow: -.2, smile: -.1 },
  table: { F: [-66, -18], N: [62, -18], lid: .4, brow: -.2, browY: 2, smile: -.1, py: 3 },
  // audience, won over
  wake: { F: [-66, -18], N: [62, -18], lid: .1, brow: .3, browY: -5, smile: 0, head: 0 },
  attentive: { F: [-66, -18], N: [62, -18], lid: 0, brow: .3, browY: -6, smile: .35, lean: -4, px: -2, py: -2 },
  happy: { F: [-66, -18], N: [62, -18], brow: .5, browY: -8, smile: 1, lean: -5, px: -2, py: -2 },
  'hands-up': { F: [-150, -304], N: [152, -304], smile: 1, browY: -9, brow: .5, bob: -8 },
  chest: { N: [-12, -150], F: [-66, -18], smile: .9, browY: -7, brow: .4, lean: -4 },
  clap: { F: [-74, -176], N: [-30, -176], smile: 1, browY: -8, brow: .5, lean: -5 },
  // layered on the pose before
  ready: { layer: 1, F: [-30, -70] },                                   // the small move the other way before a point or an ask
  sink: { layer: 1, bob: 5, lid: .25 },                                 // shoulders drop, eyes half close
  yawn: { layer: 1, open: 1, head: -8, lid: .95, browY: -5 },
  'eyes-up': { layer: 1, lid: .15, brow: .2, browY: -4, head: 0 },      // looks up without moving the arms
  'glance-up': { layer: 1, head: -1, py: -1, lid: .1, browY: -4, brow: .2 },
  'say-hand': { layer: 1, N: [96, -226], open: 0, smile: .4, browY: -7, brow: .3 },
  'say-point': { layer: 1, F: [-150, -150], pointF: 1, smile: .3, browY: -6 },
  'say-open': { layer: 1, F: [-130, -160], N: [120, -160], smile: .3, browY: -7, brow: .5 }
};
