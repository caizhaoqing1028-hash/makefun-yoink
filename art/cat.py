"""The thief. It is modelled in loose parts, so that the game can put any mouth under any pair of ears."""
from paints import *

EYES = ((-1.0, 0.18), (1.0, 0.18))
EYE_WIDE, EYE_TALL = 0.95, 1.04


def head(ears='up'):
    """ears: up (all well), back (frightened), limp (caught)"""
    def build(w):
        ball(w, (0, 0, 0), (2.38, 1.75, 1.95))
        for s in (-1, 1):
            ball(w, (s * 1.28, -0.25, -0.75), (1.22, 1.2, 0.95))
            if ears == 'up':
                horn(w, (s * 1.18, 0.1, 1.1), (s * 1.92, 0.1, 3.0), 1.04, 0.15, 0.5, bend=(s * 0.1, 0, 0.0))
            elif ears == 'back':
                horn(w, (s * 1.4, 0.1, 1.0), (s * 2.86, 0.15, 2.12), 1.0, 0.15, 0.5, bend=(s * 0.02, 0, 0.16))
            else:
                horn(w, (s * 1.5, 0.1, 0.95), (s * 3.05, -0.1, 0.55), 0.95, 0.16, 0.5, bend=(s * 0.12, 0, 0.42))
            horn(w, (s * 2.1, 0.1, -0.25), (s * 2.98, 0.1, -0.42), 0.42, 0.08, 0.7)
            horn(w, (s * 1.95, 0.1, -0.85), (s * 2.74, 0.1, -1.25), 0.42, 0.08, 0.7)
    root = empty('head')
    skull = blob('skull', build, paint('fur'), root, 0.05, 8)
    face = skin_of(skull)
    shape = {'up': [(1.12, 1.6), (1.84, 2.72), (1.98, 1.32)], 'back': [(1.42, 1.5), (2.62, 1.98), (2.0, 0.98)], 'limp': [(1.62, 1.22), (2.78, 0.66), (2.0, 0.62)]}[ears]
    for s in (-1, 1):
        patch('inner ear', [(p.x, p.z) for p in smooth_line([(s * a, 0, b) for a, b in shape], True, 8)], face, paint('inner ear'), 0.0, 0.06, parent=root)
    for i, dx in enumerate((-0.4, 0, 0.4)):
        line = [(dx * (1 + 0.2 * t), 1.74 - 0.6 * t * (1.05 if i == 1 else 0.8)) for t in [k / 10 for k in range(11)]]
        tube('stripe', [[(a, face(a, b) - 0.01, b) for a, b in line]], 0.09, paint('stripe'), root, thin=lambda t: math.sin(math.pi * (0.15 + 0.8 * t)))
    for s in (-1, 1):
        for k in (0, 1):
            line = [(s * (2.12 - 0.42 * t), 0.42 - 0.42 * k - 0.1 * t) for t in [j / 8 for j in range(9)]]
            tube('stripe', [[(a, face(a, b) - 0.01, b) for a, b in line]], 0.065, paint('stripe'), root, thin=lambda t: math.sin(math.pi * (0.12 + 0.8 * t)))
    solid('nose', lambda w: (ball(w, (-0.08, face(0, -0.6) - 0.05, -0.58), (0.14, 0.12, 0.11)), ball(w, (0.08, face(0, -0.6) - 0.05, -0.58), (0.14, 0.12, 0.11)), ball(w, (0, face(0, -0.66) - 0.05, -0.67), (0.09, 0.1, 0.1))), paint('pink'), root)
    return root


def smooth_skull():
    """The bare front of the head, for laying mouths on."""
    def build(w):
        ball(w, (0, 0, 0), (2.38, 1.75, 1.95))
        for s in (-1, 1):
            ball(w, (s * 1.28, -0.25, -0.75), (1.22, 1.2, 0.95))
    skull = blob('ghost', build, paint('fur'), None, 0.05, 8)
    skull.hide_render = True
    return skin_of(skull)


def eye(side=1):
    """One eye without its pupil. The game slides the pupil about."""
    root = empty('eye')
    solid('socket', lambda w: ball(w, (0, 0.06, 0), (EYE_WIDE + 0.1, 0.42, EYE_TALL + 0.1)), paint('ink'), root)
    solid('ball', lambda w: ball(w, (0, 0, 0), (EYE_WIDE, 0.6, EYE_TALL), rings=40), paint('eye glass'), root)
    return root


def pupil():
    root = empty('pupil')
    solid('pupil', lambda w: ball(w, (0, 0, 0), (0.46, 0.16, 0.58), rings=32), paint('ink'), root)
    solid('spark', lambda w: (ball(w, (0.17, -0.2, 0.27), (0.18, 0.05, 0.22)), ball(w, (-0.2, -0.2, -0.26), (0.08, 0.04, 0.08))), paint('spark'), root)
    return root


def closed_eye():
    """Shut tight with joy: a neon arch."""
    root = empty('joy')
    line = smooth_line([(-0.72, 0, -0.22), (-0.4, 0, 0.28), (0, 0, 0.46), (0.4, 0, 0.28), (0.72, 0, -0.22)], steps=10)
    tube('arch', [line], 0.13, paint('cat light'), root, thin=lambda t: 0.6 + 0.4 * math.sin(math.pi * t))
    return root


def dizzy_eye():
    root = empty('dizzy')
    solid('socket', lambda w: ball(w, (0, 0.06, 0), (EYE_WIDE + 0.06, 0.42, EYE_TALL + 0.02)), paint('ink'), root)
    solid('ball', lambda w: ball(w, (0, 0, 0), (EYE_WIDE - 0.04, 0.6, EYE_TALL - 0.08), rings=40), paint('white'), root)
    turns = [(math.cos(a) * r, -0.62 + r * r * 0.35, math.sin(a) * r) for a, r in [(k * 0.16, 0.05 + 0.0072 * k) for k in range(104)]]
    tube('spiral', [turns], 0.062, paint('ink'), root)
    return root


def star_eye():
    root = empty('star')
    pts = []
    for k in range(10):
        a, r = math.pi / 2 + k * math.pi / 5, 0.74 if k % 2 == 0 else 0.36
        pts.append((math.cos(a) * r, math.sin(a) * r))
    patch('star', [(p.x, p.z) for p in smooth_line([(a, 0, b) for a, b in pts], True, 6)], lambda x, z, miss=0: 0.2 * (x * x + z * z), paint('gold'), 0.0, 0.16, parent=root, dome=0.12)
    return root


def ring(outline, front, grow, name, mat, root, lift, thick, dome=0.0):
    cx = sum(p[0] for p in outline) / len(outline)
    cz = sum(p[1] for p in outline) / len(outline)
    wide = max(p[0] for p in outline) - min(p[0] for p in outline)
    tall = max(p[1] for p in outline) - min(p[1] for p in outline)
    return patch(name, [(cx + (a - cx) * (1 + 2 * grow / wide), cz + (b - cz) * (1 + 2 * grow / tall)) for a, b in outline], front, mat, lift, thick, parent=root, dome=dome)


def round_outline(points, steps=8):
    return [(p.x, p.z) for p in smooth_line([(a, 0, b) for a, b in points], True, steps)]


def mouth(kind):
    face = smooth_skull()
    root = empty('mouth ' + kind)
    if kind == 'smirk':  # pleased with itself
        for s in (-1, 1):
            line = smooth_line([(0, 0, -0.86), (s * 0.2, 0, -1.06), (s * 0.52, 0, -1.06), (s * (0.82 if s < 0 else 1.0), 0, -0.82 if s < 0 else -0.7)], steps=10)
            tube('lip', [[(p.x, face(p.x, p.z) - 0.02, p.z) for p in line]], 0.075, paint('cat light'), root, thin=lambda t: 1 - 0.35 * t)
        solid('fang', lambda w: horn(w, (0.5, face(0.5, -1.06) - 0.04, -1.08), (0.47, face(0.5, -1.3) - 0.06, -1.4), 0.12, 0.02), paint('white'), root)
    elif kind == 'teeth':  # oh dear: clenched, corners down, two little fangs over the lower row
        wide, half, mid, n = 1.2, 0.4, -1.36, 4.5
        skin = lambda x, z, miss=0.0: face(0, -1.36) - 0.1 + 0.2 * x * x
        sag = lambda x: mid - 0.13 * (x / wide) ** 2
        rim = lambda x, inset=0.0: (half - inset) * max(0.0, 1 - min(1.0, abs(x) / (wide - inset)) ** n) ** (1 / n)
        turns = [TAU * k / 96 for k in range(96)]
        bow = lambda v: math.copysign(abs(v) ** (2 / n), v)
        outline = [(wide * bow(math.cos(a)), sag(wide * bow(math.cos(a))) + half * bow(math.sin(a))) for a in turns]
        ring(outline, skin, 0.07, 'lips', paint('cat light'), root, -0.04, 0.05)
        patch('gap', outline, skin, paint('ink'), 0.03, 0.04, 0.05, parent=root)
        cuts = [-1.17, -0.78, -0.39, 0.0, 0.39, 0.78, 1.17]
        def tooth(a0, a1, up, down, lift, color='white', grow=0.0):
            g, soft = 0.016 - grow, 0.06
            span = [a0 + g + (a1 - a0 - 2 * g) * k / 14 for k in range(15)]
            round_ = lambda x: soft * max(0.0, 1 - (min(x - a0, a1 - x) - g) / 0.09) ** 2
            pts = [(x, up(x) - g - round_(x)) for x in span] + [(x, down(x) + g + round_(x)) for x in reversed(span)]
            patch('tooth', pts, skin, paint(color), lift, 0.05, 0.04, parent=root, dome=0.06 if color == 'white' else 0)
        for k, (a0, a1) in enumerate(zip(cuts, cuts[1:])):
            edge = lambda x: rim(x, 0.03)
            tooth(a0, a1, lambda x: sag(x) + edge(x), lambda x: sag(x), 0.09)
            tooth(a0, a1, lambda x: sag(x), lambda x: sag(x) - edge(x), 0.09)
        for a0, a1 in ((-0.78, -0.39), (0.39, 0.78)):  # the fangs
            c = (a0 + a1) / 2
            point = lambda x, more=0.0: sag(x) - (0.27 + more) * max(0.0, 1 - abs(x - c) / (0.2 + more)) ** 0.8
            tooth(a0, a1, lambda x: sag(x) + rim(x, 0.03) - 0.02, lambda x: point(x, 0.05), 0.17, 'ink', 0.03)
            tooth(a0, a1, lambda x: sag(x) + rim(x, 0.03), lambda x: point(x), 0.22)
    elif kind in ('greedy', 'scream', 'happy'):
        shape = {
            'greedy': [(-1.05, -0.86), (-0.5, -1.0), (0, -0.94), (0.5, -1.0), (1.05, -0.86), (0.86, -1.5), (0, -1.86), (-0.86, -1.5)],
            'happy': [(-1.2, -0.8), (-0.55, -1.0), (0, -0.92), (0.55, -1.0), (1.2, -0.8), (0.98, -1.52), (0, -1.92), (-0.98, -1.52)],
            'scream': [(-0.86, -0.92), (0, -0.84), (0.86, -0.92), (1.02, -1.45), (0.72, -1.92), (0, -2.02), (-0.72, -1.92), (-1.02, -1.45)],
        }[kind]
        shape = round_outline(shape)
        ring(shape, face, 0.1, 'lips', paint('cat light'), root, -0.02, 0.06)
        patch('hole', shape, face, paint('mouth'), 0.03, 0.05, parent=root)
        tz, tw = {'greedy': (-1.62, 0.52), 'happy': (-1.66, 0.62), 'scream': (-1.78, 0.6)}[kind]
        solid('tongue', lambda w: ball(w, (0.05, face(0, tz) + 0.05, tz), (tw, 0.16, 0.24 if kind != 'greedy' else 0.2)), paint('pink'), root)
        if kind == 'greedy':  # it is hanging out
            solid('lick', lambda w: (ball(w, (0.42, face(0.42, -1.72) - 0.05, -1.72), (0.3, 0.13, 0.3)), ball(w, (0.46, face(0.42, -1.9) - 0.05, -1.98), (0.27, 0.12, 0.26))), paint('pink'), root)
        def fangs(w):
            for s in (-1, 1):
                horn(w, (s * 0.62, face(s * 0.62, -1.0) - 0.1, -0.98), (s * 0.57, face(s * 0.6, -1.3) - 0.12, -1.36), 0.15, 0.02)
                if kind == 'scream':
                    horn(w, (s * 0.52, face(s * 0.5, -1.86) - 0.08, -1.88), (s * 0.5, face(s * 0.5, -1.6) - 0.1, -1.6), 0.12, 0.02)
        solid('fangs', fangs, paint('white'), root)
    elif kind == 'full':  # both cheeks packed
        def cheeks(w):
            for s in (-1, 1):
                ball(w, (s * 1.36, -1.0, -1.02), (1.16, 0.95, 0.92))
        solid('cheeks', cheeks, paint('fur'), root)
        solid('pout', lambda w: (ball(w, (0, -1.72, -1.0), (0.2, 0.14, 0.12)), ball(w, (0, -1.72, -1.16), (0.17, 0.14, 0.1))), paint('pink'), root)
    elif kind == 'oh':
        shape = [(math.cos(a) * 0.32, math.sin(a) * 0.38 - 1.16) for a in [TAU * k / 24 for k in range(24)]]
        ring(shape, face, 0.09, 'lips', paint('cat light'), root, -0.01, 0.06)
        patch('hole', shape, face, paint('mouth'), 0.04, 0.05, parent=root)
    elif kind == 'sad':
        line = smooth_line([(-0.7, 0, -1.4), (-0.36, 0, -1.14), (0, 0, -1.26), (0.36, 0, -1.14), (0.7, 0, -1.4)], steps=10)
        tube('lip', [[(p.x, face(p.x, p.z) - 0.02, p.z) for p in line]], 0.075, paint('cat light'), root, thin=lambda t: 0.6 + 0.4 * math.sin(math.pi * t))
    return root


def body():
    root = empty('body')
    def build(w):
        ball(w, (0, 0.6, -3.0), (2.35, 1.5, 2.7))
        ball(w, (0, 0.4, -1.8), (1.7, 1.2, 1.2))
    blob('body', build, paint('fur'), root, 0.07)
    # a napkin round its neck: it came here to eat
    front = skin_of(bpy.data.objects['body.001'] if 'body.001' in bpy.data.objects else [o for o in bpy.data.objects if o.name.startswith('body') and o.type == 'MESH'][0])
    bib = [(-1.02, -1.86), (-0.5, -2.02), (0, -2.06), (0.5, -2.02), (1.02, -1.86), (0.98, -2.7), (0.62, -3.42), (0, -3.86), (-0.62, -3.42), (-0.98, -2.7)]
    chest = lambda x, z, miss=0.0: front(0, -2.6) - 0.16 + 0.22 * x * x
    patch('napkin', round_outline(bib, 8), chest, paint('cloth'), 0.05, 0.05, 0.05, parent=root)
    fish = [(-0.42, -2.78), (-0.1, -2.56), (0.24, -2.66), (0.46, -2.56), (0.4, -2.8), (0.46, -3.02), (0.24, -2.92), (-0.1, -3.0)]
    line = smooth_line([(a, 0, b) for a, b in fish], True, 8)
    tube('fish', [[(p.x, chest(p.x, p.z) - 0.13, p.z) for p in line + [line[0]]]], 0.035, paint('napkin print'), root)
    return root


def paw(turn=0.0, bandage=False):
    """Toes up and beans to the front; turn it with `turn`."""
    root = empty('paw')
    def build(w):
        ball(w, (0, 0, -0.1), (0.68, 0.42, 0.6))
        for a, b, r in ((-0.53, 0.3, 0.31), (-0.19, 0.56, 0.33), (0.22, 0.56, 0.33), (0.56, 0.28, 0.31)):
            ball(w, (a, -0.05, b), (r, r * 0.95, r * 1.05))
        ball(w, (0, 0.05, -0.6), (0.4, 0.34, 0.4))
    palm = blob('palm', build, paint('fur'), root, 0.032, 5)
    front = skin_of(palm)
    for a, b, rx, rz in ((-0.54, 0.32, 0.14, 0.16), (-0.19, 0.61, 0.15, 0.17), (0.22, 0.61, 0.15, 0.17), (0.57, 0.3, 0.14, 0.16)):
        solid('bean', lambda w: ball(w, (a, front(a, b) + 0.02, b), (rx, 0.1, rz)), paint('pink'), root)
    solid('pad', lambda w: (ball(w, (0, front(0, -0.1) + 0.02, -0.08), (0.26, 0.12, 0.22)), ball(w, (-0.17, front(-0.17, -0.2) + 0.03, -0.2), (0.17, 0.12, 0.15)), ball(w, (0.17, front(0.17, -0.2) + 0.03, -0.2), (0.17, 0.12, 0.15))), paint('pink'), root)
    if bandage:
        top = skin_of(*[o for o in root.children if o.type == 'MESH'])
        for k, slant in enumerate((0.8, -0.75)):  # two plasters, crossed
            line, half, fat = [], 0.42, 0.155
            for end in (1, -1):
                for step in range(9):
                    turn_ = -math.pi / 2 + math.pi * step / 8
                    px, pz = end * (half + math.cos(turn_) * fat), end * math.sin(turn_) * fat
                    line.append((px * math.cos(slant) - pz * math.sin(slant), px * math.sin(slant) + pz * math.cos(slant) - 0.12))
            patch('plaster', line, top, paint('plaster'), 0.05 + k * 0.05, 0.05, parent=root)
    root.rotation_euler = (0, turn, 0)
    return root


def arm_piece():
    """A straight length of arm; the game bends it."""
    root = empty('arm')
    tube('arm', [[(-1.5, 0, 0), (1.5, 0, 0)]], 0.3, paint('arm fur'), root, fine=24)
    return root


def hand_on_counter():
    root = empty('grip')
    def build(w):
        ball(w, (0, 0, 0.1), (0.72, 0.5, 0.42))
        for a in (-0.42, 0, 0.42):
            ball(w, (a, -0.3, -0.12), (0.25, 0.3, 0.32))
    blob('grip', build, paint('fur'), root, 0.035, 4)
    for a in (-0.21, 0.21):
        tube('toe line', [[(a, -0.62, -0.02), (a, -0.6, -0.26)]], 0.024, paint('cat light'), root)
    return root
