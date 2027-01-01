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
WORDS_SLACK = 0.06    # a take passes when its word match is within this of the best take of its line
LENGTH_SLACK = 0.18   # and its length is within this fraction of the median length of its line


def words(text):
    text = unicodedata.normalize('NFD', text.lower())
    return re.findall(r'[a-z0-9]+', ''.join(c for c in text if not unicodedata.combining(c)))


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

    from sopro import SoproTTS
    tts = SoproTTS.from_pretrained(MODEL, device='cpu')
    takes = [[] for _ in lines]
    for seed in seeds:
        torch.manual_seed(seed)   # one seed, then the whole script in order: a pass repeats exactly
        for i, text in enumerate(lines):
            wav = tts.synthesize(text, ref_audio_path=v['ref'], lang=v['lang'], temperature=v['temperature'],
                                 top_p=v['top_p'], top_k=v['top_k'], steps=v['steps'])
            f = f'{outdir}/takes/{voice}_{i + 1}_s{seed}.wav'; tts.save_wav(f, wav)
            x, sr = sf.read(f, dtype='float32'); x = trim(x.reshape(len(x), -1)[:, 0], sr); sf.write(f, x, sr)
            takes[i].append(dict(seed=seed, file=f, dur=round(len(x) / sr, 2), heard=None, match=None))
        print('pass', seed, [t[-1]['dur'] for t in takes], flush=True)

    rec = recogniser()
    if rec is None:
        print('FLAG words not checked: faster-whisper is not installed in this environment')
    else:
        for i, text in enumerate(lines):
            for t in takes[i]:
                x, sr = sf.read(t['file'], dtype='float32')   # as samples at 16 kHz: no audio decoder needed
                x16 = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype('float32')
                segs, _ = rec.transcribe(x16, language=v['lang'], beam_size=5)
                t['heard'] = ' '.join(s.text.strip() for s in segs)
                t['match'] = round(difflib.SequenceMatcher(None, words(text), words(t['heard'])).ratio(), 3)

    durs, parts, report, flags = [], [], [], 0
    for i, text in enumerate(lines):
        med = statistics.median(t['dur'] for t in takes[i])
        best = max((t['match'] for t in takes[i] if t['match'] is not None), default=None)
        for t in takes[i]:
            t['words_ok'] = best is None or t['match'] >= best - WORDS_SLACK
            t['length_ok'] = abs(t['dur'] - med) <= LENGTH_SLACK * med
        passed = [t for t in takes[i] if t['words_ok'] and t['length_ok']]
        pick = passed[0] if passed else max(takes[i], key=lambda t: (t['match'] or 0, -abs(t['dur'] - med)))
        flag = '' if passed else 'FLAG no take passed both checks'
        if best is not None and best < 0.9:
            flag = (flag + '; ' if flag else 'FLAG ') + f'best word match only {best}'
        flags += bool(flag)
        x, sr = sf.read(pick['file'], dtype='float32'); sf.write(f'{outdir}/{voice}_{i + 1}.wav', x, sr)
        durs.append(pick['dur']); parts += [x, np.zeros(int(GAP * sr), 'float32')]
        report.append(dict(line=i + 1, text=text, chosen=pick['seed'], median=round(med, 2), flag=flag, takes=takes[i]))
        print(i + 1, 'seed', pick['seed'], pick['dur'], 's, median', round(med, 2), 'match', pick['match'], flag)
        if pick['heard'] is not None and words(pick['heard']) != words(text):
            print('   text :', text); print('   heard:', pick['heard'])
    y = np.concatenate(parts[:-1]); sf.write(f'{outdir}/{voice}_full.wav', y / np.abs(y).max() * .8, sr)
    json.dump(report, open(f'{outdir}/{voice}_takes.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(f'{outdir}/{voice}_route.txt', 'w', encoding='utf-8').write('sopro\n')
    open(f'{content}/timing_{lang}.js', 'w', encoding='utf-8').write('window.TIMING=' + json.dumps({'lang': lang, 'voice': voice, 'durs': durs}) + ';')
    print(voice, 'route sopro', durs, 'narration total', round(sum(durs) + GAP * (len(durs) - 1), 1), 's,', flags, 'line(s) flagged')


if __name__ == '__main__':
    main()
