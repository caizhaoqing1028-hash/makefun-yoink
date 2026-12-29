"""Everything that is after the arm. All of it is red."""
from paints import *


def snapper(gape=1.0, mood='angry', part='all'):
    """A red ball of temper. gape 0..1 is how wide its jaws are; part 'back' leaves the teeth off, 'teeth' is only them."""
    root = empty('snapper')
    skin = paint('red dull' if mood == 'sulk' else 'red')
    mid, wide, tall = -0.34, 1.36 - 0.1 * (1 - gape), 0.16 + 0.88 * gape

    def lip_y(x, z):
        return -1.5 * math.sqrt(max(0.03, 1 - (x / 1.82) ** 2 - (z / 1.72) ** 2))
    if part != 'teeth':
        def fins(w):
            for foot, tip in (((-0.5, 0, 1.3), (-0.72, 0, 2.2)), ((0, 0, 1.45), (0, 0, 2.55)), ((0.5, 0, 1.3), (0.72, 0, 2.2))):
                horn(w, foot, tip, 0.42, 0.07, 0.4)
            for s in (-1, 1):
                horn(w, (s * 1.5, 0, 0.0), (s * 2.42, 0, 0.5), 0.42, 0.08, 0.35)
                horn(w, (s * 1.5, 0, -0.3), (s * 2.5, 0, -0.22), 0.42, 0.08, 0.35)
                horn(w, (s * 0.5, 0, -1.5), (s * 0.95, -0.1, -2.02), 0.36, 0.1, 0.5)
        blob('fins', fins, skin, root, 0.024, 9)
        face = solid('fish', lambda w: ball(w, (0, 0, 0), (1.82, 1.5, 1.72), rings=48), skin, root)
        if gape > 0.04:
            hole = solid('hole', lambda w: ball(w, (0, -1.3, mid), (wide, 1.35, tall), rings=36), paint('throat'), root)
            cut = face.modifiers.new('mouth', 'BOOLEAN')
            cut.object, cut.operation, cut.material_mode = hole, 'DIFFERENCE', 'TRANSFER'
            hole.hide_render = True
            solid('throat', lambda w: ball(w, (0, 0.1, mid), (wide * 0.98, 0.5, tall * 0.98), rings=32), paint('throat'), root)
            solid('tongue', lambda w: ball(w, (0, -0.8, mid - tall * 0.72), (0.74, 0.5, 0.34 * (0.3 + 0.7 * gape))), paint('pink'), root)
        rim = [(math.cos(a) * wide, math.sin(a) * tall + mid) for a in [TAU * i / 72 for i in range(73)]]
        tube('lip', [[(x, lip_y(x, z) - 0.02, z) for x, z in rim]], 0.14, skin, root)
        for s in (-1, 1):  # eyes sit up on the brow, well clear of the teeth
            up = 1.12
            solid('eye lump', lambda w: ball(w, (s * 0.66, -0.82, up), (0.58, 0.5, 0.56)), skin, root)
            solid('eye', lambda w: ball(w, (s * 0.66, -1.08, up + 0.02), (0.47, 0.38, 0.46), rings=28), paint('white'), root)
            look = (s * 0.5, up - 0.12) if mood == 'angry' else (0.24 + s * 0.66, up + 0.1)
            solid('pupil', lambda w: ball(w, (look[0], -1.42, look[1]), (0.19, 0.08, 0.2)), paint('ink'), root)
            solid('spark', lambda w: ball(w, (look[0] + 0.07, -1.5, look[1] + 0.08), (0.06, 0.03, 0.06)), paint('spark'), root)
            tube('brow', [[(s * 1.22, -1.05, up + (0.5 if mood == 'angry' else 0.3)), (s * 0.7, -1.42, up + 0.36), (s * 0.2, -1.42, up + (0.08 if mood == 'angry' else 0.42))]], 0.15, skin, root)
        for s in (-1, 1):
            solid('spots', lambda w: [ball(w, (s * x, lip_y(x, z) + 0.02, z), (r, 0.05, r)) for x, z, r in ((1.42, 0.42, 0.09), (1.26, 0.66, 0.07), (1.58, 0.14, 0.07))], paint('gum'), root)
    if part != 'back' and gape > 0.04 or part == 'teeth':
        def teeth(w):
            for i in range(7):
                t = (i - 3) / 3
                x = t * wide * 0.84
                z = tall * math.sqrt(max(0, 1 - (x / wide) ** 2)) + mid
                long = (0.56 - abs(t) * 0.16) * (0.5 + 0.5 * gape)
                horn(w, (x, lip_y(x, z) - 0.12, z + 0.03), (x * 0.95, lip_y(x, z) - 0.34, z - long), 0.185, 0.02, 1.0, 44)
            for i in range(6):
                t = (i - 2.5) / 2.5
                x = t * wide * 0.74
                z = -tall * math.sqrt(max(0, 1 - (x / wide) ** 2)) + mid
                long = (0.5 - abs(t) * 0.12) * (0.5 + 0.5 * gape)
                horn(w, (x, lip_y(x, z) - 0.12, z - 0.03), (x * 0.95, lip_y(x, z) - 0.34, z + long), 0.175, 0.02, 1.0, 44)
        solid('teeth', teeth, paint('white'), root)
    if gape <= 0.04 and part == 'all':  # jaws shut: a zigzag of teeth
        def row(w):
            for i in range(8):
                x = (i - 3.5) * 0.3
                horn(w, (x, lip_y(x, mid) - 0.14, mid + (0.05 if i % 2 else -0.05)), (x, lip_y(x, mid) - 0.24, mid + (-0.24 if i % 2 else 0.24)), 0.15, 0.03, 1.0, 10)
        solid('teeth', row, paint('white'), root)
    return root


def bomb():
    """A round one with a short fuse and a temper. The spark at the end of the fuse is alive, so the game draws it."""
    root = empty('bomb')
    shell = stuff('shell', '#4a0a20', rough=0.16, coat=1.0, edge='#ff3a1e', edge_power=3.2, edge_from=0.42, second=('#1c0414', 0.4, -0.7), glow=0.16, glow_color='#ff1a14')
    ball_ = solid('ball', lambda w: ball(w, (0, 0, -0.1), (0.66, 0.6, 0.64), rings=48), shell, root)
    front = skin_of(ball_)
    neck = empty('neck')
    neck.parent = root
    neck.rotation_euler = (0, 0.32, 0)
    solid('neck', lambda w: ball(w, (0, 0, 0.55), (0.24, 0.24, 0.13), rings=28), paint('gum'), neck)
    solid('collar', lambda w: ball(w, (0, 0, 0.64), (0.17, 0.17, 0.06), rings=24), paint('red'), neck)
    rope = stuff('rope', '#ffe9cf', rough=0.7, coat=0.1, glow=0.4, glow_color='#ffd8a8')
    tube('fuse', [smooth_line([(0.2, 0, 0.5), (0.3, 0, 0.72), (0.47, 0, 0.78), (0.6, 0, 0.7)])], 0.05, rope, root)
    for s in (-1, 1):
        x, z = s * 0.23, 0.06
        solid('eye', lambda w: ball(w, (x, front(x, z) + 0.02, z), (0.18, 0.11, 0.19), rings=28), paint('white'), root)
        solid('pupil', lambda w: ball(w, (x - s * 0.05, front(x, z) - 0.1, z - 0.03), (0.075, 0.04, 0.085)), paint('ink'), root)
        solid('spark', lambda w: ball(w, (x - s * 0.05 + 0.03, front(x, z) - 0.14, z + 0.01), (0.025, 0.02, 0.025)), paint('spark'), root)
        tube('brow', [[(s * 0.42, front(s * 0.42, 0.3) - 0.04, 0.32), (s * 0.24, front(s * 0.24, 0.24) - 0.1, 0.25), (s * 0.07, front(s * 0.07, 0.14) - 0.1, 0.13)]], 0.05, paint('red'), root)
    hole = [(math.cos(a) * 0.33, front(math.cos(a) * 0.33, -0.34 + math.sin(a) * 0.12) - 0.01, -0.34 + math.sin(a) * 0.12) for a in [TAU * k / 40 for k in range(41)]]
    solid('mouth', lambda w: ball(w, (0, front(0, -0.34) + 0.03, -0.34), (0.33, 0.07, 0.13), rings=28), paint('throat'), root)
    tube('lip', [hole], 0.03, paint('red'), root)

    def grin(w):
        for i in range(6):
            x = (i - 2.5) * 0.098
            y = front(x, -0.34) - 0.03
            horn(w, (x, y, -0.255), (x, y - 0.02, -0.36), 0.052, 0.012, 0.8, 10)
            if i < 5:
                horn(w, (x + 0.049, y, -0.425), (x + 0.049, y - 0.02, -0.32), 0.05, 0.012, 0.8, 10)
    solid('teeth', grin, paint('white'), root)
    solid('shine', lambda w: ball(w, (-0.34, front(-0.34, 0.26) - 0.0, 0.26), (0.1, 0.03, 0.07), 0.6), paint('spark'), root)
    return root


def swordfish(up=False):
    """Nose down (or up), side on. The tip of the blade is at the origin."""
    v = -1 if up else 1
    root = empty('swordfish')
    spine = [(2.0, 0.24), (2.3, 0.42), (2.7, 0.62), (3.2, 0.72), (3.8, 0.66), (4.4, 0.46), (4.9, 0.27), (5.25, 0.18)]

    def build(w):
        for (z0, r0), (z1, r1) in zip(spine, spine[1:]):
            for k in range(10):
                t = k / 10
                soft = t * t * (3 - 2 * t)
                r = r0 + (r1 - r0) * soft
                ball(w, (0.05 * math.sin((z0 + (z1 - z0) * t) * 1.4), 0, v * (z0 + (z1 - z0) * t)), (r, r * 0.85, 0.26), rings=16)
        horn(w, (0.45, 0, v * 2.9), (1.62, 0, v * 3.9), 0.42, 0.06, 0.3, bend=(0.2, 0, v * -0.26))
        horn(w, (-0.45, 0, v * 3.0), (-1.2, 0, v * 3.6), 0.28, 0.05, 0.3, bend=(-0.1, 0, v * -0.12))
        for s in (-1, 1):
            horn(w, (s * 0.05, 0, v * 5.2), (s * 1.2, 0, v * 6.05), 0.27, 0.05, 0.3, bend=(s * 0.1, 0, v * -0.16))
    blob('body', build, paint('red'), root, 0.045, 8)
    solid('blade', lambda w: horn(w, (0, -0.05, v * 2.35), (0, -0.05, v * 0.03), 0.27, 0.03, 0.6, 90), paint('hot steel'), root)
    solid('eye', lambda w: ball(w, (-0.16, -0.5, v * 2.92), (0.3, 0.2, 0.3)), paint('white'), root)
    solid('pupil', lambda w: ball(w, (-0.14, -0.68, v * 2.82), (0.14, 0.07, 0.15)), paint('ink'), root)
    solid('spark', lambda w: ball(w, (-0.1, -0.75, v * 2.82 + 0.06), (0.045, 0.02, 0.045)), paint('spark'), root)
    tube('brow', [[(-0.52, -0.56, -2.72), (0.2, -0.76, -2.58)] if up else [(-0.52, -0.52, 3.2), (0.18, -0.72, 3.22)]], 0.1, paint('red'), root)
    for k in range(3):
        z = 3.5 + k * 0.22
        tube('gill', [[(0.3 - 0.03 * k, -0.56, v * z), (0.05, -0.64, v * (z + 0.07)), (-0.2, -0.6, v * (z + 0.02))]], 0.032, paint('gum'), root)
    return root


def octopus(mood='waits'):
    """Sits on a rail under the arm with its hands ready."""
    root = empty('octopus')

    def build(w):
        ball(w, (0, 0, 0.42), (0.84, 0.72, 0.86))
        ball(w, (0, -0.06, -0.24), (0.66, 0.6, 0.44))
        for s in (-1, 1):
            for foot, mid_, tip in (((0.4, -0.3, -0.42), (0.86, -0.4, -0.92), (1.3, -0.3, -0.7)), ((0.16, -0.4, -0.5), (0.4, -0.5, -1.06), (0.74, -0.45, -1.12))):
                line = smooth_line([(s * foot[0], foot[1], foot[2]), (s * mid_[0], mid_[1], mid_[2]), (s * tip[0], tip[1], tip[2])], steps=12)
                for i, p in enumerate(line):
                    r = 0.25 - 0.14 * i / (len(line) - 1)
                    ball(w, p, (r, r, r), rings=9)
            # the two hands
            line = smooth_line([(s * 0.5, -0.25, -0.1), (s * 0.98, -0.3, 0.2), (s * 1.02, -0.35, 0.86), (s * 0.74, -0.35, 1.18), (s * 0.98, -0.3, 1.42)] if mood == 'waits' else [(s * 0.5, -0.25, -0.1), (s * 0.9, -0.3, 0.1), (s * 0.8, -0.35, 0.7), (s * 0.5, -0.35, 1.1)], steps=12)
            for i, p in enumerate(line):
                r = 0.25 - 0.13 * i / (len(line) - 1)
                ball(w, p, (r, r, r), rings=9)
    skin = blob('octopus', build, paint('red'), root, 0.038, 5)
    front = skin_of(skin)
    for s in (-1, 1):
        solid('eye', lambda w: ball(w, (s * 0.32, -0.66, 0.36), (0.25, 0.15, 0.27)), paint('white'), root)
        solid('pupil', lambda w: ball(w, (s * 0.28, -0.8, 0.41), (0.12, 0.06, 0.14)), paint('ink'), root)
        solid('spark', lambda w: ball(w, (s * 0.28 + 0.05, -0.86, 0.47), (0.04, 0.02, 0.04)), paint('spark'), root)
        tube('brow', [[(s * 0.62, -0.66, 0.78), (s * 0.12, -0.8, 0.58)]], 0.08, paint('red'), root)
    mouth_ = [(math.cos(a) * 0.13, -0.74, math.sin(a) * 0.12 - 0.06) for a in [TAU * k / 24 for k in range(25)]]
    tube('mouth', [mouth_], 0.055, paint('gum'), root)
    solid('spots', lambda w: [ball(w, (x, front(x, z) + 0.01, z), (r, 0.04, r)) for x, z, r in ((-0.38, 1.0, 0.1), (-0.12, 1.14, 0.07), (0.42, 0.96, 0.08))], paint('gum'), root)
    return root


def coil():
    """One turn of a tentacle, as it lies over the front of an arm that is 60 thick."""
    root = empty('coil')
    line = smooth_line([(-0.2, 0.16, 0.36), (-0.14, -0.2, 0.33), (-0.02, -0.42, 0.06), (0.12, -0.3, -0.26), (0.18, 0.1, -0.36)], steps=12)
    tube('coil', [line], 0.17, paint('red'), root, fine=10)
    solid('suckers', lambda w: [ball(w, (p.x + 0.1, p.y - 0.13, p.z), (0.055, 0.04, 0.055)) for p in line[8:42:7]], paint('pink'), root)
    return root


def knife():
    """The chef's long blade, edge down, and the red hand that holds it. The blade runs right from the origin."""
    root = empty('knife')
    outline = [(-0.1, 0.62), (5.2, 0.62), (5.8, 0.34), (6.12, -0.1), (5.7, -0.36), (4.9, -0.46), (-0.1, -0.46)]
    work = bmesh.new()
    front_, back_ = [work.verts.new((x, -0.06 if z > -0.4 else -0.012, z)) for x, z in outline], [work.verts.new((x, 0.06 if z > -0.4 else 0.012, z)) for x, z in outline]
    work.faces.new(front_)
    work.faces.new(list(reversed(back_)))
    for i in range(len(outline)):
        j = (i + 1) % len(outline)
        work.faces.new((front_[j], front_[i], back_[i], back_[j]))
    bmesh.ops.recalc_face_normals(work, faces=work.faces[:])
    bmesh.ops.bevel(work, geom=work.verts[:] + work.edges[:], offset=0.02, segments=2, profile=0.5, affect='EDGES')
    mesh = bpy.data.meshes.new('blade')
    work.to_mesh(mesh)
    work.free()
    keep('blade', mesh, paint('hot steel'), root)
    edge = [(x, -0.08, -0.45) for x in [i * 0.2 for i in range(25)]] + [(5.7, -0.08, -0.35), (6.1, -0.08, -0.1)]
    tube('edge', [edge], 0.05, lamp_stuff('hot edge', '#ff4a2a', 5), root)
    solid('holes', lambda w: [ball(w, (x, -0.06, 0.32), (0.11, 0.03, 0.11)) for x in (4.4, 4.75, 5.1)], paint('gum'), root)

    def grip(w):
        for x in range(12):
            ball(w, (-0.2 - x * 0.16, 0, 0.1), (0.2, 0.2, 0.26))
    blob('grip', grip, paint('ink'), root, 0.04, 3)

    def claw(w):  # a crab's pincer shut round the grip
        ball(w, (-0.95, 0.1, 0.62), (0.72, 0.42, 0.36), 0.12)
        horn(w, (-0.62, -0.1, 0.72), (-0.42, -0.34, -0.36), 0.3, 0.12, 0.8, bend=(0.22, 0, 0.1))
        ball(w, (-1.0, 0.1, -0.34), (0.62, 0.4, 0.28), -0.16)
        horn(w, (-0.66, -0.1, -0.36), (-0.5, -0.3, 0.1), 0.24, 0.1, 0.8, bend=(0.12, 0, -0.08))
        ball(w, (-1.62, 0.1, 0.16), (0.5, 0.42, 0.5))
        horn(w, (-1.7, 0.2, 0.1), (-3.2, 0.3, -0.7), 0.34, 0.3, 1.0)
    blob('claw', claw, paint('red'), root, 0.045, 6)
    return root


def chef(hat=True):
    """The chef is a crab with a moustache and no patience."""
    root = empty('chef')

    def build(w):
        ball(w, (0, 0, 0), (1.36, 1.0, 1.0))
        ball(w, (0, 0, -0.34), (1.5, 1.0, 0.7))
        for s in (-1, 1):
            horn(w, (s * 0.52, -0.2, 0.72), (s * 0.56, -0.45, 1.16), 0.26, 0.22, 1.0, 6)
            for k in range(3):
                horn(w, (s * 1.0, 0, -0.45 - k * 0.12), (s * (1.75 - k * 0.22), 0, -0.86 - k * 0.2), 0.17, 0.06, 1.0, 10, (s * 0.1, 0, 0.22))
    body = blob('chef', build, paint('red'), root, 0.045, 7)
    front = skin_of(body)
    for s in (-1, 1):
        solid('eye', lambda w: ball(w, (s * 0.54, -0.6, 1.18), (0.38, 0.3, 0.4)), paint('white'), root)
        solid('pupil', lambda w: ball(w, (s * 0.44, -0.88, 1.12), (0.16, 0.07, 0.18)), paint('ink'), root)
        solid('spark', lambda w: ball(w, (s * 0.44 + 0.06, -0.95, 1.2), (0.05, 0.03, 0.05)), paint('spark'), root)
        tube('brow', [[(s * 1.0, -0.7, 1.6), (s * 0.56, -0.95, 1.46), (s * 0.12, -0.98, 1.22)]], 0.12, paint('red'), root)
        # half a moustache
        curl = smooth_line([(s * 0.04, -1.16, 0.1), (s * 0.42, -1.22, 0.02), (s * 0.86, -1.1, -0.1), (s * 1.24, -0.9, 0.08), (s * 1.3, -0.86, 0.36), (s * 1.06, -0.95, 0.38)], steps=12)
        tube('moustache', [curl], 0.17, paint('ink'), root, thin=lambda t: 1.0 - 0.72 * t, fine=8)
    solid('nose', lambda w: ball(w, (0, -1.24, 0.24), (0.2, 0.16, 0.16)), paint('pink'), root)
    mouth_ = smooth_line([(-0.46, front(-0.46, -0.5) - 0.03, -0.56), (0, front(0, -0.36) - 0.03, -0.34), (0.46, front(0.46, -0.5) - 0.03, -0.56)], steps=10)
    tube('mouth', [mouth_], 0.075, paint('gum'), root)
    if hat:
        cloth = paint('hat')
        solid('band', lambda w: ball(w, (0, -0.1, 1.72), (0.62, 0.5, 0.3)), cloth, root)

        def puff(w):
            for a in range(6):
                turn = a * TAU / 6 + 0.3
                ball(w, (math.cos(turn) * 0.44, math.sin(turn) * 0.3 - 0.1, 2.3 + 0.05 * math.sin(a * 2.4)), (0.44, 0.4, 0.4))
            ball(w, (0, -0.1, 2.1), (0.62, 0.5, 0.36))
        blob('puff', puff, cloth, root, 0.045, 3)
    return root
