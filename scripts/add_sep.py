"""Put the opening separator in front of a film's records and the closing card after them.
    python add_sep.py <records dir> <out dir> <spec.json>
Story scenes keep everything and move one number down; every [scene, fraction(, value)] time in a prop moves with them.
The spec holds the separator's lines and captions, the card's message, a note, and the length of the new line per language."""
import json, os, sys
src, dst, spec = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding='utf-8'))
d = json.load(open(f'{src}/script.json', encoding='utf-8'))
if any(s.get('sep') for s in d['scenes']): raise SystemExit('These records already open with a separator. Nothing was written.')
def shift(v):
    if isinstance(v, list) and v and isinstance(v[0], list): return [shift(x) for x in v]
    if isinstance(v, list) and len(v) in (2, 3) and type(v[0]) is int and all(type(x) in (int, float) for x in v[1:]): return [v[0] + 1] + v[1:]   # a label in it ("a + b = c") means a position, not a time
    return v
moved = []
for s in d['scenes']:
    s['n'] += 1
    for pr in s.get('props', []):
        for k, v in (pr.get('args') or {}).items():
            nv = shift(v)
            if nv != v: moved.append(f"{s['n']}:{pr['prop']}.{k}"); pr['args'][k] = nv
        if 'scenes' in pr: pr['scenes'] = [n + 1 for n in pr['scenes']]
sep = {"n": 1, "staging": "blank", "sep": True,
       "sees": "The separator that opens the video (docs/SCENE_SPEC.md): NBP monogram, the label, and the problem as a question, rising piece by piece with the voice.",
       "pt": spec['pt'], "en": spec['en'], "captions": spec['captions'], "music": spec.get('music', 'doubt')}
d['scenes'].insert(0, sep); d['outro'] = {"card": "nbp", "secs": 5, "hook": spec['hook']}; d['note'] = d.get('note', '') + ' ' + spec['note']
os.makedirs(dst, exist_ok=True)
json.dump(d, open(f'{dst}/script.json', 'w', encoding='utf-8'), ensure_ascii=False)
for lang, dur in spec['durs'].items():
    t = json.loads(open(f'{src}/timing_{lang}.js').read().split('=', 1)[1].strip().rstrip(';'))
    t['durs'] = [dur['secs']] + t['durs']
    if dur.get('estimated'): t['estimated'] = [1]
    open(f'{dst}/timing_{lang}.js', 'w', newline='\n').write('window.TIMING=' + json.dumps(t) + ';\n')
print('moved the scene numbers in', moved)
