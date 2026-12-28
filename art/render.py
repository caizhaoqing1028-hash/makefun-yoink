"""blender -b --factory-startup -P art/render.py -- [--scale 1.5] [--samples 64] [--to folder] name name ...
Models the named pictures and saves each one as a see-through WebP. Without names it lists them; `all` makes every one
and writes frames.json, the list of pictures and their places that the game loads."""
import json
import os
import sys
import time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paints
from toybox import *
from scenes import SCENES

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
scale, samples, folder, names = 1.5, 64, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art'), []
while args:
    word = args.pop(0)
    if word == '--scale':
        scale = float(args.pop(0))
    elif word == '--samples':
        samples = int(args.pop(0))
    elif word == '--to':
        folder = args.pop(0)
    else:
        names.append(word)
if not names:
    print('\n'.join(SCENES))
everything = names == ['all']
if everything:
    names = list(SCENES)
frames = {}
os.makedirs(folder, exist_ok=True)
for name in names:
    start = time.time()
    build, box, more = SCENES[name]
    left, top, right, low = box  # around the origin, in hundreds of pixels, Z up
    fresh()
    paints.forget()
    wide, high = (right - left) * 100, (top - low) * 100
    studio(wide, high, scale * more.get('scale', 1), samples, True, (640 + (left + right) * 50, 400 - (top + low) * 50))
    night_light((0, 0, 0), more.get('light', 6), more.get('power', 1.0))
    build()
    made = time.time()
    shoot(os.path.join(folder, name + '.webp'), more.get('quality', 92))
    frames[name] = [round(left * 100), round(-top * 100), round(wide), round(high)]
    if not everything:
        with open(os.path.join(folder, name + '.frame'), 'w') as note:
            note.write(json.dumps(frames[name]))
    print(f'MADE {name} {round(wide)}x{round(high)} model {made - start:.1f}s render {time.time() - made:.1f}s {os.path.getsize(os.path.join(folder, name + ".webp")) // 1024} KB', flush=True)
if everything:
    with open(os.path.join(folder, 'frames.json'), 'w') as note:
        note.write('{\n' + ',\n'.join(f'{json.dumps(name)}: {json.dumps(frames[name])}' for name in sorted(frames)) + '\n}\n')
