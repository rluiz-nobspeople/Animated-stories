"""Generate narration for one piece of content.

    python3 src/voice.py content/perdi-a-sala pt duarte
    python3 src/voice.py content/perdi-a-sala pt raquel
    python3 src/voice.py content/perdi-a-sala en fable

Reads <content>/script.json, writes build/voice/<voice>_<n>.wav (trimmed, 24 kHz mono; set VOICE_DIR for another folder),
build/voice/<voice>_full.wav and <content>/timing_<lang>.js with the measured line lengths.

Voices
  duarte, raquel  Microsoft neural pt-PT voices through the edge-tts library (test use only, see docs/VOICES.md)
  fable           Kokoro "bm_fable" (UK English), open source. Needs models/kokoro-v1.0.onnx and models/voices-v1.0.bin

Behind a TLS-inspecting proxy set EDGE_CA_BUNDLE to the proxy CA file. Never disable certificate checks.
"""
import asyncio, json, os, ssl, subprocess, sys, time
import numpy as np, soundfile as sf

VOICES = {
    'duarte': dict(engine='edge', name='pt-PT-DuarteNeural', rate='+0%'),
    'raquel': dict(engine='edge', name='pt-PT-RaquelNeural', rate='-8%'),   # the slower take is the one Ricardo approved
    'fable': dict(engine='kokoro', name='bm_fable', lang='en-gb', speed=0.95),
}
GAP = 0.42


def trim(x, sr):
    idx = np.where(np.abs(x) > 0.01)[0]
    return x[max(0, idx[0] - int(.03 * sr)):idx[-1] + int(.08 * sr)]


def edge_lines(lines, v, outdir, voice):
    import edge_tts
    ca = os.environ.get('EDGE_CA_BUNDLE')
    if ca:
        ctx = ssl.create_default_context(cafile=os.path.expanduser(ca))
        for m in list(sys.modules.values()):
            if getattr(m, '__name__', '').startswith('edge_tts') and hasattr(m, 'SSL_CTX'):
                m.SSL_CTX = ctx
    proxy = os.environ.get('HTTPS_PROXY')

    async def go(text, out):
        await edge_tts.Communicate(text, v['name'], rate=v['rate'], proxy=proxy).save(out)

    for i, text in enumerate(lines):
        mp3 = f'{outdir}/{voice}_{i + 1}.mp3'
        for attempt in range(6):   # the service drops connections now and then; retry
            try:
                asyncio.run(asyncio.wait_for(go(text, mp3), 60)); break
            except Exception as e:
                print('retry', voice, i + 1, type(e).__name__); time.sleep(4)
        else:
            raise SystemExit(f'could not generate line {i + 1}')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', mp3, '-ar', '24000', '-ac', '1', mp3[:-4] + '.wav'], check=True)
        os.remove(mp3)


def kokoro_lines(lines, v, outdir, voice):
    from kokoro_onnx import Kokoro
    k = Kokoro('models/kokoro-v1.0.onnx', 'models/voices-v1.0.bin')
    for i, text in enumerate(lines):
        x, sr = k.create(text, voice=v['name'], speed=v['speed'], lang=v['lang'])
        sf.write(f'{outdir}/{voice}_{i + 1}.wav', x.astype('float32'), sr)


def main():
    content, lang, voice = sys.argv[1], sys.argv[2], sys.argv[3]
    v = VOICES[voice]
    lines = [s[lang] for s in json.load(open(f'{content}/script.json', encoding='utf-8'))['scenes']]
    outdir = os.environ.get('VOICE_DIR', 'build/voice'); os.makedirs(outdir, exist_ok=True)
    (edge_lines if v['engine'] == 'edge' else kokoro_lines)(lines, v, outdir, voice)
    durs, parts = [], []
    for i in range(len(lines)):
        f = f'{outdir}/{voice}_{i + 1}.wav'
        x, sr = sf.read(f, dtype='float32'); x = trim(x, sr); sf.write(f, x, sr)
        durs.append(round(len(x) / sr, 2)); parts += [x, np.zeros(int(GAP * sr), 'float32')]
    y = np.concatenate(parts[:-1]); sf.write(f'{outdir}/{voice}_full.wav', y / np.abs(y).max() * .8, sr)
    open(f'{content}/timing_{lang}.js', 'w', encoding='utf-8').write('window.TIMING=' + json.dumps({'lang': lang, 'voice': voice, 'durs': durs}) + ';')
    print(voice, durs, 'narration total', round(sum(durs) + GAP * (len(durs) - 1), 1), 's')


if __name__ == '__main__':
    main()
