"""Letters you could eat: a thick slab of golden egg on a bed of rice, in the game's own hand."""
import os
import random

from paints import *
from sushi import drum, grains_over, slab_mesh

SHAPES = letter_lines(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'lettering.js'), encoding='utf-8').read())


def rounded(root, name, paths, radius, mat, shift=(0, 0, 0), fine=12):
    """A tube with round ends and round corners."""
    thing = tube(name, paths, radius, mat, root, fine=fine)
    ends = []
    for path in paths:
        ends += [path[0], path[-1]]
        for a, b, c in zip(path, path[1:], path[2:]):
            if (b - a).length > 1e-6 and (c - b).length > 1e-6 and (b - a).angle(c - b) > 0.5:
                ends.append(b)
    caps = solid(name + ' ends', lambda w: [ball(w, p, (radius,) * 3, rings=20) for p in ends], mat, root)
    thing.location = caps.location = shift
    return thing


def melted(root, name, paths, radius, mat, shift=(0, 0, 0), grain=0.036, smooth=46):
    """The same strokes run together like warm egg: no seam where two of them meet."""
    def build(w):
        for path in paths:
            for p in path:
                ball(w, p, (radius,) * 3, rings=16)
    thing = blob(name, build, mat, root, grain, smooth)
    thing.location = shift
    return thing


def strokes(letter, high):
    lines, width = SHAPES[letter]
    s = high / 100
    exact = [[Vector(((x - width / 2) * s, 0, (50 - y) * s)) for x, y in line] for line in lines]
    return exact, width * s


def smooth_corners(path, gap):
    """Even steps, but every sharp corner keeps its point."""
    out = []
    piece = [path[0]]
    for a, b, c in zip(path, path[1:], path[2:]):
        piece.append(b)
        if (b - a).length > 1e-6 and (c - b).length > 1e-6 and (b - a).angle(c - b) > 0.5:
            out += evenly(piece, gap)
            piece = [b]
    piece.append(path[-1])
    out += evenly(piece, gap)
    clean = [out[0]]
    for p in out[1:]:
        if (p - clean[-1]).length > gap * 0.2:
            clean.append(p)
    return clean if len(clean) > 1 else [out[0], out[0] + Vector((0, 0, -0.001))]


def sushi_letter(letter, high=1.7, fat=0.43):
    """A slab of egg in the shape of a letter, on a bed of rice."""
    root = empty(letter)
    exact, _ = strokes(letter, high)
    paths = [smooth_corners(path, 0.045) for path in exact]
    melted(root, 'slab', paths, fat * 1.03, paint('gold'), (0, -0.42, 0.06))
    rounded(root, 'bed', paths, fat * 1.02, paint('rice'), (0.04, 0.22, -0.2))
    dice = random.Random(ord(letter))
    places = []
    for path in paths:
        for p, q in zip(path, path[1:]):
            along = (q - p).normalized() if (q - p).length > 1e-6 else Vector((0, 0, 1))
            side = Vector((-along.z, 0, along.x))
            for _ in range(3 if len(path) > 4 else 70):
                a = dice.uniform(0, TAU)
                places.append(p + Vector((0.04, 0.2, -0.2)) + side * math.cos(a) * fat * 1.05 + Vector((0, math.sin(a) * fat * 1.05, 0)))
        for a, b, c in zip(path, path[1:], path[2:]):
            if (b - a).length > 1e-6 and (c - b).length > 1e-6 and (b - a).angle(c - b) > 0.5:
                for _ in range(90):
                    v = Vector((dice.gauss(0, 1), dice.gauss(0, 1), dice.gauss(0, 1))).normalized()
                    places.append(b + Vector((0.04, 0.2, -0.2)) + v * fat * 1.04)
        for end, way in ((path[0], path[0] - path[min(3, len(path) - 1)]), (path[-1], path[-1] - path[max(0, len(path) - 4)])):
            way = way.normalized() if way.length > 1e-6 else Vector((0, 0, 1))
            for _ in range(46):
                v = Vector((dice.gauss(0, 1), dice.gauss(0, 1), dice.gauss(0, 1))).normalized()
                if v.dot(way) < 0:
                    v = v - 2 * v.dot(way) * way
                places.append(end + Vector((0.04, 0.2, -0.2)) + v * fat * 1.04)
    grains_over(root, places, dice, size=0.92)
    return root


def roll_letter(r=1.31):
    """The O is what the cat came for: a whole fat roll, end on. A thick ring of egg lies on it, a letter like the others; inside are salmon and cucumber."""
    root = empty('O')
    dice = random.Random(79)
    solid('nori', lambda w: drum(w, r + 0.03, -0.5, 0.7, 0.13), paint('nori'), root)
    solid('bed', lambda w: drum(w, r - 0.05, -0.62, 0.2, 0.1), paint('rice'), root)
    thick = 0.345
    middle = r - 0.105 - thick
    ring = [Vector((math.sin(TAU * i / 72) * middle, 0, math.cos(TAU * i / 72) * middle)) for i in range(73)]
    melted(root, 'slab', [ring], thick, paint('gold'), (0, -0.66, 0))
    core, up = 0.29, 0.03
    for name, side, mat in (('salmon', -0.56, 'salmon'), ('cucumber', 0.56, 'cucumber')):
        thing = solid(name, lambda w: slab_mesh(w, core / 2, -0.15, 0.15, -core * 1.05, core * 1.05, 0.06), paint(mat), root)
        thing.location = (side * core, -0.86, up)
    places = []
    for i in range(760):
        a, far = i * 2.39996, math.sqrt((i + 0.5) / 760) * (r - 0.04)
        x, z = math.cos(a) * far, math.sin(a) * far
        covered = abs(x) < core * 1.12 and abs(z - up) < core * 1.12
        if (far < middle - thick * 0.7 and not covered) or far > middle + thick * 0.72:
            places.append((x, -0.76 - dice.random() * 0.07, z))
    grains_over(root, places, dice, size=0.92)
    root.rotation_euler = (0.16, 0, -0.3)
    return root


def gold_glyph(letter, high=1.0, fat=0.19):
    """Digits for sums of money."""
    root = empty('glyph ' + letter)
    if letter == 'x':
        exact = [[Vector((-0.24, 0, 0.12)), Vector((0.24, 0, -0.36))], [Vector((0.24, 0, 0.12)), Vector((-0.24, 0, -0.36))]]
    elif letter == '+':
        exact = [[Vector((-0.27, 0, -0.02)), Vector((0.27, 0, -0.02))], [Vector((0, 0, 0.25)), Vector((0, 0, -0.29))]]
    else:
        exact, _ = strokes(letter, high)
    paths = [smooth_corners(path, 0.03) for path in exact]
    rounded(root, 'back', paths, fat * 1.4, lamp_stuff('flat ink', '#0b0430', 1.0), (0.01, 1.2, -0.05))
    rounded(root, 'side', paths, fat * 1.02, stuff('gold side', '#d2600a', rough=0.3, coat=0.5, glow=0.3), (0.02, 0.2, -0.075))
    rounded(root, 'gold', paths, fat, paint('gold'), (0, -0.2, 0))
    return root


def key(wide=2.3, high=0.72):
    """The one key."""
    root = empty('key')
    from sushi import slab_mesh
    solid('well', lambda w: slab_mesh(w, wide / 2 + 0.1, 0.1, 0.5, -high / 2 - 0.26, high / 2 + 0.1, 0.19), paint('ink'), root)
    solid('side', lambda w: slab_mesh(w, wide / 2, -0.1, 0.3, -high / 2 - 0.15, high / 2 - 0.1, 0.17), stuff('key side', '#c65a06', rough=0.35, coat=0.6, glow=0.25), root)
    solid('cap', lambda w: slab_mesh(w, wide / 2, -0.6, -0.05, -high / 2, high / 2, 0.2), paint('gold'), root)
    return root
