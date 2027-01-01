"""Narration with Sopro V2, in a voice cloned from a reference recording (docs/VOICES.md).

    <voices python> src/voice_sopro.py content/quatro-anos-de-escola pt ricardo

Runs in its own Python environment (sopro and torch stay out of the engine's .venv); src/voice.py calls it for a
voice whose engine is 'sopro'. Writes what voice.py writes: <VOICE_DIR>/<voice>_<n>.wav (trimmed, 24 kHz mono),
<voice>_full.wav, <voice>_route.txt and <content>/timing_<lang>.js. It also keeps every take in
<VOICE_DIR>/takes/ and a report of the choice in <voice>_takes.json.

Sopro's pace and words change from take to take, so the script is read once per seed and each take is checked:
  words   transcribed back (faster-whisper, when installed) and compared with the text
  length  a take far from the median length of its line is rushed, dragged or short of words
Per line, the first take that passes both is used: the order of the seeds is the order of preference.
If none passes, the closest one is used and the line is printed with FLAG. The transcription is a filter for
missing words, not proof of pronunciation: for PT-PT, Ricardo's ear is the check.

A finished pass is kept (takes/<voice>_pass_s<seed>.json) and not read again while the lines and the settings
stay the same. A long script can so be made one pass per run: SOPRO_SEEDS=11, then SOPRO_SEEDS=11,7, and so on;
the run with every seed makes the choice. About 7 s per take on a laptop processor, the check included.
"""
import difflib, json, os, re, statistics, sys, unicodedata
import numpy as np, soundfile as sf, torch
from voice import GAP, trim

VOICES = {
    # Ricardo's own voice, from his reading of three lines (models/voz-ricardo-ref.wav, never in git).
    # Settings and first seed of audition v4 C, the one he chose on 2027-01-01.
    'ricardo': dict(ref='models/voz-ricardo-ref.wav', lang='pt', temperature=0.8, top_p=0.9, top_k=25, steps=4,
                    seeds=[11, 7, 23, 42, 5]),
}
MODEL = 'samuel-vitorino/sopro-v2-turbo'
WORDS_SLACK = 0.02    # a take passes when its word match is within this of the best take of its line (0.06 let a take with one wrong word pass)
LENGTH_SLACK = 0.18   # and its length is within this fraction of the median length of its line
NUMBERS = {'pt': 'zero um dois tres quatro cinco seis sete oito nove dez'.split(),
           'en': 'zero one two three four five six seven eight nine ten'.split()}


def words(text, lang):
    """Lower case, no accents, no punctuation; the recogniser writes small numbers as digits, so those become words."""
    text = unicodedata.normalize('NFD', text.lower())
    names = NUMBERS.get(lang[:2], [])
    found = re.findall(r'[a-z0-9]+', ''.join(c for c in text if not unicodedata.combining(c)))
    return [names[int(w)] if w.isdigit() and int(w) < len(names) else w for w in found]


def recogniser():
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return None
    return WhisperModel(os.environ.get('WHISPER_MODEL', 'large-v3-turbo'), device='cpu', compute_type='int8')


def main():
    content, lang, voice = sys.argv[1], sys.argv[2], sys.argv[3]
    v = VOICES[voice]
    if not os.path.exists(v['ref']):
        raise SystemExit(f"The reference recording {v['ref']} is missing. Nothing was generated.")
    lines = [s[lang] for s in json.load(open(f'{content}/script.json', encoding='utf-8'))['scenes']]
    outdir = os.environ.get('VOICE_DIR', 'build/voice'); os.makedirs(f'{outdir}/takes', exist_ok=True)
    seeds = [int(s) for s in os.environ['SOPRO_SEEDS'].split(',')] if os.environ.get('SOPRO_SEEDS') else v['seeds']
    settings = dict({k: val for k, val in v.items() if k != 'seeds'}, model=MODEL, whisper=os.environ.get('WHISPER_MODEL', 'large-v3-turbo'))

    tts = rec = None
    takes = [[] for _ in lines]
    for seed in seeds:
        mark = f'{outdir}/takes/{voice}_pass_s{seed}.json'
        files = [f'{outdir}/takes/{voice}_{i + 1}_s{seed}.wav' for i in range(len(lines))]
        done = json.load(open(mark, encoding='utf-8')) if os.path.exists(mark) else None
        kept = bool(done) and done['lines'] == lines and done['settings'] == settings and all(os.path.exists(f) for f in files)
        if not kept:
            if tts is None:
                from sopro import SoproTTS
                tts, rec = SoproTTS.from_pretrained(MODEL, device='cpu'), recogniser()
            torch.manual_seed(seed)   # one seed, then the whole script in order: a pass repeats exactly
            done = dict(lines=lines, settings=settings, takes=[])
            for i, text in enumerate(lines):
                wav = tts.synthesize(text, ref_audio_path=v['ref'], lang=v['lang'], temperature=v['temperature'],
                                     top_p=v['top_p'], top_k=v['top_k'], steps=v['steps'])
                tts.save_wav(files[i], wav)
                x, sr = sf.read(files[i], dtype='float32'); x = trim(x.reshape(len(x), -1)[:, 0], sr); sf.write(files[i], x, sr)
                heard = match = None
                if rec is not None:   # as samples at 16 kHz: no audio decoder needed
                    x16 = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype('float32')
                    segs, _ = rec.transcribe(x16, language=v['lang'], beam_size=5)
                    heard = ' '.join(s.text.strip() for s in segs)
                    match = round(difflib.SequenceMatcher(None, words(text, lang), words(heard, lang)).ratio(), 3)
                done['takes'].append(dict(seed=seed, file=files[i], dur=round(len(x) / sr, 2), heard=heard, match=match))
            json.dump(done, open(mark, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('pass', seed, 'kept from an earlier run' if kept else 'read', [t['dur'] for t in done['takes']], flush=True)
        for i, t in enumerate(done['takes']):
            takes[i].append(dict(t))
    if any(t['match'] is None for ts in takes for t in ts):
        print('FLAG words not checked in some takes: faster-whisper was not installed in this environment')

    # SOPRO_PICK="34:11,12:7" overrides the choice: line 34 takes the take of seed 11. For when every take of a line
    # is heard with a difference and the recogniser's score does not say which difference matters.
    forced = {p.split(':')[0]: int(p.split(':')[1]) for p in os.environ.get('SOPRO_PICK', '').split(',') if p}
    durs, parts, report, flags = [], [], [], 0
    for i, text in enumerate(lines):
        med = statistics.median(t['dur'] for t in takes[i])
        best = max((t['match'] for t in takes[i] if t['match'] is not None), default=None)
        for t in takes[i]:
            t['words_ok'] = best is None or (t['match'] is not None and t['match'] >= best - WORDS_SLACK)
            t['length_ok'] = abs(t['dur'] - med) <= LENGTH_SLACK * med
        passed = [t for t in takes[i] if t['words_ok'] and t['length_ok']]
        pick = passed[0] if passed else max(takes[i], key=lambda t: (t['match'] or 0, -abs(t['dur'] - med)))
        flag = '' if passed else 'FLAG no take passed both checks'
        if best is not None and best < 0.9:
            flag = (flag + '; ' if flag else 'FLAG ') + f'best word match only {best}'
        if str(i + 1) in forced:   # a person, or a closer look at what was heard, chose this take
            pick = next(t for t in takes[i] if t['seed'] == forced[str(i + 1)]); flag = 'chosen by hand (SOPRO_PICK)'
        flags += flag.startswith('FLAG')
        x, sr = sf.read(pick['file'], dtype='float32'); sf.write(f'{outdir}/{voice}_{i + 1}.wav', x, sr)
        durs.append(pick['dur']); parts += [x, np.zeros(int(GAP * sr), 'float32')]
        report.append(dict(line=i + 1, text=text, chosen=pick['seed'], median=round(med, 2), flag=flag, takes=takes[i]))
        print(i + 1, 'seed', pick['seed'], pick['dur'], 's, median', round(med, 2), 'match', pick['match'], flag)
        if pick['heard'] is not None and words(pick['heard'], lang) != words(text, lang):
            print('   text :', text); print('   heard:', pick['heard'])
    y = np.concatenate(parts[:-1]); sf.write(f'{outdir}/{voice}_full.wav', y / np.abs(y).max() * .8, sr)
    json.dump(report, open(f'{outdir}/{voice}_takes.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(f'{outdir}/{voice}_route.txt', 'w', encoding='utf-8').write('sopro\n')
    open(f'{content}/timing_{lang}.js', 'w', encoding='utf-8').write('window.TIMING=' + json.dumps({'lang': lang, 'voice': voice, 'durs': durs}) + ';')
    print(voice, 'route sopro', 'seeds', seeds, durs, 'narration total', round(sum(durs) + GAP * (len(durs) - 1), 1), 's,', flags, 'line(s) flagged')


if __name__ == '__main__':
    main()
