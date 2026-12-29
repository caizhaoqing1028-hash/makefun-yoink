"""Three more floors of the tower, for the nights after the first: the kitchen, the roof and the dark store room.
Cold, deep colours only, as everywhere: what bites is red, what pays is gold."""
import random

from paints import *
from sushi import drum, slab_mesh
from levels import ring, slab, slab_joint


# ---------------------------------------------------------------- the kitchen

def grill_belt():
    """Steel bars on two chains: the rack of an oven, over the gas."""
    root = empty('grill')
    steel = stuff('grill steel', '#7f93c8', rough=0.16, coat=0.7, metal=0.75, edge='#e8f4ff', edge_power=0.6, edge_from=0.5)
    dark = stuff('grill chain', '#2b3a78', rough=0.35, coat=0.5, metal=0.4, edge='#a8c4ff', edge_power=0.7, edge_from=0.5)
    for k in range(-6, 7):
        z = k * 0.24 + 0.12
        tube('bar', [[(-0.62, 0, z), (0.62, 0, z)]], 0.036 if k % 2 else 0.052, steel, root)
    for s in (-1, 1):
        for k in range(-6, 7):
            z = k * 0.24
            solid('link', lambda w: slab_mesh(w, 0.055, -0.05, 0.05, z - 0.1, z + 0.1, 0.045), dark, root).location = (s * 0.655, -0.02, 0)
            solid('pin', lambda w: ball(w, (s * 0.655, -0.09, z + 0.12), (0.05, 0.05, 0.05), rings=12), steel, root)
    return root


def pan(root, x, z, r, handle, steel, dark, lean=0.0):
    """A frying pan on a hook, its inside to the camera."""
    hang = empty('hang')
    hang.parent, hang.location, hang.rotation_euler = root, (x, 0.5, z), (0, lean, 0)
    solid('pan', lambda w: ball(w, (0, 0.1, -handle - r), (r, 0.14, r), rings=36), steel, hang)
    tube('rim', [ring(0, -handle - r, r, 0.02, 44)], 0.045, steel, hang, closed=True)
    solid('inside', lambda w: ball(w, (0, -0.02, -handle - r), (r * 0.86, 0.05, r * 0.86), rings=32), dark, hang)
    tube('handle', [[(0, 0.02, -handle + 0.02), (0, 0.0, -0.1)]], 0.055, dark, hang)
    tube('eye', [ring(0, -0.05, 0.07, 0.0, 16)], 0.028, steel, hang, closed=True)
    return hang


def kitchen():
    """Tiles, a hood, and pans on a rail."""
    root = empty('kitchen')
    dice = random.Random(3)
    shades = [stuff(f'tile {k}', color, rough=0.12, coat=1.0, edge='#a8c8ff', edge_power=0.25, edge_from=0.7) for k, color in enumerate(('#26407e', '#2c4a90', '#223a74'))]
    for i in range(-5, 6):
        for j in range(-7, 8):
            slab('tile', i * 0.58, j * 0.58, 0.54, 0.54, shades[dice.choice((0, 0, 1, 2))], root, y=1.4, deep=0.16, soft=0.05)
    steel = stuff('kitchen steel', '#9fb6ec', rough=0.16, coat=0.8, metal=0.7, edge='#f0f8ff', edge_power=0.8, edge_from=0.5)
    dark = stuff('kitchen iron', '#1c2a5c', rough=0.35, coat=0.6, edge='#7fa4ff', edge_power=0.6, edge_from=0.5)
    tube('rail', [[(-3, 0.45, 2.72), (3, 0.45, 2.72)]], 0.055, steel, root)
    for x, r, handle, lean in ((-2.2, 0.5, 0.56, 0.05), (-1.12, 0.36, 0.62, -0.04), (1.2, 0.4, 0.58, 0.05), (2.22, 0.52, 0.5, -0.05)):
        tube('hook', [smooth_line([(x, 0.4, 2.8), (x + 0.07, 0.34, 2.72), (x, 0.32, 2.62), (x - 0.05, 0.4, 2.62)])], 0.03, steel, root)
        pan(root, x, 2.66, r, handle, steel, dark, lean)
    for x in (-0.36, 0.42):  # a ladle and a skimmer in between
        hang = empty('ladle')
        hang.parent, hang.location = root, (x, 0.5, 2.62)
        tube('stem', [[(0, 0, 0), (0, 0, -0.95)]], 0.035, steel, hang)
        solid('cup', lambda w: ball(w, (0, -0.06, -1.1), (0.2, 0.14, 0.18), rings=24), steel, hang)
    shelf = stuff('shelf', '#3a56a8', rough=0.3, coat=0.6, metal=0.3, edge='#b8d4ff', edge_power=0.6, edge_from=0.5)
    for s, z in ((-1, -0.35), (1, -0.35), (-1, -2.0), (1, -2.0)):
        slab('shelf', s * 2.1, z, 1.6, 0.12, shelf, root, y=0.8, deep=0.7, soft=0.03)
        for k in range(3):
            x = s * 2.1 + (k - 1) * 0.48
            kind = dice.choice(('bowls', 'bottle', 'pot'))
            if kind == 'bowls':
                for n in range(3):
                    solid('bowl', lambda w: ball(w, (x, 0.6, z + 0.17 + n * 0.12), (0.22, 0.22, 0.1), rings=22), steel, root)
            elif kind == 'bottle':
                blob('bottle', lambda w: (ball(w, (x, 0.6, z + 0.28), (0.14, 0.14, 0.24)), horn(w, (x, 0.6, z + 0.44), (x, 0.6, z + 0.72), 0.07, 0.055)), dark, root, grain=0.03, smooth=4)
            else:
                solid('pot', lambda w: slab_mesh(w, 0.22, -0.2, 0.2, 0, 0.36, 0.06), steel, root).location = (x, 0.6, z + 0.06)
    return root


def burner():
    """A gas ring seen from above, with the iron grate that carries the pots. The game lights it."""
    root = empty('burner')
    iron = stuff('grate', '#24366e', rough=0.4, coat=0.5, edge='#8fb4ff', edge_power=0.6, edge_from=0.5)
    steel = stuff('burner steel', '#5a74b8', rough=0.25, coat=0.7, metal=0.5, edge='#c8e0ff', edge_power=0.6, edge_from=0.5)
    tube('ring', [ring(0, 0, 0.62, 0.2, 60)], 0.12, steel, root, closed=True)
    solid('cap', lambda w: ball(w, (0, 0.2, 0), (0.3, 0.14, 0.3), rings=30), steel, root)
    tube('outer', [ring(0, 0, 1.3, 0.1, 80)], 0.07, iron, root, closed=True)
    for k in range(4):
        a = TAU * k / 4 + TAU / 8
        tube('arm', [[(math.cos(a) * 0.4, -0.05, math.sin(a) * 0.4), (math.cos(a) * 1.3, 0.05, math.sin(a) * 1.3)]], 0.08, iron, root)
    return root
