// Motions: small continuous movements layered on top of the poses while they run.
// run(t, m, p, who): t seconds, m = { t0 start, t1 stop, tf "full" mark }, p the pose to change, who the cast entry (for the personal rhythm).
// once: a one-shot of that many seconds, started by each entry.
LIB.motions = {
  sway: { run: function (t, m, p) { p.F = [p.F[0], p.F[1] + Math.sin((t - m.t0) * 7) * 10]; } },                      // the pointing hand bobs
  rub: { run: function (t, m, p) { var r = Math.sin(t * 13) * 4; p.N = [p.N[0] + r, p.N[1] + r * .4]; } },             // rubbing the back of the neck
  sweat: { run: function (t, m, p) { p.sw = ((t - m.t0) / 1.9) % 1 + .001; } },                                        // a drop every 1.9 s
  tap: { once: .4, run: function (t, m, p) { var d = t - m.t0; p.F = [p.F[0] - Math.sin(d / .4 * Math.PI) * 10, p.F[1]]; p.head -= Math.sin(d / .4 * Math.PI) * 3; } },
  doze: { run: function (t, m, p) { var dz = EASE.io(seg(t, m.t0, m.tf)); p.lid = Math.min(.98, p.lid + .43 * dz); p.head += 8 * dz; p.bob += 9 * dz; } },   // nods off between start and "full", snaps back at stop
  scroll: { run: function (t, m, p) { p.N = [p.N[0], p.N[1] + Math.sin(t * 8) * 3]; } },                               // thumb on the phone
  nod: { run: function (t, m, p) { p.head += Math.sin((t - m.t0) * Math.PI * 2 / .45) * 3.5; } },
  write: { run: function (t, m, p) { p.N = [p.N[0] + Math.sin(t * 16) * 7, p.N[1] + Math.cos(t * 11) * 3]; } },        // scribbling on the notepad
  talk: { run: function (t, m, p, who) { p.open = .5 + .5 * Math.sin(t * who.talk[0] + who.talk[1]); } },
  clap: { run: function (t, m, p, who) { p.N = [p.N[0] - 12 - 12 * Math.sin(t * who.clap), p.N[1]]; } }
};
