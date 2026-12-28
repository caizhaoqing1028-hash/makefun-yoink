"""The sushi tower, floor by floor: above the bar a fish market, an aquarium, the engine room and the chef's own vault.
Each floor has its belt (open, so that one looks through it), what lies far below, and the wall behind the cat.
Only cold, deep colours here too: the food, the cat and the teeth have to stay the bright things."""
import random

from paints import *
from sushi import drum, slab_mesh


def ring(x, z, r, y=0.0, count=48, start=0.0, end=TAU):
    return [(x + math.cos(start + (end - start) * k / count) * r, y, z + math.sin(start + (end - start) * k / count) * r) for k in range(count + 1)]


def slab(name, x, z, wide, high, mat, root, y=0.0, deep=0.3, soft=0.05):
    thing = solid(name, lambda w: slab_mesh(w, wide / 2, -deep / 2, deep / 2, -high / 2, high / 2, soft), mat, root)
    thing.location = (x, y, z)
    return thing


# ---------------------------------------------------------------- 2: the fish market

def net_belt():
    """A fishing net between two ropes, over black water."""
    root = empty('net')
    rope = stuff('rope', '#2a35a8', rough=0.7, coat=0.1, edge='#86a4ff', edge_power=0.7, edge_from=0.5)
    wide, high = 0.37, 0.48
    lines = []
    for k in range(-9, 10):
        for way in (-1, 1):
            lines.append([(k * wide + way * t * wide * 0.5, way * 0.012, t * high * 0.5) for t in range(-5, 6)])
    tube('net', lines, 0.022, rope, root)
    knot = stuff('knot', '#3a49c8', rough=0.6, coat=0.2, edge='#a4bcff', edge_power=0.8, edge_from=0.5)
    solid('knots', lambda w: [ball(w, (k * wide / 2, 0, j * high / 2), (0.045, 0.045, 0.045), rings=10) for k in range(-4, 5) for j in range(-4, 5) if (k + j) % 2 == 0], knot, root)
    for s in (-1, 1):
        for turn in (0, math.pi):
            tube('edge rope', [[(s * 0.665 + math.cos(z * TAU / 0.24 + turn) * 0.026, math.sin(z * TAU / 0.24 + turn) * 0.026 - 0.03, z) for z in [k * 0.02 - 0.8 for k in range(81)]]], 0.032, knot, root)
    return root


def float_ball():
    """A glass fishing float in its net, hung on a rope."""
    root = empty('float')
    glass = stuff('float glass', '#1c6fd0', rough=0.06, coat=1.0, edge='#a8f0ff', edge_power=1.5, edge_from=0.5, second=('#0a2a80', 0.5, -0.6), glow=0.5, glow_color='#1690d8')
    solid('glass', lambda w: ball(w, (0, 0, 0), (0.62, 0.62, 0.62)), glass, root)
    rope = stuff('float rope', '#5a6ad8', rough=0.8, coat=0.0)
    around = []
    for k in range(5):
        a = math.pi * k / 5 + 0.2
        around.append([(math.cos(a) * math.cos(t) * 0.645, math.sin(a) * math.cos(t) * 0.645, math.sin(t) * 0.645) for t in [TAU * j / 40 for j in range(41)]])
    for z in (-0.3, 0.12):
        r = math.sqrt(0.645 ** 2 - z ** 2)
        around.append([(math.cos(t) * r, math.sin(t) * r, z) for t in [TAU * j / 40 for j in range(41)]])
    tube('net', around, 0.022, rope, root)
    tube('rope', [[(0, 0, 0.6), (0, 0, 3.2)]], 0.035, rope, root)
    solid('knot', lambda w: ball(w, (0, 0, 0.68), (0.1, 0.1, 0.09), rings=12), rope, root)
    return root


def fish_shape(w, long=1.0, fat=0.4):
    """A tuna from the side, nose to the left."""
    for k in range(40):
        t = k / 39
        r = fat * (math.sin(math.pi * min(1, t * 1.08) ** 0.72) ** 0.9) * (1 - 0.35 * t) + 0.02
        ball(w, (long * (t * 2 - 1), 0, 0), (0.09 * long, r * 0.55, r), rings=12)


def tuna():
    """What swims in the dark below the net."""
    root = empty('tuna')
    skin = stuff('tuna', '#1b3fa8', rough=0.3, coat=0.6, edge='#59d8ff', edge_power=1.4, edge_from=0.5, second=('#3a7be0', 0.05, -0.4))

    def body(w):
        fish_shape(w, 1.5, 0.46)
        for s in (-1, 1):
            horn(w, (1.36, 0, 0), (1.95, 0, s * 0.62), 0.13, 0.02, 0.4)
        horn(w, (-0.1, 0, 0.36), (0.42, 0, 0.78), 0.16, 0.02, 0.4)
        horn(w, (0.1, 0, -0.34), (0.5, 0, -0.7), 0.13, 0.02, 0.4)
        horn(w, (-0.55, -0.25, -0.12), (0.1, -0.4, -0.42), 0.12, 0.02, 0.5)
        for k in range(5):
            for s in (-1, 1):
                horn(w, (0.72 + k * 0.13, 0, s * (0.2 - k * 0.025)), (0.8 + k * 0.13, 0, s * (0.3 - k * 0.025)), 0.035, 0.01, 0.6, count=4)
    blob('body', body, skin, root, grain=0.035, smooth=6)
    solid('eye', lambda w: ball(w, (-1.12, -0.17, 0.08), (0.07, 0.05, 0.07), rings=12), lamp_stuff('tuna eye', '#bff4ff', 1.0), root)
    return root


def market():
    """Wet boards, boxes of ice with tails sticking out, big fish on hooks."""
    root = empty('market')
    board = stuff('wet board', '#1a2470', rough=0.45, coat=0.35)
    for k in range(-5, 6):
        slab('board', 0, k * 0.86, 5.8, 0.8, board, root, y=1.6, soft=0.05)
    beam = stuff('beam', '#26369c', rough=0.5, coat=0.3)
    slab('beam', 0, 2.98, 5.8, 0.26, beam, root, y=0.9)
    steel = stuff('hook', '#8fa8ff', rough=0.2, coat=0.6, metal=0.7)
    silver = stuff('silver fish', '#4a7ae8', rough=0.25, coat=0.8, edge='#b8e4ff', edge_power=0.9, edge_from=0.5, second=('#16308c', 0.35, -0.3))
    for x, size in ((-1.5, 0.9), (0.2, 1.05), (1.75, 0.95)):
        hang = empty('hang')
        hang.parent, hang.location, hang.rotation_euler, hang.scale = root, (x, 0.7, 1.72), (0, math.pi / 2, 0), (size * 0.62,) * 3

        def body(w):
            fish_shape(w, 1.5, 0.5)
            for s in (-1, 1):
                horn(w, (1.36, 0, 0), (1.9, 0, s * 0.5), 0.13, 0.03, 0.4)
            horn(w, (-0.1, 0, 0.4), (0.4, 0, 0.8), 0.15, 0.03, 0.4)
        blob('fish', body, silver, hang, grain=0.05, smooth=6)
        tube('hook', [smooth_line([(x, 0.75, 2.86), (x, 0.7, 2.66), (x + 0.1, 0.62, 2.54), (x, 0.55, 2.48), (x - 0.1, 0.6, 2.56)])], 0.035, steel, root)
    dice = random.Random(5)
    crate = stuff('crate', '#2a3cae', rough=0.6, coat=0.2, edge='#7fa0ff', edge_power=0.4, edge_from=0.6)
    ice = stuff('ice', '#86c8ff', rough=0.12, coat=1.0, glow=0.25, glow_color='#3aa8f0')
    for x, z in ((-1.6, -0.7), (0.45, -0.55), (2.2, -0.75), (-0.7, -2.6), (1.4, -2.55)):
        for k in range(3):
            slab('plank', x, z - 0.55 + k * 0.32, 1.7, 0.27, crate, root, y=0.5, deep=0.2, soft=0.03)
        solid('ice', lambda w: [slab_piece(w, (x + dice.uniform(-0.75, 0.75), 0.62 + dice.uniform(-0.1, 0.1), z + 0.36 + dice.uniform(-0.05, 0.16)), dice.uniform(0.1, 0.17), dice) for _ in range(26)], ice, root)
        for tail in (-0.4, 0.3):
            def fan(w):
                horn(w, (x + tail, 0.5, z + 0.35), (x + tail + 0.05, 0.5, z + 0.75), 0.13, 0.07, 0.6)
                for s in (-1, 1):
                    horn(w, (x + tail + 0.05, 0.5, z + 0.74), (x + tail + 0.05 + s * 0.26, 0.5, z + 1.06), 0.08, 0.02, 0.5)
            blob('tail', fan, silver, root, grain=0.04, smooth=4)
    return root


def slab_piece(clay, place, size, dice):
    """One lump of ice."""
    w = clay.piece()
    made = bmesh.ops.create_cube(w, size=size * 2)
    turn = Matrix.Rotation(dice.uniform(0, 3), 4, 'X') @ Matrix.Rotation(dice.uniform(0, 3), 4, 'Y') @ Matrix.Rotation(dice.uniform(0, 3), 4, 'Z')
    bmesh.ops.transform(w, matrix=Matrix.Translation(place) @ turn, verts=made['verts'])
    bmesh.ops.bevel(w, geom=w.edges[:], offset=size * 0.3, segments=2, profile=0.5, affect='EDGES')


# ---------------------------------------------------------------- 3: the aquarium

def porthole_belt():
    """A chain of brass-rimmed portholes: the glass floor of the aquarium."""
    root = empty('portholes')
    rim = stuff('rim', '#3a2cb0', rough=0.25, coat=0.8, edge='#b49aff', edge_power=0.9, edge_from=0.5)
    for k in (-1, 0, 1):
        z = k * 0.96
        tube('rim', [ring(0, z, 0.425)], 0.05, rim, root, closed=True)
        solid('bolts', lambda w: [ball(w, (math.cos(a) * 0.425, -0.045, z + math.sin(a) * 0.425), (0.032, 0.03, 0.032), rings=8) for a in [TAU * j / 10 for j in range(10)]], rim, root)
    plate = stuff('floor', '#1c1470', rough=0.45, coat=0.4)
    # the metal between the holes, cut out like a stencil
    for k in (-1, 0, 1):
        for s in (-1, 1):
            corner = [(s * 0.74, 0, k * 0.96 - 0.48), (s * 0.74, 0, k * 0.96 + 0.48)]
            round_edge = [(s * math.sin(a) * 0.42, 0, k * 0.96 + math.cos(a) * 0.42) for a in [math.pi * j / 24 for j in range(25)]]
            outline = [(p[0], p[2]) for p in [(s * 0.74, 0, k * 0.96 - 0.48), corner[1], (0, 0, k * 0.96 + 0.48), *round_edge, (0, 0, k * 0.96 - 0.48)]]
            patch('floor', outline, lambda x, z: 0.06, plate, lift=0, thick=0.05, grid=0.3, parent=root)
    shine_ = lamp_stuff('glass light', '#c8b8ff', 0.5)
    for k in (-1, 0, 1):
        tube('glint', [ring(0, k * 0.96, 0.33, -0.02, 14, TAU * 0.29, TAU * 0.42)], 0.018, shine_, root)
    return root


def jelly():
    """A jellyfish, all light."""
    root = empty('jelly')
    bell = stuff('bell', '#6a3cf0', rough=0.15, coat=1.0, edge='#e4c8ff', edge_power=2.2, edge_from=0.4, second=('#b06aff', 0.6, -0.2), glow=0.45, glow_color='#7a3cff')

    def dome(w):
        for k in range(26):
            a = (k / 25) * math.pi * 0.52
            r = 0.92 * math.sin(a) + 0.02
            for j in range(36):
                t = TAU * j / 36
                ball(w, (math.cos(t) * r, math.sin(t) * r * 0.8, 0.78 * math.cos(a) - 0.08), (0.09, 0.09, 0.09), rings=6)
        for j in range(12):
            t = TAU * j / 12
            ball(w, (math.cos(t) * 0.88, math.sin(t) * 0.7, -0.1), (0.17, 0.17, 0.12), rings=8)
    blob('bell', dome, bell, root, grain=0.045, smooth=8)
    arm = stuff('jelly arm', '#8a5cff', rough=0.3, coat=0.6, edge='#e8d4ff', edge_power=1.4, edge_from=0.4, glow=0.4, glow_color='#8a4cff')
    lines = []
    for k in range(7):
        x = (k - 3) * 0.24
        lines.append(smooth_line([(x, 0, -0.1), (x * 1.1 + 0.08 * (-1) ** k, 0, -0.7), (x * 1.15 - 0.1 * (-1) ** k, 0, -1.3), (x * 1.3 + 0.08 * (-1) ** k, 0, -1.9 - 0.3 * (k % 3))]))
    tube('arms', lines, 0.055, arm, root, thin=lambda t: 1 - 0.8 * t)
    return root


def whale():
    """The biggest thing in the tank glides by far below."""
    root = empty('whale')
    skin = stuff('whale', '#2a2496', rough=0.35, coat=0.5, edge='#a98cff', edge_power=1.2, edge_from=0.5, second=('#5a50d8', -0.1, -0.8))

    def body(w):
        for k in range(46):
            t = k / 45
            r = 0.95 * (math.sin(math.pi * min(1, t * 1.02 + 0.06) ** 0.62) ** 0.8) * (1 - 0.45 * t) + 0.03
            ball(w, (t * 4.8 - 2.4, 0, 0.18 * math.sin(t * 3)), (0.2, r * 0.7, r), rings=14)
        for s in (-1, 1):
            horn(w, (2.25, 0, 0.12), (2.95, 0.1 * s, 0.12 + s * 0.62), 0.2, 0.04, 0.4)
        horn(w, (-0.9, -0.5, -0.45), (0.1, -0.7, -1.2), 0.24, 0.06, 0.5)
    blob('body', body, skin, root, grain=0.06, smooth=8)
    groove = stuff('groove', '#171064', rough=0.6, coat=0.1)
    front = skin_of(root.children[0])
    lines = []
    for k in range(5):
        line = []
        for j in range(14):
            x = -2.0 + j * 0.13
            z = -0.3 - k * 0.115 + 0.1 * math.sin(j * 0.2)
            line.append((x, front(x, z, 0) - 0.01, z))
        lines.append(line)
    tube('grooves', lines, 0.018, groove, root)
    solid('eye', lambda w: ball(w, (-1.28, front(-1.28, 0.02, 0) - 0.02, 0.02), (0.085, 0.05, 0.085), rings=12), lamp_stuff('whale eye', '#e8dcff', 1.2), root)
    return root


def tank():
    """The big window: weed and coral in front of deep water."""
    root = empty('tank')
    dice = random.Random(8)
    deep = stuff('water', '#120a5c', rough=1.0, coat=0.0, second=('#4a34d8', -4.0, 4.0), glow=0.35, glow_color='#3a26c0')
    slab('water', 0, 0, 6, 8.4, deep, root, y=3)
    weed = stuff('weed', '#3a2cc8', rough=0.5, coat=0.3, edge='#8f8cff', edge_power=0.8, edge_from=0.5)
    for k in range(13):
        x = -2.6 + k * 0.44 + dice.uniform(-0.1, 0.1)
        high = dice.uniform(3.2, 6.6)
        line = smooth_line([(x + math.sin(j * 1.3 + k) * 0.16, 1.4 + dice.uniform(-0.1, 0.1), -4 + high * j / 7) for j in range(8)])
        tube('stem', [line], 0.05, weed, root, thin=lambda t: 1 - 0.6 * t)

        def leaves(w):
            for j in range(4, len(line), 5):
                p = line[j]
                s = 1 if (j // 5) % 2 else -1
                horn(w, p, (p.x + s * 0.32, p.y - 0.05, p.z + 0.2), 0.075, 0.02, 0.4, count=8)
        solid('leaves', leaves, weed, root)
    coral = stuff('coral', '#7a3cf0', rough=0.5, coat=0.3, edge='#e0a8ff', edge_power=0.8, edge_from=0.5, glow=0.15)
    for x, size in ((-2.1, 1.0), (1.9, 1.3), (0.2, 0.8)):
        def twigs(w, at_=(x, 0.6, -3.9), a=math.pi / 2, long=1.5 * size, fat=0.17 * size, left=4):
            tip = (at_[0] + math.cos(a) * long * 0.5, at_[1], at_[2] + math.sin(a) * long * 0.62)
            horn(w, at_, tip, fat, fat * 0.75, count=10)
            if left:
                for s in (-1, 1):
                    twigs(w, tip, a + s * dice.uniform(0.35, 0.65), long * 0.74, fat * 0.72, left - 1)
        solid('coral', twigs, coral, root)
    bubble = stuff('bubble', '#8a7cff', rough=0.05, coat=1.0, edge='#ffffff', edge_power=1.6, edge_from=0.62)
    solid('bubbles', lambda w: [ball(w, (dice.uniform(-2.6, 2.6), 0.3, dice.uniform(-3, 3.8)), (r, r, r), rings=12) for r in [dice.uniform(0.04, 0.12) for _ in range(26)]], bubble, root)
    frame = stuff('frame', '#231a86', rough=0.35, coat=0.6, edge='#8f7cff', edge_power=0.6, edge_from=0.6)
    for x in (-1.1, 1.55):
        slab('pane bar', x, 0, 0.2, 8.4, frame, root, y=0, soft=0.06)
    return root


# ---------------------------------------------------------------- 4: the engine room

def cog_mesh(w, r, teeth, hole=0.3, deep=0.4, tooth=0.17):
    """A cogwheel facing the camera, with windows between its spokes."""
    work = w.piece()
    outer = []
    for k in range(teeth):
        for part, far in ((0.0, 0), (0.12, 1), (0.42, 1), (0.54, 0)):
            a = TAU * (k + part) / teeth
            outer.append((math.cos(a) * (r + far * tooth), math.sin(a) * (r + far * tooth)))
    front = [work.verts.new((x, -deep / 2, z)) for x, z in outer]
    inner = [work.verts.new((math.cos(TAU * k / len(outer)) * r * 0.74, -deep / 2, math.sin(TAU * k / len(outer)) * r * 0.74)) for k in range(len(outer))]
    n = len(outer)
    faces = [work.faces.new((front[k], inner[k], inner[(k + 1) % n], front[(k + 1) % n])) for k in range(n)]
    made = bmesh.ops.extrude_face_region(work, geom=faces)
    bmesh.ops.translate(work, vec=(0, deep, 0), verts=[v for v in made['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(work, faces=work.faces[:])
    bmesh.ops.bevel(work, geom=[e for e in work.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.6], offset=0.025, segments=2, profile=0.5, affect='EDGES')


def cog():
    root = empty('cog')
    iron = stuff('iron', '#3f5fe0', rough=0.32, coat=0.5, metal=0.2, edge='#b8d0ff', edge_power=1.3, edge_from=0.45)
    solid('wheel', lambda w: cog_mesh(w, 1.5, 14), iron, root)
    for k in range(5):
        a = TAU * k / 5 + 0.3
        tube('spoke', [[(math.cos(a) * 0.3, 0, math.sin(a) * 0.3), (math.cos(a) * 1.2, 0, math.sin(a) * 1.2)]], 0.13, iron, root)
    solid('hub', lambda w: drum(w, 0.42, -0.32, 0.2, 0.06), iron, root)
    solid('axle', lambda w: ball(w, (0, -0.34, 0), (0.17, 0.12, 0.17), rings=14), stuff('axle', '#5a86ff', rough=0.15, coat=0.8, metal=0.4), root)
    solid('bolts', lambda w: [ball(w, (math.cos(a) * 1.3, -0.22, math.sin(a) * 1.3), (0.06, 0.05, 0.06), rings=8) for a in [TAU * k / 10 for k in range(10)]], iron, root)
    return root


def rack_belt():
    """A toothed ladder of steel: one sees the wheels turn through it."""
    root = empty('rack')
    steel = stuff('rack', '#24349c', rough=0.28, coat=0.5, metal=0.3, edge='#8fb0ff', edge_power=0.7, edge_from=0.55)
    for s in (-1, 1):
        slab('side', s * 0.655, 0, 0.15, 3.4, steel, root, y=0.0, deep=0.24, soft=0.03)
        for k in range(-7, 8):
            slab('tooth', s * 0.53, k * 0.24, 0.17, 0.12, steel, root, y=0.0, deep=0.2, soft=0.025)
    for k in range(-2, 3):
        z = k * 0.96
        solid('rung', lambda w: slab_mesh(w, 0.5, -0.08, 0.08, z - 0.07, z + 0.07, 0.05), steel, root)
        solid('bolts', lambda w: [ball(w, (s * 0.655, -0.13, z + 0.12), (0.045, 0.035, 0.045), rings=10) for s in (-1, 1)], stuff('rack bolt', '#6a86ff', rough=0.2, coat=0.8), root)
    return root


def engine():
    """Pipes, a boiler and dials: whatever makes the belts turn."""
    root = empty('engine')
    plate = stuff('hull', '#17246e', rough=0.5, coat=0.3)
    for x in (-1.9, 0, 1.9):
        for z in (-3, -1, 1, 3):
            slab('hull', x, z, 1.84, 1.94, plate, root, y=1.8, soft=0.06)
            solid('rivets', lambda w: [ball(w, (x + i * 0.8, 1.62, z + j * 0.85), (0.05, 0.04, 0.05), rings=8) for i in (-1, 0, 1) for j in (-1, 1)], plate, root)
    pipe = stuff('pipe', '#2c48b8', rough=0.22, coat=0.7, metal=0.4, edge='#8fc0ff', edge_power=0.7, edge_from=0.5)
    for line, fat in (([(-2.2, 1, -4.2), (-2.2, 1, 1.4), (-1.6, 1, 2.0), (0.2, 1, 2.0)], 0.2), ([(0.2, 1, 2.0), (2.9, 1, 2.0)], 0.2), ([(2.1, 0.7, -4.2), (2.1, 0.7, 0.6), (2.1, 0.7, 4.2)], 0.26), ([(-0.9, 1.1, 4.2), (-0.9, 1.1, 0.4), (-0.3, 1.1, -0.2), (3, 1.1, -0.2)], 0.14)):
        tube('pipe', [smooth_line(line, steps=8)], fat, pipe, root)
    solid('joints', lambda w: [slab_joint(w, x, y, z, fat, up) for x, y, z, fat, up in ((-2.2, 1, 0.2, 0.28, True), (-2.2, 1, -1.8, 0.28, True), (0.6, 1, 2.0, 0.28, False), (2.1, 0.7, 1.2, 0.35, True), (2.1, 0.7, -1.4, 0.35, True), (-0.9, 1.1, 2.7, 0.2, True))], pipe, root)
    face = stuff('dial', '#bfe8ff', rough=0.3, coat=1.0, glow=0.5, glow_color='#4ad8ff')
    for x, z, r, turn in ((0.95, 2.62, 0.34, 0.9), (1.35, 0.72, 0.26, 2.4)):
        solid('dial', lambda w: ball(w, (x, 0.75, z), (r, 0.1, r)), face, root)
        tube('dial rim', [ring(x, z, r, 0.68)], 0.055, pipe, root, closed=True)
        tube('needle', [[(x, 0.62, z), (x + math.cos(turn) * r * 0.75, 0.62, z + math.sin(turn) * r * 0.75)]], 0.028, stuff('needle', '#0a1040'), root)
    wheel = stuff('valve', '#4a6cf0', rough=0.25, coat=0.8, edge='#c8dcff', edge_power=0.8, edge_from=0.5)
    tube('valve', [ring(-2.2, -0.8, 0.42, 0.55)], 0.07, wheel, root, closed=True)
    for k in range(3):
        a = math.pi * k / 3 + 0.3
        tube('valve spoke', [[(-2.2 - math.cos(a) * 0.4, 0.55, -0.8 - math.sin(a) * 0.4), (-2.2 + math.cos(a) * 0.4, 0.55, -0.8 + math.sin(a) * 0.4)]], 0.045, wheel, root)
    return root


def slab_joint(clay, x, y, z, fat, up):
    """A thick collar round a pipe."""
    w = clay.piece()
    bmesh.ops.create_cone(w, cap_ends=True, segments=40, radius1=fat, radius2=fat, depth=0.24)
    turn = Matrix.Identity(4) if up else Matrix.Rotation(math.pi / 2, 4, 'Y')
    bmesh.ops.transform(w, matrix=Matrix.Translation((x, y, z)) @ turn, verts=w.verts[:])
    bmesh.ops.bevel(w, geom=[e for e in w.edges if abs(e.calc_face_angle(0)) > 1], offset=0.04, segments=3, profile=0.5, affect='EDGES')


# ---------------------------------------------------------------- 5: the chef's vault

def scale_belt():
    """Lacquer with the wave pattern every sushi chef wears. It leaves a gap on both sides, for the gold to show."""
    root = empty('waves')
    lacquer = stuff('lacquer', '#1f1270', rough=0.25, coat=1.0)
    line = stuff('wave line', '#5a48e8', rough=0.3, coat=0.6, edge='#b0a0ff', edge_power=0.6, edge_from=0.5, glow=0.25, glow_color='#5a48e8')
    r = 0.2
    slab('band', 0, 0, 1.2, 6, lacquer, root, y=1.0, deep=0.1, soft=0.02)
    for s in (-1, 1):
        tube('edge', [[(s * 0.6, -1.2, -3), (s * 0.6, -1.2, 3)]], 0.035, line, root)
    for row in range(-6, 8):
        z = -row * 0.12 * 2 + 0.1
        y = -row * 0.06
        for k in range(-1, 2):
            x = k * r * 2 + (r if row % 2 else 0)
            if x > 0.5:
                continue
            solid('scale', lambda w: drum(w, r, y, y + 0.05, 0.015), lacquer, root).location = (x, 0, z)
            for part in (0.94, 0.62, 0.3):
                tube('wave', [ring(x, z, r * part, y - 0.01, 28)], 0.014, line, root, closed=True)
    return root


def lucky_cat(gold=None):
    """The chef's lucky cat. The paw that waves is a picture of its own."""
    root = empty('lucky cat')
    gold = gold or stuff('lucky gold', '#ffb52a', rough=0.18, coat=0.8, metal=0.55, edge='#fff0b0', edge_power=1.2, edge_from=0.5, second=('#b8560a', 0.2, -1.3), glow=0.18, glow_color='#ff9a1a')

    def body(w):
        ball(w, (0, 0, -0.62), (0.62, 0.5, 0.66))
        ball(w, (0, -0.05, 0.28), (0.66, 0.52, 0.55))
        for s in (-1, 1):
            horn(w, (s * 0.4, 0, 0.62), (s * 0.52, 0, 1.0), 0.2, 0.05, 0.7)
            ball(w, (s * 0.34, -0.3, -1.12), (0.26, 0.3, 0.17))
        horn(w, (-0.52, -0.2, -0.3), (-0.2, -0.5, -0.62), 0.17, 0.17)
    blob('body', body, gold, root, grain=0.045, smooth=5)
    dark = stuff('lucky ink', '#3a0a3a', rough=0.3)
    front = skin_of(root.children[0])
    lines = []
    for s in (-1, 1):
        lines.append([(s * 0.27 + math.cos(a) * 0.12, front(s * 0.27 + math.cos(a) * 0.12, 0.3 + math.sin(a) * 0.1) - 0.02, 0.3 + math.sin(a) * 0.1) for a in [math.pi * j / 10 for j in range(11)]])
        lines.append([(s * 0.09 - s * 0.09 * math.cos(a), front(s * 0.09 - s * 0.09 * math.cos(a), 0.1 - math.sin(a) * 0.08) - 0.02, 0.1 - math.sin(a) * 0.08) for a in [math.pi * j / 8 for j in range(9)]])
    tube('face', lines, 0.026, dark, root)
    solid('nose', lambda w: ball(w, (0, front(0, 0.15) - 0.03, 0.15), (0.06, 0.05, 0.045), rings=10), dark, root)
    band = stuff('collar', '#c23cf0', rough=0.3, coat=0.8, glow=0.3)
    tube('collar', [[(math.cos(a) * 0.53, math.sin(a) * 0.44 - 0.03, -0.17 - 0.05 * -math.sin(a)) for a in [TAU * j / 40 for j in range(41)]]], 0.065, band, root)
    solid('coin', lambda w: ball(w, (0.12, -0.56, -0.5), (0.24, 0.07, 0.32)), gold, root)
    return root


def lucky_paw(gold=None):
    root = empty('lucky paw')
    gold = gold or stuff('lucky gold', '#ffb52a', rough=0.18, coat=0.8, metal=0.55, edge='#fff0b0', edge_power=1.2, edge_from=0.5, second=('#d87a14', 0.6, -0.2), glow=0.18, glow_color='#ff9a1a')
    blob('arm', lambda w: (horn(w, (0, 0, 0), (0.05, -0.05, 0.62), 0.17, 0.17), ball(w, (0.03, -0.1, 0.72), (0.23, 0.2, 0.2))), gold, root, grain=0.035, smooth=4)
    return root


def heap():
    """What the chef keeps under the belts: plates and coins, more than anybody can count. Repeats every 3.2 downwards."""
    root = empty('heap')
    dice = random.Random(12)
    gold = stuff('heap gold', '#ff9d1e', rough=0.22, coat=0.6, metal=0.75, edge='#ffe9a0', edge_power=0.7, edge_from=0.5, glow=0.06, glow_color='#ff8a00')
    base = stuff('heap base', '#5a2408', rough=0.8, coat=0.0)
    slab('base', 0, 0, 12, 12, base, root, y=1.4)
    places = [(dice.uniform(-4.4, 4.4), dice.uniform(-0.3, 0.9), dice.uniform(-1.6, 1.6), dice.uniform(0.16, 0.3), dice.uniform(-0.9, 0.9), dice.uniform(-0.9, 0.9)) for _ in range(420)]

    def coins(w):
        for x, y, z, r, tip, lean in places:
            for shift in (-3.2, 0, 3.2):
                if abs(z + shift) > 2.2:
                    continue
                work = w.piece()
                bmesh.ops.create_cone(work, cap_ends=True, segments=26, radius1=r, radius2=r, depth=0.07)
                turn = Matrix.Rotation(math.pi / 2 + tip, 4, 'X') @ Matrix.Rotation(lean, 4, 'Y')
                bmesh.ops.transform(work, matrix=Matrix.Translation((x, y, z + shift)) @ turn, verts=work.verts[:])
                bmesh.ops.bevel(work, geom=[e for e in work.edges if abs(e.calc_face_angle(0)) > 1], offset=0.016, segments=2, profile=0.5, affect='EDGES')
    solid('coins', coins, gold, root)
    return root


def vault():
    """A lattice of dark wood, two shelves for the lucky cats, paper lamps."""
    root = empty('vault')
    paper = stuff('paper', '#3a1a7a', rough=0.9, coat=0.0, glow=0.35, glow_color='#6a2cc0')
    slab('paper', 0, 0, 6, 8.4, paper, root, y=2.2)
    wood = stuff('dark wood', '#1c0d58', rough=0.35, coat=0.6, edge='#8a6cff', edge_power=0.35, edge_from=0.6)
    for k in range(-7, 8):
        slab('post', k * 0.42, 0, 0.07, 8.4, wood, root, y=1.9, deep=0.12, soft=0.015)
    for k in range(-9, 10):
        slab('bar', 0, k * 0.46, 6, 0.06, wood, root, y=1.85, deep=0.1, soft=0.015)
    for z in (1.02, -1.7):
        slab('shelf', 0, z, 6, 0.2, wood, root, y=0.6, deep=1.4, soft=0.05)
    for x in (-2.35, 2.5):
        slab('pillar', x, 0, 0.36, 8.4, wood, root, y=0.4, deep=0.5, soft=0.07)
    return root


# ---------------------------------------------------------------- between two floors

def beam():
    """The floor itself, seen from the side as the lift goes by: a steel beam with a strip of light on each edge."""
    root = empty('beam')
    steel = stuff('beam', '#171060', rough=0.35, coat=0.6, metal=0.3, edge='#7f8cff', edge_power=0.5, edge_from=0.6)
    slab('beam', 0, 0, 13.4, 1.3, steel, root, deep=0.5, soft=0.06)
    for s in (-1, 1):
        tube('light', [[(-7, -0.3, s * 0.55), (7, -0.3, s * 0.55)]], 0.03, lamp_stuff('beam light', '#cfd8ff', 2.2), root)
        solid('rivets', lambda w: [ball(w, (x * 0.42, -0.26, s * 0.4), (0.05, 0.035, 0.05), rings=10) for x in range(-16, 17)], steel, root)
    return root
