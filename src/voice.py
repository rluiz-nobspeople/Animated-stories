"""Generate narration for one piece of content.

    python3 src/voice.py content/perdi-a-sala pt duarte
    python3 src/voice.py content/perdi-a-sala pt raquel
    python3 src/voice.py content/perdi-a-sala en fable

Reads <content>/script.json, writes build/voice/<voice>_<n>.wav (trimmed, 24 kHz mono; set VOICE_DIR for another folder),
build/voice/<voice>_full.wav and <content>/timing_<lang>.js with the measured line lengths.

Voices
  duarte, raquel  Microsoft neural pt-PT voices. Two routes (see docs/VOICES.md):
                  azure  Azure Speech with Ricardo's own key: the licensed route, for anything published
                  edge   the edge-tts library: test use only
  fable           Kokoro "bm_fable" (UK English), open source. Needs models/kokoro-v1.0.onnx and models/voices-v1.0.bin
  ricardo         Ricardo's own voice, cloned with Sopro V2 (open source) from his recording models/voz-ricardo-ref.wav.
                  Made by src/voice_sopro.py in its own Python environment (.venv-vozes, see README), which holds the settings

Route for the Microsoft voices: VOICE_ROUTE=azure or VOICE_ROUTE=edge. Without it, azure when a key is set, else edge.
The key and region are read from the environment or from .env in the repository folder (never committed):
AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (for example westeurope). They are never printed.

Behind a TLS-inspecting proxy set EDGE_CA_BUNDLE to the proxy CA file. Never disable certificate checks.
"""
import asyncio, json, os, ssl, subprocess, sys, time, urllib.error, urllib.request
from xml.sax.saxutils import escape
import numpy as np, soundfile as sf

VOICES = {
    'duarte': dict(engine='microsoft', name='pt-PT-DuarteNeural', lang='pt-PT', rate='+0%'),
    'raquel': dict(engine='microsoft', name='pt-PT-RaquelNeural', lang='pt-PT', rate='-8%'),   # the slower take is the one Ricardo approved
    'fable': dict(engine='kokoro', name='bm_fable', lang='en-gb', speed=0.95),
    'ricardo': dict(engine='sopro'),   # settings, takes and checks live in src/voice_sopro.py
}
GAP = 0.42


def trim(x, sr):
    idx = np.where(np.abs(x) > 0.01)[0]
    return x[max(0, idx[0] - int(.03 * sr)):idx[-1] + int(.08 * sr)]


def load_env(path='.env'):
    """KEY=VALUE lines from .env, for names not already set. Values are never printed."""
    if not os.path.exists(path):
        return
    for line in open(path, encoding='utf-8-sig'):
        line = line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        k, val = line.split('=', 1)
        k = k.strip().removeprefix('export ').strip()
        val = val.strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in '"\'':
            val = val[1:-1]
        if val:
            os.environ.setdefault(k, val)


def microsoft_route():
    """'azure' or 'edge' for the Microsoft voices. A forced azure without a key stops the build."""
    load_env()
    want = os.environ.get('VOICE_ROUTE', '').lower()
    ready = bool(os.environ.get('AZURE_SPEECH_KEY')) and bool(os.environ.get('AZURE_SPEECH_REGION') or os.environ.get('AZURE_SPEECH_ENDPOINT'))
    if want not in ('', 'azure', 'edge'):
        raise SystemExit(f'VOICE_ROUTE must be azure or edge, not {want!r}')
    if want == 'azure' and not ready:
        raise SystemExit('VOICE_ROUTE=azure but AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are not set (environment or .env). Nothing was generated.')
    return want or ('azure' if ready else 'edge')


def ssml(text, v):
    body = escape(text)
    if v['rate'] not in ('+0%', '0%'):
        body = f"<prosody rate='{v['rate']}'>{body}</prosody>"
    return f"<speak version='1.0' xml:lang='{v['lang']}'><voice name='{v['name']}'>{body}</voice></speak>"


def azure_lines(lines, v, outdir, voice):
    key = os.environ['AZURE_SPEECH_KEY']
    url = os.environ.get('AZURE_SPEECH_ENDPOINT') or f"https://{os.environ['AZURE_SPEECH_REGION']}.tts.speech.microsoft.com/cognitiveservices/v1"
    head = {'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm', 'User-Agent': 'story-shorts'}
    for i, text in enumerate(lines):
        req = urllib.request.Request(url, data=ssml(text, v).encode('utf-8'), headers=head, method='POST')
        for attempt in range(6):
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    data = r.read()
                if len(data) < 1000:
                    raise ValueError('empty audio')
                break
            except urllib.error.HTTPError as e:
                if e.code in (401, 403):
                    raise SystemExit(f'Azure Speech refused the key ({e.code}): check AZURE_SPEECH_KEY and that AZURE_SPEECH_REGION is the region of the resource.')
                if e.code == 400:
                    raise SystemExit(f'Azure Speech rejected line {i + 1} (400): {e.reason}')
                print('retry', voice, i + 1, e.code); time.sleep(4 * (attempt + 1))
            except Exception as e:
                print('retry', voice, i + 1, type(e).__name__); time.sleep(4)
        else:
            raise SystemExit(f'could not generate line {i + 1}')
        open(f'{outdir}/{voice}_{i + 1}.wav', 'wb').write(data)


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


def sopro_python():
    """The Python of the voices environment: sopro and torch stay out of the engine's own .venv."""
    found = [c for c in (os.environ.get('SOPRO_PYTHON'), '.venv-vozes/bin/python', '.venv-vozes/Scripts/python.exe',
                         'build/venv-vozes/bin/python', 'build/venv-vozes/Scripts/python.exe') if c and os.path.exists(c)]
    if not found:
        raise SystemExit('This voice needs the voices environment: create .venv-vozes (see README) or set SOPRO_PYTHON. Nothing was generated.')
    return os.path.abspath(found[0])


def main():
    content, lang, voice = sys.argv[1], sys.argv[2], sys.argv[3]
    v = VOICES[voice]
    if v['engine'] == 'sopro':   # the whole job, files and timing included, is done there
        raise SystemExit(subprocess.run([sopro_python(), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice_sopro.py'), content, lang, voice]).returncode)
    lines = [s[lang] for s in json.load(open(f'{content}/script.json', encoding='utf-8'))['scenes']]
    outdir = os.environ.get('VOICE_DIR', 'build/voice'); os.makedirs(outdir, exist_ok=True)
    route = microsoft_route() if v['engine'] == 'microsoft' else v['engine']
    if route == 'edge':
        print('ROUTE edge-tts: test use only, not for a published video (docs/VOICES.md)')
    {'azure': azure_lines, 'edge': edge_lines, 'kokoro': kokoro_lines}[route](lines, v, outdir, voice)
    open(f'{outdir}/{voice}_route.txt', 'w', encoding='utf-8').write(route + '\n')
    durs, parts = [], []
    for i in range(len(lines)):
        f = f'{outdir}/{voice}_{i + 1}.wav'
        x, sr = sf.read(f, dtype='float32'); x = trim(x, sr); sf.write(f, x, sr)
        durs.append(round(len(x) / sr, 2)); parts += [x, np.zeros(int(GAP * sr), 'float32')]
    y = np.concatenate(parts[:-1]); sf.write(f'{outdir}/{voice}_full.wav', y / np.abs(y).max() * .8, sr)
    open(f'{content}/timing_{lang}.js', 'w', encoding='utf-8').write('window.TIMING=' + json.dumps({'lang': lang, 'voice': voice, 'durs': durs}) + ';')
    print(voice, 'route', route, durs, 'narration total', round(sum(durs) + GAP * (len(durs) - 1), 1), 's')


if __name__ == '__main__':
    main()
