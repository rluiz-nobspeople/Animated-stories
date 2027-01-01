"""Contact sheet of a finished video: the middle of every line, then a frame just before and just after every cut,
then the NBP card when the video ends on one.

    python scripts/contact_sheet.py <video.mp4> <build/meta.json> <out.jpg> [size] [columns]

size is the size of each frame, 270:480 by default (a 9:16 short); for the 16:9 main video use 480:270 and 6 columns.
First the middles in order, then the cuts as pairs (before, after). build/meta.json is rewritten by every build:
make the sheet right after the build, or keep a copy of the meta.
"""
import json, os, subprocess, sys, tempfile

video, meta, out = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3]
SIZE = sys.argv[4] if len(sys.argv) > 4 else '270:480'; COLS = int(sys.argv[5]) if len(sys.argv) > 5 else 4
times = [s + d / 2 for s, d in zip(meta['S'], meta['D'])]
for c in meta['ev']['cuts']:
    times += [c - 0.15, c + 0.15]
if meta.get('outro') is not None:
    times += [meta['outro'] + 0.5, meta['total'] - 1]
tmp = tempfile.mkdtemp()
for i, t in enumerate(times):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t:.3f}', '-i', video, '-frames:v', '1', '-vf', 'scale=' + SIZE,
                    os.path.join(tmp, f'{i:03d}.png')], check=True)
rows = -(-len(times) // COLS)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '1', '-i', os.path.join(tmp, '%03d.png'), '-vf', f'tile={COLS}x{rows}:padding=6:color=white',
                '-frames:v', '1', '-q:v', '3', out], check=True)
print(len(times), 'frames at', [round(t, 2) for t in times], '->', out)
