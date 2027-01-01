"""Clean the takes of a narration folder before the mix (docs/VOICES.md, "radio" sound of the cloned voice).

    python src/voice_clean.py <in_dir> <out_dir> <voice>          # e.g. build/voice-x build/voice-x-limpa ricardo
    python src/voice_clean.py peaks <file.wav> [<file.wav> ...]   # where the treble jumps, and samples stuck at the ceiling

Then build with SKIP_VOICE=1 VOICE_DIR=<out_dir>. Every take keeps its length, so the timing stays as measured.

What it does, per take, with the settings Ricardo chose by ear on 2027-01-01 (audition "C ar suave"):
  declip   waves cut flat at the ceiling are redrawn as curves through the samples around them
  rumble   high-pass at 80 Hz
  noise    a spectral gate against the steady floor (profile from the quietest frames, at most 14 dB down)
  lift     about 2.6 dB more from 3 kHz up
  de-ess   the 5 to 9 kHz band is turned down where it jumps over its usual level
  air      a little above 7.5 kHz, made from the harmonics of the 3.5 to 7 kHz band and held to its usual level
The first try had the air follow every "s" at full strength: it burst ("estoira"). Hence the hold and the de-esser.
This is a patch for a reference recording without treble. Made-up air is not recorded air: a full-band reference is the fix.
"""
import glob, os, sys
import numpy as np, soundfile as sf
from scipy.interpolate import CubicSpline
from scipy.ndimage import uniform_filter, uniform_filter1d
from scipy.signal import butter, sosfiltfilt, stft, istft

AIR, SHELF = .4, .35

def sos(kind, fr, sr, order=4): return butter(order, fr, kind, fs=sr, output='sos')

def hold(sig, sr, pct, power=1.0):
    """Turn sig down where its envelope rises over its usual level (the pct percentile of the sounding part)."""
    env = uniform_filter1d(np.abs(sig), int(.006 * sr)) + 1e-9
    cap = np.percentile(env[env > env.max() * .05], pct)
    return sig * np.minimum(1, cap / env) ** power

def declip(x):
    x = x * .6; stuck = np.abs(x) > .985 * np.abs(x).max(); edges = np.flatnonzero(np.diff(np.concatenate([[0], stuck.astype(int), [0]])))
    for a, b in zip(edges[::2], edges[1::2]):
        if b - a < 2 or a < 8 or b > len(x) - 8: continue
        idx = np.concatenate([np.arange(a - 6, a), np.arange(b, b + 6)]); x[a:b] = CubicSpline(idx, x[idx])(np.arange(a, b))
    return x

def clean(x, sr, air=AIR, shelf=SHELF):
    x = sosfiltfilt(sos('hp', 80, sr), declip(x))
    f, t, X = stft(x, sr, nperseg=1024, noverlap=768)
    mag = np.abs(X); noise = np.percentile(mag, 8, axis=1, keepdims=True)
    gain = np.clip(1 - (1.8 * noise / (mag + 1e-9)) ** 2, 0, 1) ** .5
    gain = np.maximum(uniform_filter(gain, size=(3, 5)), 10 ** (-14 / 20))
    _, y = istft(X * gain, sr, nperseg=1024, noverlap=768); y = y[:len(x)]
    y = y + shelf * sosfiltfilt(sos('hp', 3000, sr, 2), y)
    ess = sosfiltfilt(sos('bp', [5000, 9000], sr), y)
    y = y - ess + hold(ess, sr, 92, .7)
    if air:
        band = sosfiltfilt(sos('bp', [3500, 7000], sr), y)
        y = y + air * hold(sosfiltfilt(sos('hp', 7500, sr), np.abs(band) - np.mean(np.abs(band))), sr, 60)
    return y

def peaks(path):
    x, sr = sf.read(path, dtype='float64'); x = x if x.ndim == 1 else x.mean(1)
    hi = sosfiltfilt(sos('hp', 6000, sr), x); w = int(.01 * sr)
    e = np.array([np.sqrt(np.mean(hi[i:i + w] ** 2)) for i in range(0, len(hi) - w, w)]); full = np.sqrt(np.mean(x ** 2)); top = np.argsort(e)[-3:][::-1]
    stuck = np.abs(x) > .985 * np.abs(x).max(); runs = np.diff(np.flatnonzero(np.diff(np.concatenate([[0], stuck.astype(int), [0]]))))[::2]
    print(path[-40:].ljust(40), 'treble over 6 kHz, loudest 10 ms against the file:', ' '.join(f'{20 * np.log10(e[i] / full + 1e-9):+.1f} dB at {i * w / sr:.2f} s' for i in top),
          '| usual', f'{20 * np.log10(np.median(e[e > e.max() * .05]) / full):+.1f} dB', '| longest run at the ceiling:', int(runs.max()) if len(runs) else 0, 'samples')

if __name__ == '__main__':
    if sys.argv[1] == 'peaks':
        for p in sys.argv[2:]: peaks(p)
    else:
        src, dst, voice = sys.argv[1], sys.argv[2], sys.argv[3]
        if os.path.abspath(src) == os.path.abspath(dst): raise SystemExit('The cleaned takes go to a new folder: the takes as narrated are kept.')
        n = len(glob.glob(f'{src}/{voice}_[0-9]*.wav')); os.makedirs(dst, exist_ok=True); parts = []
        if not n: raise SystemExit(f'No {voice}_<n>.wav in {src}. Nothing was written.')
        for i in range(1, n + 1):
            x, sr = sf.read(f'{src}/{voice}_{i}.wav', dtype='float64'); y = clean(x, sr); y = y / np.abs(y).max() * .7
            sf.write(f'{dst}/{voice}_{i}.wav', y, sr, subtype='PCM_16'); parts += [y, np.zeros(int(.42 * sr))]
        sf.write(f'{dst}/{voice}_full.wav', np.concatenate(parts[:-1]), sr, subtype='PCM_16')
        route = open(f'{src}/{voice}_route.txt', encoding='utf-8').read().strip() if os.path.exists(f'{src}/{voice}_route.txt') else 'unknown'
        open(f'{dst}/{voice}_route.txt', 'w', encoding='utf-8').write(f'{route}, then src/voice_clean.py (air {AIR}, shelf {SHELF}) from {src}\n')
        print('cleaned', n, 'takes into', dst)
