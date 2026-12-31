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


# ---------------------------------------------------------------- the roof

def truss_belt():
    """The arm of a crane: two rails and a zigzag of struts. Far below, the street."""
    root = empty('truss')
    steel = stuff('truss', '#22308c', rough=0.3, coat=0.6, metal=0.3, edge='#9ab8ff', edge_power=0.8, edge_from=0.5)
    light = lamp_stuff('truss lamp', '#9fe8ff', 1.6)
    for s in (-1, 1):
        tube('rail', [[(s * 0.655, 0, -2), (s * 0.655, 0, 2)]], 0.075, steel, root)
    for k in range(-3, 4):
        z = k * 0.96
        tube('strut', [[(-0.655, 0, z - 0.48), (0.655, 0, z), (-0.655, 0, z + 0.48)]], 0.045, steel, root)
        solid('plate', lambda w: ball(w, (0.655, -0.05, z), (0.12, 0.07, 0.12), rings=16), steel, root)
        solid('lamp', lambda w: ball(w, (-0.655, -0.09, z - 0.48), (0.055, 0.04, 0.055), rings=12), light, root)
    return root


def tower(root, x, z, wide, high, deep, glass, lit, dice, y=0.0, gap=0.2, share=0.45):
    """A block of flats at night: some of its windows are lit."""
    slab('house', x, z + high / 2, wide, high, glass, root, y=y, deep=deep, soft=0.03)
    count = max(1, int(wide / gap) - 1)
    rows = max(1, int(high / (gap * 1.25)) - 1)
    for kind in range(len(lit)):
        spots = [(i, j) for i in range(count) for j in range(rows) if dice.random() < share / len(lit)]
        if not spots:
            continue
        solid('windows', lambda w: [slab_window(w, x + (i - (count - 1) / 2) * gap, y - deep / 2 - 0.01, z + gap + j * gap * 1.25, gap * 0.3, gap * 0.4) for i, j in spots], lit[kind], root)


def slab_window(clay, x, y, z, half, tall):
    w = clay.piece()
    corners = [w.verts.new((x + dx * half, y, z + dz * tall)) for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    w.faces.new(corners)


def skyline():
    """The city from the roof: towers with lit windows, a great pale moon and neon on the walls."""
    root = empty('skyline')
    dice = random.Random(11)
    moon = stuff('moon', '#dfe8ff', rough=0.9, coat=0.0, glow=1.1, glow_color='#a8c0ff')
    solid('moon', lambda w: ball(w, (-1.45, 3, 2.3), (0.74, 0.3, 0.74), rings=40), moon, root)
    solid('craters', lambda w: [ball(w, (x, 2.72, z), (r, 0.03, r), rings=16) for x, z, r in ((-1.7, 2.5, 0.13), (-1.25, 2.15, 0.17), (-1.35, 2.68, 0.08), (-1.72, 2.05, 0.09))], stuff('crater', '#9fb0f0', rough=0.9, coat=0, glow=0.7, glow_color='#7f96f0'), root)
    lit = [lamp_stuff('cold window', '#7fdcff', 1.3), lamp_stuff('pale window', '#d8e4ff', 1.2), lamp_stuff('pink window', '#ff8cf0', 1.1)]
    far = stuff('far house', '#1c2a86', rough=0.6, coat=0.2, edge='#6f8cff', edge_power=0.4, edge_from=0.6)
    near = stuff('near house', '#111a5c', rough=0.5, coat=0.3, edge='#7f9cff', edge_power=0.6, edge_from=0.6)
    for x, wide, high in ((-2.5, 0.7, 4.6), (-1.75, 0.6, 3.7), (-1.05, 0.72, 4.9), (-0.2, 0.62, 5.7), (0.5, 0.66, 4.4), (1.2, 0.7, 6.0), (1.95, 0.62, 5.0), (2.6, 0.66, 5.5)):
        tower(root, x, -4.2, wide, high, 0.5, far, lit, dice, y=2.0, gap=0.15, share=0.5)
    for x, wide, high in ((-2.35, 1.0, 3.0), (-1.2, 0.8, 2.2), (0.9, 0.9, 2.5), (2.3, 1.1, 3.4)):
        tower(root, x, -4.2, wide, high, 0.6, near, lit, dice, y=0.8, gap=0.2, share=0.42)
    pink, blue = lamp_stuff('pink neon', '#ff5ae0', 2.4), lamp_stuff('blue neon', '#5af0ff', 2.4)
    # a neon fish on one wall and rice rolls on another
    fish = [(2.3 + math.cos(a) * 0.36 * (1 if math.cos(a) < 0.7 else 1.0), 0.4, -1.75 + math.sin(a) * 0.19) for a in [TAU * k / 40 for k in range(41)]]
    tube('neon', [fish, [(2.6, 0.4, -1.75), (2.85, 0.4, -1.5), (2.8, 0.4, -1.75), (2.85, 0.4, -2.0), (2.6, 0.4, -1.75)]], 0.028, pink, root)
    solid('eye', lambda w: ball(w, (2.1, 0.38, -1.7), (0.04, 0.03, 0.04), rings=10), pink, root)
    for k in range(3):
        tube('roll', [ring(-2.35, -1.9 - k * 0.42, 0.16, 0.4, 28), ring(-2.35, -1.9 - k * 0.42, 0.07, 0.4, 18)], 0.024, blue, root, closed=True)
    mast = stuff('mast', '#2a3aa0', rough=0.4, coat=0.4)
    tube('mast', [[(1.2, 1.9, 1.7), (1.2, 1.9, 3.0)], [(1.02, 1.9, 1.7), (1.2, 1.9, 2.5), (1.38, 1.9, 1.7)]], 0.025, mast, root)
    solid('beacon', lambda w: ball(w, (1.2, 1.85, 3.03), (0.06, 0.06, 0.06), rings=14), blue, root)
    return root


def street():
    """The city straight down: roofs with their tanks and fans, and lit streets between the blocks. The game drives the cars."""
    root = empty('street')
    dice = random.Random(4)
    ground = stuff('asphalt', '#0a1040', rough=0.4, coat=0.7, glow=0.3, glow_color='#1a2a90')
    slab('ground', 0, 0, 10, 10, ground, root, y=4, deep=0.1)
    roofs = [stuff(f'roof {k}', color, rough=0.6, coat=0.2, edge='#7f9cff', edge_power=0.5, edge_from=0.5) for k, color in enumerate(('#1a2674', '#202f8a', '#151f60'))]
    edge_ = lamp_stuff('roof line', '#4a8cff', 0.8)
    pink = lamp_stuff('roof sign', '#ff6ae8', 1.4)
    fan = stuff('fan', '#3a50b8', rough=0.4, coat=0.5, edge='#a8c4ff', edge_power=0.6, edge_from=0.5)
    for i, x in enumerate((-3.35, -1.15, 1.15, 3.35)):
        for j, z in enumerate((3.3, 1.15, -1.15, -3.3)):
            wide, high = 1.5, 1.55
            deep = dice.uniform(1.0, 3.0)
            slab('block', x, z, wide, high, roofs[dice.choice((0, 1, 2))], root, y=3.6 - deep / 2, deep=deep, soft=0.03)
            top = 3.6 - deep - 0.04
            a, b = wide / 2 - 0.1, high / 2 - 0.1
            tube('line', [[(x - a, top, z - b), (x + a, top, z - b), (x + a, top, z + b), (x - a, top, z + b)]], 0.018, pink if (i + j * 3) % 7 == 2 else edge_, root, closed=True)
            for _ in range(3):
                fx, fz = x + dice.uniform(-0.45, 0.45), z + dice.uniform(-0.45, 0.45)
                if dice.random() < 0.5:
                    solid('tank', lambda w: ball(w, (fx, top, fz), (0.17, 0.14, 0.17), rings=20), fan, root)
                else:
                    slab('box', fx, fz, 0.3, 0.24, fan, root, y=top, deep=0.2, soft=0.03)
    return root


def copter():
    """The police are here. A round little helicopter from the side, its lamp underneath. All red: it is after the arm."""
    root = empty('copter')
    red = paint('red')
    body = empty('body')
    body.parent = root
    blob('hull', lambda w: (ball(w, (0, 0, 0), (0.8, 0.55, 0.56)), horn(w, (0.5, 0, 0.08), (2.0, 0, 0.26), 0.3, 0.08, 0.8), horn(w, (1.9, 0, 0.2), (2.15, 0, 0.66), 0.16, 0.06, 0.5), ball(w, (0.1, 0, 0.56), (0.24, 0.2, 0.18))), red, body, 0.035, 5)
    glass = stuff('copter glass', '#2a0a3a', rough=0.05, coat=1.0, edge='#ff9a7a', edge_power=1.6, edge_from=0.5)
    solid('glass', lambda w: ball(w, (-0.36, -0.2, 0.08), (0.48, 0.42, 0.36), rings=32), glass, body)
    for s in (-1, 1):  # a frown on the windscreen
        solid('eye', lambda w: ball(w, (-0.42 + s * 0.17, -0.6, 0.08), (0.13, 0.06, 0.13), rings=22), paint('white'), body)
        solid('pupil', lambda w: ball(w, (-0.45 + s * 0.17, -0.67, 0.03), (0.06, 0.03, 0.065)), paint('ink'), body)
        tube('brow', [[(-0.42 + s * 0.32, -0.66, 0.27), (-0.42 + s * 0.06, -0.7, 0.14)]], 0.045, red, body)
    iron = stuff('copter iron', '#6a0a2a', rough=0.3, coat=0.7, edge='#ff6a4a', edge_power=1.2, edge_from=0.5)
    tube('mast', [[(0.1, 0, 0.66), (0.1, 0, 0.9)]], 0.06, iron, body)
    for x in (-0.4, 0.45):
        tube('leg', [[(x, -0.1, -0.44), (x + 0.02, -0.3, -0.72)]], 0.04, iron, body)
    tube('skid', [smooth_line([(-0.95, -0.3, -0.62), (-0.75, -0.3, -0.74), (0, -0.3, -0.74), (0.85, -0.3, -0.74)])], 0.05, iron, body)
    solid('lamp', lambda w: ball(w, (-0.05, -0.35, -0.6), (0.22, 0.2, 0.17), rings=24), lamp_stuff('lamp', '#ffe0d0', 2.6), body)
    return root


# ---------------------------------------------------------------- mama's bedroom

def bed_belt():
    """The head of an old iron bed, over and over: two posts, a bar, and a curl on either side of a knob."""
    root = empty('bed')
    iron = stuff('bed iron', '#3a3fc0', rough=0.25, coat=0.8, metal=0.3, edge='#b4b0ff', edge_power=0.8, edge_from=0.5)
    knob = stuff('bed knob', '#7a80ff', rough=0.12, coat=1.0, edge='#e0dcff', edge_power=1.0, edge_from=0.5)
    for s in (-1, 1):
        tube('post', [[(s * 0.655, 0, -2), (s * 0.655, 0, 2)]], 0.06, iron, root)
    for k in range(-3, 4):
        z = k * 0.96
        tube('bar', [[(-0.655, 0, z - 0.48), (0.655, 0, z - 0.48)]], 0.038, iron, root)
        for s in (-1, 1):
            solid('knob', lambda w: ball(w, (s * 0.655, -0.05, z - 0.48), (0.095, 0.08, 0.095), rings=18), knob, root)
            curl = [(s * (0.1 + 0.27 * (1 - t) * math.cos(t * TAU * 1.1) + 0.2), 0, z + 0.02 + 0.27 * (1 - t) * math.sin(t * TAU * 1.1)) for t in [i / 26 for i in range(25)]]
            tube('curl', [curl], 0.03, iron, root)
    return root


def bedroom():
    """Wallpaper, a window with a moon in it, a lamp and the family on the wall."""
    root = empty('bedroom')
    dice = random.Random(8)
    stripes = [stuff(f'paper {k}', color, rough=0.85, coat=0.0) for k, color in enumerate(('#1e1a6a', '#262080'))]
    for i in range(-6, 7):
        slab('paper', i * 0.46, 0, 0.458, 8.4, stripes[i % 2], root, y=2.0, deep=0.1, soft=0.004)
    print_ = stuff('little fish', '#3a34b0', rough=0.8, coat=0.0)
    for i in range(-6, 7):
        for j in range(-5, 6):
            x, z = i * 0.46, j * 0.8 + (0.4 if i % 2 else 0)
            solid('little fish', lambda w: (ball(w, (x, 1.93, z), (0.12, 0.02, 0.065), rings=14), horn(w, (x + 0.1, 1.93, z), (x + 0.2, 1.93, z), 0.02, 0.07, 1.0, 6)), print_, root)
    wood = stuff('frame', '#4a48d0', rough=0.3, coat=0.7, edge='#b8b4ff', edge_power=0.8, edge_from=0.5)
    # the window
    x0, z0 = -1.72, 1.55
    slab('night', x0, z0, 1.5, 1.9, stuff('night sky', '#12236e', rough=0.9, coat=0, glow=0.5, glow_color='#1c46c8'), root, y=1.75, deep=0.1, soft=0.02)
    solid('moon', lambda w: ball(w, (x0 + 0.2, 1.62, z0 + 0.3), (0.36, 0.05, 0.36), rings=30), stuff('window moon', '#e8f0ff', rough=0.9, coat=0, glow=1.2, glow_color='#bcd0ff'), root)
    solid('stars', lambda w: [ball(w, (x0 + dice.uniform(-0.65, 0.65), 1.66, z0 + dice.uniform(-0.8, 0.8)), (0.025, 0.02, 0.025), rings=8) for _ in range(12)], lamp_stuff('star', '#dfe8ff', 1.6), root)
    for wide, high, x, z in ((1.62, 0.1, x0, z0 + 0.95), (1.72, 0.14, x0, z0 - 0.97), (0.08, 1.9, x0, z0), (1.5, 0.07, x0, z0)):
        slab('window bar', x, z, wide, high, wood, root, y=1.55, deep=0.16, soft=0.02)
    cloth = stuff('curtain', '#5a38c8', rough=0.75, coat=0.05, edge='#c0a0ff', edge_power=0.6, edge_from=0.5)
    for s in (-1, 1):
        folds = [[(x0 + s * (0.86 - f * 0.13 + 0.1 * (1 - t) * f * 0.4), 1.36 - 0.05 * (f % 2), z0 + 1.12 - t * 2.35) for t in [k / 12 for k in range(13)]] for f in range(4)]
        tube('curtain', folds, 0.09, cloth, root)
    tube('rod', [[(x0 - 1.1, 1.3, z0 + 1.16), (x0 + 1.1, 1.3, z0 + 1.16)]], 0.045, wood, root)
    # the family
    face = stuff('portrait', '#7f86ff', rough=0.5, coat=0.4)
    for x, z, size, turn in ((1.0, 2.2, 0.42, 0.06), (2.08, 1.75, 0.5, -0.05), (1.12, 1.08, 0.34, -0.08)):
        pic = empty('picture')
        pic.parent, pic.location, pic.rotation_euler, pic.scale = root, (x, 1.6, z), (0, turn, 0), (size,) * 3
        solid('back', lambda w: ball(w, (0, 0.06, 0), (0.95, 0.06, 1.12), rings=36), stuff('picture back', '#141052', rough=0.8), pic)
        tube('oval', [[(math.cos(a) * 0.98, 0, math.sin(a) * 1.15) for a in [TAU * k / 48 for k in range(49)]]], 0.12, wood, pic, closed=True)
        solid('head', lambda w: (ball(w, (0, -0.04, -0.12), (0.62, 0.08, 0.58), rings=28), [horn(w, (s * 0.26, -0.04, 0.3), (s * 0.36, -0.04, 0.72), 0.13, 0.03, 0.5) for s in (-1, 0, 1)], [horn(w, (s * 0.5, -0.04, -0.1), (s * 0.84, -0.04, 0.1), 0.13, 0.03, 0.5) for s in (-1, 1)]), face, pic)
        for s in (-1, 1):
            solid('eye', lambda w: ball(w, (s * 0.24, -0.13, 0.1), (0.15, 0.04, 0.16), rings=16), paint('white'), pic)
            solid('pupil', lambda w: ball(w, (s * 0.2, -0.18, 0.08), (0.06, 0.02, 0.07), rings=12), paint('ink'), pic)
        solid('grin', lambda w: [horn(w, ((k - 2) * 0.14, -0.14, -0.26), ((k - 2) * 0.14, -0.16, -0.42), 0.07, 0.01, 0.6, 6) for k in range(5)], paint('white'), pic)
    # a paper lantern
    tube('cord', [[(2.05, 1.2, 0.6), (2.05, 1.2, 4)]], 0.02, wood, root)
    solid('lantern', lambda w: ball(w, (2.05, 1.2, 0.1), (0.5, 0.5, 0.44), rings=36), stuff('lantern paper', '#58b8ff', rough=0.7, coat=0.05, glow=0.75, glow_color='#2a98ff'), root)
    tube('ribs', [[(2.05 + math.cos(a) * 0.51 * math.cos(t), 1.2 - math.cos(a) * 0.51 * math.sin(t), 0.1 + math.sin(a) * 0.45) for t in [math.pi * k / 24 for k in range(25)]] for a in (-1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1)], 0.012, stuff('lantern rib', '#1c5cd0', rough=0.6), root)
    solid('caps', lambda w: [slab_joint(w, 2.05, 1.2, z, 0.17, True) for z in (0.55, -0.35)], wood, root)
    return root


MAMA_EYE = (1.62, 0.92)
MAMA_MOUTH = (-1.42, 2.95, 1.5)  # its middle, half its width, half its height
MAMA_GAPE = (-1.47, 2.95, 1.7)  # awake: as wide open as it goes, so that a whole arm fits in without touching a tooth
MAMA_WIDE = (-1.62, 3.08, 2.52)  # waiting for it: wider than that, and the lower jaw goes further


def curlers(root, awake):
    curler = stuff('curler', '#ff5a9a' if awake else '#7a3ac0', rough=0.45, coat=0.3, edge='#ffd0e4' if awake else '#c08aff', edge_power=0.8, edge_from=0.5)
    band = stuff('curler band', '#ffd6e6' if awake else '#a070e0', rough=0.4, coat=0.4)
    for k in range(1, 4) if awake else range(5):  # awake she is so close that the outer two would only be in the way
        a = math.pi * (0.5 + (k - 2) * 0.17)
        hold = empty('curler')
        hold.parent, hold.location, hold.rotation_euler = root, (math.cos(a) * 3.55, -0.5, -0.3 + math.sin(a) * 3.0), (0, math.pi / 2 - a, 0)
        solid('roll', lambda w: slab_mesh(w, 0.62, -0.4, 0.4, -0.36, 0.36, 0.34), curler, hold)
        tube('ridges', [[(x, -0.42 + 0.1 * abs(x) ** 3, -0.3), (x, -0.44 + 0.1 * abs(x) ** 3, 0), (x, -0.42 + 0.1 * abs(x) ** 3, 0.3)] for x in (-0.44, -0.22, 0, 0.22, 0.44)], 0.045, band, hold)


def fins(root, skin):
    fin = lambda w: [horn(w, (s * 3.6, 0, -0.4 + up), (s * 4.12, 0, 0.1 + up * 1.4), 0.6, 0.14, 0.4) for s in (-1, 1) for up in (0, -0.6)]
    blob('fins', fin, skin, root, 0.06, 6)


def lining(front='#ff2458', back='#3a0020', near=-2.3, far=0.5):
    """The inside of a mouth: red where the light gets in, black where it does not."""
    mat = stuff('lining', front, rough=0.55, coat=0.15)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    place, split, fade, mix = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeSeparateXYZ'), nodes.new('ShaderNodeMapRange'), nodes.new('ShaderNodeMix')
    fade.inputs['From Min'].default_value, fade.inputs['From Max'].default_value = near, far
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value, mix.inputs[7].default_value = (*rgb(front), 1), (*rgb(back), 1)
    links.new(place.outputs['Object'], split.inputs[0])
    links.new(split.outputs[1], fade.inputs['Value'])
    links.new(fade.outputs[0], mix.inputs[0])
    links.new(mix.outputs[2], nodes['Principled BSDF'].inputs['Base Color'])
    return mat


lipstick = lambda: stuff('lips', '#ff1f4e', rough=0.12, coat=1.0, edge='#ff9ab0', edge_power=1.4, edge_from=0.55, glow=0.12, glow_color='#ff1040')
gums = lambda: stuff('gums', '#ff4a78', rough=0.22, coat=1.0, edge='#ffb0c4', edge_power=0.8, edge_from=0.6)
wet_tongue = lambda: stuff('tongue', '#ff5c8a', rough=0.26, coat=1.0, edge='#ffc0d4', edge_power=0.7, edge_from=0.6, glow=0.08, glow_color='#ff2a60')
enamel = lambda: stuff('teeth', '#fffdf4', rough=0.14, coat=1.0, glow=0.3, glow_color='#fff0e4')


def tongue(w, low, reach=3.3):
    """Out of the throat and, with all of its `reach`, over the lower lip; a groove runs down the middle. `low` is the floor of the mouth."""
    for i in range(40):
        t = i / 39
        fat = 1.75 * math.sqrt(max(0.05, 1 - max(0, (t - 0.55) / 0.52) ** 2))
        for s in (-1, 1):
            ball(w, (s * fat * 0.44, 0.4 - reach * t, low + 0.42 * math.sin(math.pi * min(1, t * 1.15)) + 0.1 * t), (fat * 0.6, 0.42, 0.34), rings=20)


def fangs(w, deep, mid, wide, tall, uppers=10, lowers=8, long=0.78, even=False, grow=(1.0, 1.0)):
    """Two rows with their roots behind the lip. Unless they are to be `even`, two of every row are longer than the rest."""
    for side, count, fat in ((1, uppers, 0.3), (-1, lowers, 0.33)):
        for i in range(count):
            t = (i - (count - 1) / 2) / ((count - 1) / 2)
            x = t * wide * 0.88
            z = side * tall * math.sqrt(max(0, 1 - (x / wide) ** 2)) * 0.97 + mid
            size = 1.0 - 0.45 * t * t if even else 1.18 if abs(abs(t) - (0.33 if side > 0 else 0.43)) < 0.12 else 0.92 - 0.2 * abs(t)
            horn(w, (x * 0.97, deep(x, z) + 0.24, z - side * 0.12), (x * 0.93, deep(x, z) - 0.16, z - side * (0.14 + long * size)), fat * grow[side < 0] * (0.7 + 0.3 * size), 0.022, 0.9, 44, bend=(0, -0.1, 0))


def palate(root, mid, wide, tall):
    """The ridges at the roof of her mouth."""
    for k in range(4):
        y, r = -1.75 + 0.42 * k, 1.0
        inside = math.sqrt(max(0.05, 1 - ((y + 1.75) / 2.6) ** 2))
        tube('ridge', [[(math.cos(a) * wide * inside * 0.93, y + 0.15 * math.sin(a), math.sin(a) * tall * inside * 0.95 + mid) for a in [math.pi * (0.16 + 0.68 * i / 40) for i in range(41)]]], 0.09, stuff('ridge', '#a80a3c', rough=0.3, coat=0.8, edge='#ff5a80', edge_power=0.8, edge_from=0.6), root, fine=8)


def brow(root, x, y, z, s):
    """One great frown over an eye at (x, y, z); s is the side it is on."""
    line = smooth_line([(x + s * 1.02, y - 0.2, z + 0.98), (x + s * 0.3, y - 0.6, z + 0.76), (x - s * 0.98, y - 0.66, z + 0.1)], steps=12)
    fat = [0.55 + 0.5 * math.sin(math.pi * min(1, 0.12 + 0.8 * i / (len(line) - 1))) for i in range(len(line))]
    blob('brow', lambda w: [ball(w, p, (0.3 * f, 0.4 * f, 0.3 * f), rings=16) for p, f in zip(line, fat)], stuff('brow', '#b3061f', rough=0.25, coat=0.9, edge='#ff6a4a', edge_power=1.6, edge_from=0.55), root, 0.05, 6)


def iris(root, x, y, z):
    solid('iris', lambda w: ball(w, (x, y, z), (0.42, 0.14, 0.44), rings=32), stuff('iris', '#ff3a10', rough=0.15, coat=1.0, glow=0.8, glow_color='#ff2a08'), root)
    solid('pupil', lambda w: ball(w, (x, y - 0.11, z), (0.15, 0.08, 0.3), rings=24), paint('ink'), root)
    solid('spark', lambda w: ball(w, (x + 0.13, y - 0.19, z + 0.22), (0.09, 0.04, 0.1), rings=16), paint('spark'), root)


def freckles(root, skull):
    """What is left of her youth."""
    spots = stuff('spots', '#ff7a3a', rough=0.3, coat=0.8, glow=0.12)
    for x, z, r in ((0.0, 2.3, 0.17), (0.52, 2.36, 0.11), (-0.5, 2.34, 0.12), (0.22, 1.9, 0.09), (-0.24, 1.92, 0.08)):
        patch('spot', [(x + math.cos(a) * r, z + math.sin(a) * r) for a in [TAU * k / 20 for k in range(20)]], skull, spots, 0.0, 0.05, parent=root)


def mama(awake=False, part='face', eyes=True, wide_open=False):
    """Mama Snapper, as wide as all the belts, with curlers in. Asleep she is one great dark hill; awake she is all jaws."""
    root = empty('mama')
    if awake:
        skin = paint('red')
    else:
        skin = stuff('mama asleep', '#4a1048', rough=0.4, coat=0.4, edge='#ff3f6e', edge_power=1.5, edge_from=0.5, second=('#22083a', 0.4, -0.6))
    mid, wide, tall = MAMA_WIDE if wide_open else MAMA_GAPE if awake else MAMA_MOUTH
    middle, high = (-0.88, 3.72) if wide_open else (-0.48, 3.22) if awake else (-0.3, 3.0)  # her jaw drops
    deep = lambda x, z: -2.6 * math.sqrt(max(0.02, 1 - (x / 3.95) ** 2 - ((z - middle) / high) ** 2))
    if part in ('face', 'fangs'):
        face = solid('face', lambda w: ball(w, (0, 0, middle), (3.95, 2.6, high), rings=72), skin, root)
        if awake:
            hole = solid('hole', lambda w: ball(w, (0, -1.75, mid), (wide, 2.6, tall), rings=64), lining('#8a1038', '#12000c', -2.4, -0.4) if wide_open else lining(), root)
            cut = face.modifiers.new('mouth', 'BOOLEAN')
            cut.object, cut.operation, cut.material_mode = hole, 'DIFFERENCE', 'TRANSFER'
            hole.hide_render = True
            rim = lambda a, grow=1.0: (math.cos(a) * wide * grow, math.sin(a) * tall * grow + mid)
            tube('lip', [[(x, deep(x, z) - 0.05, z) for x, z in [rim(TAU * i / 128) for i in range(129)]]], 0.21, lipstick(), root, fine=12)
            tube('gums', [[(x, deep(x, z) + 0.16, z) for x, z in [rim(TAU * i / 128, 0.95) for i in range(129)]]], 0.2, gums(), root, fine=12)
            blob('tongue', lambda w: tongue(w, mid - tall * (0.7 if wide_open else 0.92), 1.5 if wide_open else 3.3), wet_tongue(), root, 0.055, 8)
            if wide_open:
                palate(root, mid, wide, tall)
        else:
            mouth = smooth_line([(-1.5, 0, -1.3), (-0.9, 0, -1.52), (-0.3, 0, -1.4), (0.35, 0, -1.54), (1.0, 0, -1.42), (1.6, 0, -1.2)])
            tube('mouth', [[(x, deep(x, z) - 0.03, z) for x, _, z in mouth]], 0.07, stuff('mama mouth', '#16041e', rough=0.6), root)
            solid('teeth', lambda w: [horn(w, (x, deep(x, z) - 0.04, z), (x, deep(x, z) - 0.2, z - long), 0.12, 0.02, 1.0, 14) for x, z, long in ((-1.05, -1.42, 0.36), (-0.55, -1.42, 0.24), (0.75, -1.42, 0.3), (1.2, -1.34, 0.38))], stuff('dim tooth', '#8a7ad0', rough=0.25, coat=0.8), root)
        for s in (-1, 1):
            x, z = s * MAMA_EYE[0], 1.34 if wide_open else MAMA_EYE[1]
            y = deep(x, z) + (0.25 if wide_open else 0)
            solid('eye lump', lambda w: ball(w, (x, y + 0.55, z), (1.22, 1.1, 1.12), rings=48), skin, root)
            lid = lambda px, pz: y + 0.55 - 1.1 * math.sqrt(max(0.02, 1 - ((px - x) / 1.22) ** 2 - ((pz - z) / 1.12) ** 2))
            if awake and eyes:
                solid('eye', lambda w: ball(w, (x, y - 0.12, z), (0.98, 0.72, 0.92), rings=48), paint('white'), root)
                if not wide_open:  # with her mouth wide open her eyes follow the paw: the game puts the irises in
                    iris(root, x - s * 0.22, y - 0.76, z - 0.1)
                brow(root, x, y, z, s)
                mascara = stuff('mascara', '#1a0420', rough=0.25, coat=0.8, edge='#c04aa0', edge_power=1.6, edge_from=0.6)
                for a, long in ((-0.16, 0.66), (0.19, 0.86), (0.54, 0.92)) if not wide_open else ():
                    foot, tip = (x + s * math.cos(a) * 0.94, y - 0.42, z + math.sin(a) * 0.88), (x + s * math.cos(a + 0.16) * (0.98 + long), y - 0.5, z + math.sin(a + 0.16) * (0.92 + long))
                    blob('lash', lambda w: horn(w, foot, tip, 0.135, 0.03, 1.0, 40, bend=(s * 0.05, 0, -0.07)), mascara, root, 0.022, 4)
            elif not awake:
                line = [(x + math.cos(a) * 0.95, z - 0.12 + math.sin(a) * 0.5) for a in [math.pi + math.pi * k / 30 for k in range(31)]]
                lash = stuff('lash', '#12031c', rough=0.5, coat=0.3)
                tube('lid line', [[(px, lid(px, pz) - 0.02, pz) for px, pz in line]], 0.06, lash, root)
                for a in (1.1, 1.3, 1.5, 1.7, 1.9):
                    px, pz = x + math.cos(math.pi * a) * 0.95, z - 0.12 + math.sin(math.pi * a) * 0.5
                    solid('lash', lambda w: horn(w, (px, lid(px, pz) - 0.03, pz), (x + math.cos(math.pi * a) * 1.32, lid(px, pz) - 0.22, z - 0.16 + math.sin(math.pi * a) * 0.84), 0.055, 0.012, 1.0, 10), lash, root)
        if awake:
            freckles(root, skin_of(face))
        curlers(root, awake)
        fins(root, skin)
        if part == 'fangs':  # nothing but her teeth, cut off where her lips are in front of them
            for thing in root.children_recursive:
                thing.is_holdout = True
            solid('teeth', lambda w: fangs(w, deep, mid, wide, tall, 7, 6, 1.0, grow=(1.45, 1.12)), enamel(), root)
    else:
        def teeth(w):
            count, side, fat = (7, 1, 0.4) if part == 'up' else (6, -1, 0.34)
            for i in range(count):
                t = (i - (count - 1) / 2) / ((count - 1) / 2)
                x = t * wide * 0.86
                z = side * tall * math.sqrt(max(0, 1 - (x / wide) ** 2)) + mid
                long = (0.78 if part == 'up' else 0.8) - abs(t) * 0.2  # both rows stay clear of the arm and the food on it
                horn(w, (x * 0.97, deep(x, z) + 0.1, z - side * 0.08), (x * 0.95, deep(x, z) - 0.4, z - side * (0.08 + long)), fat * (1 - 0.16 * abs(t)), 0.02, 0.9, 44, bend=(0, -0.1, 0))
        solid('teeth', teeth, enamel(), root)
    return root


def mama_full(part='face'):
    """Mama Snapper after her supper: cheeks like balloons, her teeth shut on what is left of it, and very pleased with herself."""
    root, skin = empty('mama full'), paint('red')
    lumps = [((0, 0, -0.3), (3.95, 2.6, 3.0))] + [((s * 2.5, -0.95, -1.2), (1.72, 1.75, 1.5)) for s in (-1, 1)]

    def front(x, z):
        """How far forward her skin is there."""
        insides = [(y, ry, 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2) for (cx, y, cz), (rx, ry, rz) in lumps]
        return min(y - ry * math.sqrt(inside) for y, ry, inside in insides if inside > 0)

    half = 2.05
    smile = lambda x: -1.62 + 0.13 * x * x
    gape = lambda x: 0.56 * math.sqrt(max(0.0, 1 - (x / half) ** 2)) + 0.03
    skin_at = lambda x, z, off: (x, front(x, z) - off, z)
    steps = [half * (i / 24 - 1) for i in range(49)]

    def row(w, count, side, fat, reach):
        for i in range(count):
            x = (i - (count - 1) / 2) / ((count - 1) / 2) * half * (0.86 if side > 0 else 0.78)
            foot, tip = smile(x) + side * (gape(x) + 0.08), smile(x) - side * gape(x) * reach
            horn(w, skin_at(x, foot, 0.12), (x, front(x, smile(x)) - (0.4 if side > 0 else 0.3), tip), fat, 0.05, 0.8, 30)

    if part == 'teeth':  # only the upper ones: they close in front of whatever hangs out of her mouth
        solid('teeth', lambda w: row(w, 9, 1, 0.27, 0.62), enamel(), root)
        return root
    blob('face', lambda w: [ball(w, middle, radii, rings=64) for middle, radii in lumps], skin, root, 0.06, 8)
    solid('gap', lambda w: [ball(w, (x, front(x, smile(x)) + 0.1, smile(x)), (0.16, 0.24, gape(x)), rings=20) for x in steps], paint('throat'), root)
    round_ = [(half * 1.05 * math.cos(a), 0.7 * math.sin(a)) for a in [TAU * i / 96 for i in range(97)]]
    tube('lip', [[skin_at(x, smile(x) + up, 0.02) for x, up in round_]], 0.19, lipstick(), root, fine=12)
    solid('low teeth', lambda w: row(w, 8, -1, 0.27, 0.62), enamel(), root)
    solid('teeth', lambda w: row(w, 9, 1, 0.27, 0.62), enamel(), root)
    mascara = stuff('mascara', '#1a0420', rough=0.25, coat=0.8, edge='#c04aa0', edge_power=1.6, edge_from=0.6)
    for s in (-1, 1):
        x, z = s * MAMA_EYE[0], MAMA_EYE[1] + 0.1
        y = -2.6 * math.sqrt(max(0.02, 1 - (x / 3.95) ** 2 - ((z + 0.3) / 3.0) ** 2))
        solid('eye lump', lambda w: ball(w, (x, y + 0.45, z), (1.26, 1.15, 1.12), rings=48), skin, root)
        lid = lambda px, pz: y + 0.45 - 1.15 * math.sqrt(max(0.02, 1 - ((px - x) / 1.26) ** 2 - ((pz - z) / 1.12) ** 2))
        arc = [(x + math.cos(a) * 0.8, z - 0.32 + math.sin(a) * 0.72) for a in [math.pi * (0.04 + 0.92 * k / 30) for k in range(31)]]
        tube('closed eye', [[(px, lid(px, pz) - 0.05, pz) for px, pz in arc]], 0.15, mascara, root)
        for a, long in ((0.02, 0.5), (0.2, 0.62), (0.38, 0.6)):
            foot = (x + s * math.cos(a) * 0.8, z - 0.32 + math.sin(a) * 0.72)
            tip = (x + s * (math.cos(a) * 0.8 + long * math.cos(a * 0.8)), z - 0.32 + math.sin(a) * 0.72 + long * math.sin(a * 0.8 + 0.15))
            solid('lash', lambda w: horn(w, (foot[0], lid(*foot) - 0.05, foot[1]), (tip[0], lid(*foot) - 0.12, tip[1]), 0.12, 0.03, 1.0, 24), mascara, root)
    grains = ((-2.72, -0.72, 0.5), (-2.2, -2.1, -0.4), (2.45, -0.62, -0.7), (2.86, -1.5, 0.3), (0.62, -2.62, 1.2))
    solid('rice', lambda w: [ball(w, skin_at(gx, gz, 0.05), (0.09, 0.08, 0.17), turn, 20) for gx, gz, turn in grains], paint('white'), root)
    curlers(root, True)
    fins(root, skin)
    return root
