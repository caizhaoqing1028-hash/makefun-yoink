"""First trial of the whole title scene in the round: blender -b -P trial_cover.py -- out.png [scale] [samples]"""
import os
import random
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toybox import *

args = sys.argv[sys.argv.index('--') + 1:]
out, scale, samples = args[0], float(args[1]) if len(args) > 1 else 0.6, int(args[2]) if len(args) > 2 else 48
fresh()
studio(scale=scale, samples=samples, clear=False)
night_light(at(700, 420), 7, 1.0)

NEON = '#2ee6ff'
fur = stuff('fur', '#1b1470', rough=0.34, coat=0.35, edge=NEON, edge_power=5.0, edge_from=0.62)
fur_light = stuff('stripe', '#4a44e8', rough=0.4, coat=0.2, glow=0.35)
pink = stuff('pink', '#ff86c8', rough=0.35, coat=0.6, glow=0.25)
violet = stuff('inner ear', '#8a3cff', rough=0.5, coat=0.2, glow=0.35)
white = stuff('white', '#ffffff', rough=0.22, coat=0.8, glow=0.25, glow_color='#dfe6ff')
ink = stuff('ink', '#060218', rough=0.12, coat=1.0)
lamp = lamp_stuff('neon', NEON, 5)
spark = lamp_stuff('spark', '#ffffff', 3)
iris = stuff('iris', '#d8ff6a', rough=0.15, coat=1.0, second=('#17e08a', 0.55, -0.75), glow=0.9, glow_color='#7dff9a')
red = stuff('red', '#ff2a22', rough=0.28, coat=0.7, edge='#ff8a4a', edge_power=1.6, edge_from=0.6, second=('#b3062e', 0.4, -1.8), glow=0.12)
gum = stuff('gum', '#7a0430', rough=0.4, coat=0.5)
gold = stuff('gold', '#ffc21a', rough=0.2, coat=0.9, edge='#fff0a0', edge_power=0.8, edge_from=0.6, second=('#ff8a0a', 0.7, -0.8), glow=0.16)
rice = stuff('rice', '#fdfcff', rough=0.42, coat=0.25, soft=0.25, soft_color='#ffe6c8', glow=0.08)
nori = stuff('nori', '#0c4a3c', rough=0.42, coat=0.35, edge='#4dffc0', edge_power=1.0, edge_from=0.65)

# ------------------------------------------------ the cat
def cat(x, y, size, tilt):
    root = bpy.data.objects.new('cat', None)
    bpy.context.scene.collection.objects.link(root)
    def body(w):
        ball(w, (0, 0.6, -3.0), (2.3, 1.5, 2.6))
        ball(w, (0, 0.4, -1.8), (1.7, 1.2, 1.2))
    blob('body', body, fur, root, 0.07)
    def head(w):
        ball(w, (0, 0, 0), (2.35, 1.75, 1.95))
        ball(w, (-1.25, -0.25, -0.75), (1.2, 1.2, 0.95)); ball(w, (1.25, -0.25, -0.75), (1.2, 1.2, 0.95))
        for s in (-1, 1):
            horn(w, (s * 1.35, 0.1, 1.05), (s * 2.55, 0.1, 2.45), 1.02, 0.16, 0.5, bend=(s * 0.12, 0, 0.1))
            horn(w, (s * 2.1, 0.1, -0.25), (s * 2.95, 0.1, -0.42), 0.42, 0.08, 0.7)
            horn(w, (s * 1.95, 0.1, -0.85), (s * 2.7, 0.1, -1.25), 0.42, 0.08, 0.7)
    skull = blob('head', head, fur, root, 0.05, 8)
    face = skin_of(skull)
    for s in (-1, 1):
        patch('inner ear', smooth_line([(s * 1.5, 0, 1.5), (s * 2.36, 0, 2.2), (s * 1.95, 0, 1.15)], True, 8) and [(p.x, p.z) for p in smooth_line([(s * 1.42, 0, 1.55), (s * 2.36, 0, 2.24), (s * 2.0, 0, 1.12)], True, 8)], face, violet, 0.0, 0.06, parent=root)
    for i, dx in enumerate((-0.38, 0, 0.38)):
        line = [(dx * (1 + 0.2 * t), 0, 1.72 - 0.62 * t * (1 if i == 1 else 0.8)) for t in [k / 10 for k in range(11)]]
        tube('stripe', [[(px, face(px, pz) - 0.01, pz) for px, _, pz in line]], 0.085, fur_light, root, thin=lambda t: math.sin(math.pi * (0.15 + 0.8 * t)))
    # eyes
    for s, look in ((-1, (-0.30, -0.10)), (1, (-0.34, -0.08))):
        cx, cz, rx, rz = s * 1.0, 0.18, 0.93, 1.02
        solid('socket', lambda w: ball(w, (cx, -1.42, cz), (rx + 0.1, 0.42, rz + 0.1)), ink, root)
        solid('eye', lambda w: ball(w, (0, 0, 0), (rx, 0.5, rz)), iris, root).location = (cx, -1.48, cz)
        px, pz = cx + look[0], cz + look[1]
        solid('pupil', lambda w: ball(w, (px, -1.86, pz), (0.43, 0.16, 0.54)), ink, root)
        solid('spark', lambda w: (ball(w, (px + 0.17, -2.02, pz + 0.25), (0.17, 0.05, 0.21)), ball(w, (px - 0.19, -2.02, pz - 0.24), (0.075, 0.04, 0.075))), spark, root)
    for line in ([(-2.05, 1.32), (-1.45, 1.62), (-0.62, 1.55)], [(0.66, 1.58), (1.5, 1.6), (2.08, 1.24)]):
        pts = smooth_line([(p[0], 0, p[1]) for p in line], steps=10)
        tube('brow', [[(p.x, -1.75, p.z) for p in pts]], 0.085, lamp, root, thin=lambda t: 0.55 + 0.45 * math.sin(math.pi * t))
    solid('nose', lambda w: (ball(w, (0, face(0, -0.62) - 0.03, -0.62), (0.2, 0.13, 0.13))), pink, root)
    grin = [(-1.12, -0.98), (-0.56, -1.22), (0, -1.08), (0.56, -1.22), (1.12, -0.98), (1.02, -1.48), (0.52, -1.74), (0, -1.62), (-0.52, -1.74), (-1.02, -1.48)]
    shape = [(p.x, p.z) for p in smooth_line([(a, 0, b) for a, b in grin], True, 8)]
    wide = [(p[0] * 1.09, (p[1] + 1.36) * 1.2 - 1.36) for p in shape]
    patch('lips', wide, face, ink, 0.0, 0.08, parent=root)
    patch('teeth', shape, face, white, 0.07, 0.06, parent=root, dome=0.05)
    for tx in (-0.74, -0.37, 0, 0.37, 0.74):
        tube('gap', [[(tx, face(tx, -1.4) - 0.17, -1.0 - 0.22 * (abs(tx) < 0.8)), (tx, face(tx, -1.6) - 0.17, -1.72)]], 0.022, fur_light, root)
    pts = smooth_line([(-1.05, 0, -1.26), (-0.5, 0, -1.5), (0, 0, -1.36), (0.5, 0, -1.5), (1.05, 0, -1.26)], steps=8)
    tube('bite', [[(p.x, face(p.x, p.z) - 0.17, p.z) for p in pts]], 0.022, fur_light, root)
    for s in (-1, 1):
        for k, (dz, dy) in enumerate(((-0.62, 0.32), (-0.82, 0.02), (-1.02, -0.3))):
            tube('whisker', [[(s * 1.45, face(s * 1.45, dz) - 0.02, dz), (s * 2.3, -1.5, dz + dy * 0.6), (s * 3.05, -1.4, dz + dy * 1.1)]], 0.03, lamp, root, thin=lambda t: 1 - 0.8 * t)
    root.location, root.scale, root.rotation_euler = at(x, y, 0), (size,) * 3, (0, tilt, 0)
    return root

cat(1030, 505, 0.95, 0.05)

# ------------------------------------------------ arm and paw
bend = [at(900, 790, -1.6), at(866, 655, -2.0), at(790, 560, -2.2), at(690, 516, -2.2), at(570, 484, -2.2), at(478, 420, -2.2), at(420, 352, -2.2)]
tube('arm', [evenly(smooth_line(bend), 0.08)], 0.33, fur, fine=12)
def hand(x, y, size, turn):
    root = bpy.data.objects.new('hand', None); bpy.context.scene.collection.objects.link(root)
    def build(w):
        ball(w, (0, 0, -0.1), (0.66, 0.42, 0.58))
        for a, b, r in ((-0.52, 0.3, 0.3), (-0.19, 0.55, 0.32), (0.22, 0.55, 0.32), (0.55, 0.28, 0.3)): ball(w, (a, -0.05, b), (r, r * 0.95, r * 1.05))
    palm = blob('palm', build, fur, root, 0.035, 5)
    front = skin_of(palm)
    for a, b, rx, rz in ((-0.53, 0.32, 0.13, 0.15), (-0.19, 0.6, 0.14, 0.16), (0.22, 0.6, 0.14, 0.16), (0.56, 0.3, 0.13, 0.15), (0, -0.12, 0.33, 0.25)):
        solid('bean', lambda w: ball(w, (a, front(a, b) + 0.02, b), (rx, 0.1, rz)), pink, root)
    root.location, root.scale, root.rotation_euler = at(x, y, -3.1), (size,) * 3, (0, turn, 0)
hand(414, 338, 1.12, -0.72)

# ------------------------------------------------ the red snapper
def snapper(x, y, size):
    root = bpy.data.objects.new('snapper', None); bpy.context.scene.collection.objects.link(root)
    def fins(w):
        for foot, tip in (((-0.75, 0, 1.2), (-1.12, 0, 2.05)), ((-0.32, 0, 1.4), (-0.42, 0, 2.4)), ((0.32, 0, 1.4), (0.42, 0, 2.4)), ((0.75, 0, 1.2), (1.12, 0, 2.05))): horn(w, foot, tip, 0.42, 0.07, 0.4)
        for s in (-1, 1):
            horn(w, (s * 1.5, 0, 0.1), (s * 2.35, 0, 0.62), 0.42, 0.08, 0.35); horn(w, (s * 1.5, 0, -0.2), (s * 2.45, 0, -0.1), 0.42, 0.08, 0.35)
    blob('fins', fins, red, root, 0.045, 5)
    face = solid('fish', lambda w: ball(w, (0, 0, 0), (1.82, 1.5, 1.72), rings=40), red, root)
    hole = solid('hole', lambda w: ball(w, (0, -1.2, -0.42), (1.36, 1.3, 0.98), rings=32), gum, None)
    cut = face.modifiers.new('mouth', 'BOOLEAN'); cut.object, cut.operation = hole, 'DIFFERENCE'
    try: cut.solver = 'EXACT'
    except Exception: pass
    hole.hide_render = True
    face.data.materials.append(gum)
    solid('back', lambda w: ball(w, (0, -0.15, -0.42), (1.3, 0.5, 0.95)), gum, root)
    solid('tongue', lambda w: ball(w, (0, -0.95, -1.05), (0.72, 0.5, 0.3)), pink, root)
    ring = [(math.cos(a) * 1.36, math.sin(a) * 0.98 - 0.42) for a in [TAU * i / 64 for i in range(65)]]
    def lip_y(px, pz):
        inside = 1 - (px / 1.82) ** 2 - (pz / 1.72) ** 2
        return -1.5 * math.sqrt(max(0.02, inside))
    tube('lip', [[(px, lip_y(px, pz) - 0.02, pz) for px, pz in ring]], 0.13, red, root)
    def teeth(w):
        for i in range(7):
            t = (i - 3) / 3; px = t * 1.12; pz = 0.98 * math.sqrt(max(0, 1 - (px / 1.36) ** 2)) - 0.42
            horn(w, (px, lip_y(px, pz) - 0.12, pz + 0.02), (px * 0.96, lip_y(px, pz) - 0.3, pz - 0.62 + abs(t) * 0.2), 0.19, 0.02, 1.0, 16)
        for i in range(6):
            t = (i - 2.5) / 2.5; px = t * 0.98; pz = -0.98 * math.sqrt(max(0, 1 - (px / 1.36) ** 2)) - 0.42
            horn(w, (px, lip_y(px, pz) - 0.12, pz - 0.02), (px * 0.96, lip_y(px, pz) - 0.3, pz + 0.56 - abs(t) * 0.16), 0.18, 0.02, 1.0, 16)
    solid('teeth', teeth, white, root)
    for s in (-1, 1):
        solid('eye', lambda w: ball(w, (s * 0.62, -1.18, 0.92), (0.44, 0.3, 0.45)), white, root)
        solid('pupil', lambda w: ball(w, (s * 0.56, -1.45, 0.82), (0.16, 0.08, 0.17)), ink, root)
        solid('spark', lambda w: ball(w, (s * 0.56 + 0.06, -1.53, 0.89), (0.05, 0.03, 0.05)), spark, root)
        tube('brow', [[(s * 1.16, -1.35, 1.46), (s * 0.28, -1.55, 1.12)]], 0.13, red, root)
    root.location, root.scale = at(x, y, -0.6), (size,) * 3
snapper(676, 492, 0.86)

# ------------------------------------------------ the O that got away
def maki(x, y, size, turn):
    root = bpy.data.objects.new('maki', None); bpy.context.scene.collection.objects.link(root)
    def drum(w, r, front, back, soft=0.12):
        made = bmesh.ops.create_cone(w, cap_ends=True, segments=96, radius1=r, radius2=r, depth=back - front)
        bmesh.ops.transform(w, matrix=Matrix.Translation((0, (front + back) / 2, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), verts=made['verts'])
        bmesh.ops.bevel(w, geom=[e for e in w.edges if abs(e.calc_face_angle(0)) > 1], offset=soft, segments=5, affect='EDGES')
    solid('nori', lambda w: drum(w, 1.2, -0.5, 0.6), nori, root)
    solid('rice bed', lambda w: drum(w, 1.03, -0.56, 0.4, 0.1), rice, root)
    solid('yolk', lambda w: ball(w, (0, -0.5, 0), (0.46, 0.32, 0.46)), gold, root)
    dice = random.Random(4)
    def grains(w):
        for i in range(260):
            a, r = i * 2.39996, math.sqrt((i + 0.5) / 260) * 0.98
            if r < 0.5: continue
            ball(w, (math.cos(a) * r, -0.56 - dice.random() * 0.05, math.sin(a) * r), (0.115, 0.075, 0.062), dice.random() * TAU, rings=6)
    solid('grains', grains, rice, root)
    root.location, root.scale, root.rotation_euler = at(x, y, -2.4), (size,) * 3, (0.12, turn, -0.22)
maki(338, 250, 1.0, 0)

# ------------------------------------------------ letters: rice under a slab of golden egg
letters = letter_lines(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'src', 'lettering.js'), encoding='utf-8').read())
def sushi_letter(letter, x, y, high, turn):
    root = bpy.data.objects.new(letter, None); bpy.context.scene.collection.objects.link(root)
    lines, width = letters[letter]; s = high / 100
    paths = [evenly([((px - width / 2) * s, 0, (50 - py) * s) for px, py in line], 0.04) for line in lines]
    slab = tube('slab', paths, 0.41, gold, root, fine=10); slab.location = (0, -0.35, 0.05)
    bed = tube('bed', [evenly([((px - width / 2) * s, 0.25, (50 - py) * s - 0.16) for px, py in line], 0.04) for line in lines], 0.42, rice, root, fine=10)
    dice = random.Random(ord(letter))
    def grains(w):
        for path in paths:
            for p, q in zip(path, path[1:] + path[-1:]):
                along = (q - p).normalized() if (q - p).length else Vector((0, 0, 1)); side = Vector((-along.z, 0, along.x))
                for _ in range(3 if len(path) > 3 else 60):
                    a = dice.uniform(-0.35 * math.pi, 1.35 * math.pi) + math.pi; c = p + Vector((0, 0.25, -0.16)) + side * math.cos(a) * 0.43 + Vector((0, math.sin(a) * 0.43, 0))
                    ball(w, c, (0.12, 0.075, 0.066), dice.random() * TAU, rings=5)
    solid('grains', grains, rice, root)
    root.location, root.rotation_euler = at(x + width * s * 50, y + high * 50, -0.4), (0, turn, 0)
for letter, x, dy, turn in (('Y', 104, 0, -0.07), ('I', 528, 4, 0.05), ('N', 630, -4, -0.03), ('K', 816, 4, 0.05), ('!', 984, -6, 0.13)):
    sushi_letter(letter, x, 78 + dy, 1.7, turn)

# ------------------------------------------------ the bar behind
back = stuff('back', '#140b52', rough=0.6, coat=0.0)
def wall(w):
    made = bmesh.ops.create_grid(w, x_segments=1, y_segments=1, size=12)
    bmesh.ops.transform(w, matrix=Matrix.Translation((0, 7, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), verts=made['verts'])
solid('wall', wall, back)
shoot(out)
