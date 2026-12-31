"""Music, sound cues and narration mix for one render.

    python3 src/audio.py <voice name> <meta.json> <out.wav> [voice dir]

meta.json comes from `node src/render.js meta`: line starts, scene starts, cuts, the music mood of each section
(the "music" of each scene in the script) and the sound cues the props emit. Moods are in src/library/moods.json.
"""
import json, os, sys, numpy as np, soundfile as sf
from math import gcd
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
voice, metaf, out = sys.argv[1], sys.argv[2], sys.argv[3]
VDIR = sys.argv[4] if len(sys.argv) > 4 else 'build/voice'
m = json.load(open(metaf)); SR = 44100; total = m['total']; N = int(total * SR); W = m['W']
rng = np.random.default_rng(11)
def hz(n): return 440 * 2 ** ((n - 69) / 12)
BEAT = .6; BAR = 2.4
# chord = (bass, [pad notes])
C = {'D': (38, [57, 62, 66, 69]), 'Dadd9': (38, [57, 62, 64, 69]), 'Bm': (35, [59, 62, 66, 69]), 'G': (43, [59, 62, 67, 71]), 'A': (45, [57, 61, 64, 69]), 'Asus': (45, [57, 62, 64, 69]), 'Em': (40, [59, 64, 67, 71]), 'F#m': (42, [57, 61, 66, 69]), 'D/F#': (42, [57, 62, 66, 74]), 'A/C#': (37, [57, 64, 69, 73]), 'Gadd9': (43, [59, 62, 69, 71])}
# sections follow the story: each scene names a mood, and a mood has its own chords, arpeggio pattern, melody and drum level
MOODS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'library', 'moods.json')))
SECT = [dict(MOODS[x['mood']], name=x['mood'], start=x['start']) for x in m['sections']]
ENDS = [x['start'] for x in SECT[1:]] + [float('inf')]
HUSH = [(x['start'] - .4, e) for x, e in zip(SECT, ENDS) if x.get('hush')]   # no drums from just before a hushed section until it ends
SCALE = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]   # D major pentatonic degrees
dry = np.zeros(N); wet_in = np.zeros(N)
def add(buf, start, sig):
    i = int(start * SR)
    if i >= N or i + len(sig) <= 0: return
    a = max(0, i); b = min(N, i + len(sig)); buf[a:b] += sig[a - i:b - i]
def sect(t):
    s = SECT[0]
    for x in SECT:
        if t >= x['start'] - .3: s = x
    return s
nb = int(np.ceil(total / BAR)) + 1; counters = {}
for b in range(nb):
    t0 = b * BAR; s = sect(t0 + .3); k = counters.get(s['name'], 0); counters[s['name']] = k + 1
    bass, notes = C[s['chords'][k % len(s['chords'])]]
    var = (k // len(s['chords'])) % 2          # every second pass through the chords is a variation
    # pad: slow attack, long overlap, a gentle swell inside each bar
    L = int((BAR + 1.6) * SR); tt = np.arange(L) / SR
    env = np.clip(tt / .9, 0, 1) ** 1.5 * np.clip((BAR + 1.6 - tt) / 1.6, 0, 1) ** 1.5 * (.85 + .15 * np.sin(np.pi * tt / BAR))
    pad = sum(np.sin(2 * np.pi * hz(n) * d * tt + rng.random() * 6) for n in notes for d in (.996, 1, 1.004)) / 12
    pad += .5 * np.sin(2 * np.pi * hz(bass + 12) * tt) / 4
    add(dry, t0, pad * env * .42 * s['pad']); add(wet_in, t0, pad * env * .3 * s['pad'])
    # arpeggio: pattern per section, softer velocities off the beat, reversed on variations
    pat = s['arp'][::-1] if var else s['arp']
    for j, deg in enumerate(pat):
        if deg is None or t0 + j * BEAT / 2 < .9: continue
        st = t0 + j * BEAT / 2 + (0.018 if j % 2 else 0)   # a touch of swing
        n = notes[deg] + (12 if (j + k) % 5 else 24 if var else 12); vel = (.9 if j % 2 == 0 else .6) * (1 + .15 * rng.standard_normal())
        Lp = int(1.1 * SR); tp = np.arange(Lp) / SR
        x = (np.sin(2 * np.pi * hz(n) * tp) + .22 * np.sin(4 * np.pi * hz(n) * tp)) * np.exp(-tp * 4.2) * np.clip(tp / .012, 0, 1) * .12 * s['arpg'] * vel
        add(dry, st, x); add(wet_in, st, x * .8)
    # melody: legato lead with vibrato, an octave up in the last section's variation
    for (pos, deg, ln) in s['mel']:
        if s['melg'] <= 0: continue
        st = t0 + pos * BEAT; d = deg + (1 if (var and pos >= 2) else 0); n = SCALE[min(d, len(SCALE) - 1)] + (12 if s.get('lift') and var else 0)
        Lm = int((ln * BEAT + .7) * SR); tm = np.arange(Lm) / SR; vib = 1 + .004 * np.sin(2 * np.pi * 5 * tm) * np.clip((tm - .25) / .3, 0, 1)
        ph = 2 * np.pi * np.cumsum(hz(n) * vib) / SR
        e = np.clip(tm / .09, 0, 1) * np.clip((ln * BEAT + .7 - tm) / .7, 0, 1) ** 2
        x = (np.sin(ph) + .3 * np.sin(2 * ph) + .08 * np.sin(3 * ph)) * e * .085 * s['melg']
        add(dry, st, x * .7); add(wet_in, st, x)
    # soft drums: felt kick and brushed off-beats, only where the story has momentum
    if s['kick'] > 0:
        for j in range(4):
            st = t0 + j * BEAT
            if any(abs(st - c) < .45 for c in m['cuts']) or any(a < st < b for a, b in HUSH): continue
            Lk = int(.25 * SR); tk = np.arange(Lk) / SR; f = 46 + 50 * np.exp(-tk * 30)
            add(dry, st, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 15) * .34 * s['kick'] * (1 if j % 2 == 0 else .7))
            Lh = int(.12 * SR); h = rng.standard_normal(Lh) * np.exp(-np.arange(Lh) / SR * 38); h = sosfilt(butter(2, 5000, 'hp', fs=SR, output='sos'), h)
            add(dry, st + BEAT / 2, h * .028 * s['kick'])
        Lb = int(1.3 * SR); tb = np.arange(Lb) / SR
        for j, st in enumerate([t0, t0 + 1.5 * BEAT] if var else [t0]): add(dry, st, np.sin(2 * np.pi * hz(bass) * tb) * np.exp(-tb * 2.6) * np.clip(tb / .02, 0, 1) * .2 * s['kick'])
def bell(at, n, g=.3):
    L = int(1.6 * SR); tb = np.arange(L) / SR; f = hz(n); x = (np.sin(2 * np.pi * f * tb) + .4 * np.sin(2 * np.pi * f * 2.01 * tb) + .2 * np.sin(2 * np.pi * f * 3.02 * tb)) * np.exp(-tb * 4) * g
    add(dry, at, x * .7); add(wet_in, at, x)
def whoosh(at, dur=.9, g=.12):
    L = int(dur * SR); x = rng.standard_normal(L); x = sosfilt(butter(2, [500, 5000], 'bp', fs=SR, output='sos'), x); tb = np.arange(L) / SR
    add(dry, at - dur / 2, x * np.exp(-((tb - dur / 2) / (dur / 5)) ** 2) * g)
# sound cues: what each cue name plays, as ('bell', offset s, note or notes by step, gain) and ('whoosh', offset s, length s, gain).
# Cues are rendered kind by kind in this order, each kind in time order, so the same script always gives the same mix.
SFX = {
    'clock': [('bell', 0, 81, .22), ('bell', .12, 76, .16)],                             # the clock chip reaches its time
    'flip': [('bell', .2, [74, 78, 81], .24)],                                           # cards turning, one step higher each
    'cut': [('whoosh', 0, .9, .12)],                                                     # a staging cut
    'shatter': [('whoosh', .1, .5, .22), ('bell', .05, 93, .13), ('bell', .16, 88, .11)],
    'end': [('bell', 0, 74, .24), ('bell', .1, 81, .2)]}                                 # the punch line of an end card
for name in SFX:
    for c in sorted((c for c in m['cues'] if c['sfx'] == name), key=lambda c: c['t']):
        for kind, off, x, g in SFX[name]:
            if kind == 'bell': bell(c['t'] + off, x[c.get('i', 0) % len(x)] if isinstance(x, list) else x, g)
            else: whoosh(c['t'] + off, x, g)
unknown = sorted({c['sfx'] for c in m['cues']} - set(SFX))
if unknown: sys.exit('no sound for cue(s) ' + ', '.join(unknown) + ' in SFX (src/audio.py)')
# reverb: one soft hall glues the layers together
Lr = int(2.4 * SR); ir = rng.standard_normal(Lr) * np.exp(-np.arange(Lr) / SR * 2.6); ir = sosfilt(butter(2, [250, 4200], 'bp', fs=SR, output='sos'), ir); ir /= np.sqrt(np.sum(ir ** 2))
wet = fftconvolve(wet_in, ir)[:N]
mus = dry + .55 * wet
mus = sosfilt(butter(1, 7500, 'lp', fs=SR, output='sos'), mus)
# voice
vo = np.zeros(N); spans = []
for i, s0 in enumerate(m['S']):
    x, sr = sf.read(f'{VDIR}/{voice}_{i + 1}.wav', dtype='float32'); g = gcd(SR, sr); x = resample_poly(x, SR // g, sr // g)
    w = int(.05 * SR); pk = max(np.sqrt(np.mean(x[j:j + w] ** 2)) for j in range(0, max(1, len(x) - w), w)); x = x / pk * .16
    f = int(.01 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); add(vo, s0, x); spans.append((s0, s0 + len(x) / SR))
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .3) * SR)):min(N, int((b + .4) * SR))] = .36
k = int(.5 * SR); duck = np.convolve(duck, np.hanning(k) / np.hanning(k).sum(), 'same')   # slower, rounder ducking
mus = mus / np.abs(mus).max() * .52 * duck
fi = int(.5 * SR); fo = int(2.2 * SR); mus[:fi] *= np.linspace(0, 1, fi); mus[-fo:] *= np.linspace(1, 0, fo) ** 1.5
vo = vo / np.abs(vo).max() * .86
mix = np.tanh(mus + vo); mix = mix / np.abs(mix).max() * .89
sf.write(out, np.stack([mix, mix], 1), SR); sf.write(out.replace('.wav', '_music.wav'), mus / np.abs(mus).max() * .7, SR)
print(' | '.join(f"{a}s {20 * np.log10(np.sqrt(np.mean(mix[a * SR:(a + 4) * SR] ** 2)) + 1e-9):.1f}" for a in range(0, int(total), 4)))
print('music only:', ' | '.join(f"{20 * np.log10(np.sqrt(np.mean(mus[a * SR:(a + 4) * SR] ** 2)) + 1e-9):.1f}" for a in range(0, int(total), 4)))
