"""The title picture, one scene with a real camera: Mama leans over the bar with her mouth wide open, and the cat, screaming,
pulls a piece of salmon from between her teeth with an arm as long as the picture. The game lays the layers over each other,
so that the arm can snap back and the jaws can close on nothing.
blender -b --factory-startup -P art/title.py -- [--scale 1.5] [--samples 96] [--to folder] layer layer ..."""
import json
import os
import random
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cat
import floors
import paints
import sushi
from bpy_extras.object_utils import world_to_camera_view
from paints import *

args = sys.argv[sys.argv.index('--') + 1:]
scale, samples, folder, names = 1.5, 96, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art'), []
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
WIDE, HIGH, AWAY, OVER = 14.4, 9.0, 24.0, 80  # the camera sees a little more than the 1280 x 800 of the game


def turned(root, place, yaw=0.0, roll=0.0, nod=0.0, size=1.0):
    """yaw turns it like somebody looking left (below zero) or right, nod up and down, roll tilts it in the picture."""
    root.location, root.scale = place, (size,) * 3
    root.rotation_euler = (Matrix.Rotation(yaw, 3, 'Z') @ Matrix.Rotation(nod, 3, 'X') @ Matrix.Rotation(roll, 3, 'Y')).to_euler()
    return root


def snapper(gape=0.88):
    """Mama at her nearest: gums, a tongue, a palate, and all her teeth. `gape` is how far her jaw has dropped."""
    root, skin = empty('snapper'), paint('red')
    between = lambda shut, open_: shut + (open_ - shut) * gape
    mid, wide, tall, low, long_face = between(-1.02, -1.72), between(2.8, 2.98), between(0.62, 2.1), between(-0.3, -0.75), between(3.12, 3.6)
    deep = lambda x, z: -2.6 * math.sqrt(max(0.02, 1 - (x / 3.95) ** 2 - ((z - low) / long_face) ** 2))
    face = solid('face', lambda w: ball(w, (0, 0, low), (3.95, 2.6, long_face), rings=96), skin, root)
    hole = solid('hole', lambda w: ball(w, (0, -1.75, mid), (wide, 2.6, tall), rings=64), floors.lining(), root)
    cut = face.modifiers.new('mouth', 'BOOLEAN')
    cut.object, cut.operation, cut.material_mode = hole, 'DIFFERENCE', 'TRANSFER'
    hole.hide_render = True
    rim = lambda a, grow=1.0: (math.cos(a) * wide * grow, math.sin(a) * tall * grow + mid)
    edge = [rim(TAU * i / 128) for i in range(129)]
    tube('lip', [[(x, deep(x, z) - 0.05, z) for x, z in edge]], 0.22, floors.lipstick(), root, fine=12)
    tube('gums', [[(x, deep(x, z) + 0.16, z) for x, z in [rim(TAU * i / 128, 0.95) for i in range(129)]]], 0.2, floors.gums(), root, fine=12)
    if gape:
        floors.palate(root, mid, wide, tall)
        tongue = blob('tongue', lambda w: floors.tongue(w, mid - tall * 0.92), floors.wet_tongue(), root, 0.055, 8)
        tongue.location, tongue.scale = (0, 1.3, 0), (0.85,) * 3  # she has drawn it in: she is about to bite

    solid('teeth', lambda w: floors.fangs(w, deep, mid, wide, tall, *((7, 6, 1.3, False, (1.5, 1.5)) if gape else (10, 9, 0.64, True))), floors.enamel(), root)
    for s in (-1, 1):
        x, z = s * 1.72, 1.3
        y = deep(x, z)
        solid('eye lump', lambda w: ball(w, (x, y + 0.55, z), (1.24, 1.12, 1.14), rings=48), skin, root)
        solid('eye', lambda w: ball(w, (x, y - 0.12, z), (1.0, 0.74, 0.94), rings=48), paint('white'), root)
        look = (-0.34, -0.3)
        solid('iris', lambda w: ball(w, (x + look[0], y - 0.72, z + look[1]), (0.43, 0.17, 0.45), rings=32), stuff('iris', '#ff3a10', rough=0.15, coat=1.0, glow=0.9, glow_color='#ff2a08'), root)
        solid('pupil', lambda w: ball(w, (x + look[0] - 0.02, y - 0.84, z + look[1]), (0.16, 0.08, 0.32), rings=24), paint('ink'), root)
        solid('spark', lambda w: ball(w, (x + look[0] + 0.13, y - 0.93, z + look[1] + 0.2), (0.1, 0.04, 0.11), rings=16), paint('spark'), root)
        floors.brow(root, x, y, z, s)
    floors.freckles(root, skin_of(face))
    floors.curlers(root, True)
    floors.fins(root, skin)
    return root


def look_into(ball_root, dx, dz, piece):
    """Sets a pupil onto the eye, wherever it looks."""
    x, z = dx * 0.5, dz * 0.5
    y = -0.6 * math.sqrt(max(0.05, 1 - (x / 0.95) ** 2 - (z / 1.04) ** 2))
    n = Vector((x / 0.95 ** 2, y / 0.6 ** 2, z / 1.04 ** 2)).normalized()
    piece.parent, piece.location, piece.rotation_euler = ball_root, (x, y + 0.02, z), n.to_track_quat('-Y', 'Z').to_euler()


def screamer(look=(0.5, 0.3)):
    """The cat at the worst moment of its life: every hair on end, pinprick pupils, and its jaw on its chest."""
    root = empty('screamer')

    def build(w):
        ball(w, (0, 0, 0), (2.38, 1.75, 1.95))
        ball(w, (0, -0.22, -1.5), (1.72, 1.3, 1.36))  # the jaw has dropped
        for s in (-1, 1):
            ball(w, (s * 1.28, -0.25, -0.75), (1.22, 1.2, 0.95))
            horn(w, (s * 1.3, 0.1, 1.0), (s * 2.42, 0.1, 2.6), 1.0, 0.1, 0.5, bend=(s * 0.08, 0, 0.1))
            for z0, x1, z1 in ((0.3, 3.0, 0.72), (-0.3, 3.2, -0.2), (-0.9, 3.05, -1.12), (-1.45, 2.6, -1.95)):
                horn(w, (s * 1.8, 0.1, z0), (s * x1, 0.1, z1), 0.5, 0.05, 0.7)
        for x, lean, high in ((-0.56, -0.8, 2.4), (0.0, 0.05, 2.66), (0.56, 0.86, 2.38)):
            horn(w, (x, 0.2, 1.5), (lean, 0.2, high), 0.44, 0.05, 0.7)
    skull = blob('skull', build, paint('fur'), root, 0.045, 7)
    face = skin_of(skull)
    for s in (-1, 1):
        patch('inner ear', [(p.x, p.z) for p in smooth_line([(s * a, 0, b) for a, b in ((1.32, 1.5), (2.26, 2.34), (2.06, 1.16))], True, 8)], face, paint('inner ear'), 0.0, 0.06, parent=root)
        for k in (0, 1):
            line = [(s * (2.12 - 0.42 * t), 0.36 - 0.42 * k - 0.1 * t) for t in [j / 8 for j in range(9)]]
            tube('stripe', [[(a, face(a, b) - 0.01, b) for a, b in line]], 0.065, paint('stripe'), root, thin=lambda t: math.sin(math.pi * (0.12 + 0.8 * t)))
    solid('nose', lambda w: (ball(w, (-0.08, face(0, -0.56) - 0.05, -0.5), (0.15, 0.12, 0.12)), ball(w, (0.08, face(0, -0.56) - 0.05, -0.5), (0.15, 0.12, 0.12)), ball(w, (0, face(0, -0.62) - 0.05, -0.6), (0.1, 0.1, 0.1))), paint('pink'), root)
    # the scream
    mid, wide, tall = -1.64, 1.16, 0.94
    hole = solid('hole', lambda w: ball(w, (0, -1.1, mid), (wide, 1.25, tall), rings=64), floors.lining('#ff2a6a', '#4a0026', -1.5, 0.3), root)
    cut = skull.modifiers.new('mouth', 'BOOLEAN')
    cut.object, cut.operation, cut.material_mode = hole, 'DIFFERENCE', 'TRANSFER'
    hole.hide_render = True
    rim = [(math.cos(a) * wide * 0.97, math.sin(a) * tall * 0.97 + mid) for a in [TAU * i / 96 for i in range(97)]]
    tube('lips', [[(x, face(x, z) + 0.03, z) for x, z in rim]], 0.13, paint('fur'), root, fine=10)
    blob('tongue', lambda w: (ball(w, (0, -0.95, mid - 0.62), (0.72, 0.6, 0.3)), ball(w, (0.05, -1.3, mid - 0.44), (0.52, 0.34, 0.26))), paint('pink'), root, 0.04, 6)
    inside = lambda x, z, deeper: face(x, z) + deeper
    solid('fangs', lambda w: [horn(w, (t * 0.52, inside(t * 0.52, mid + 0.7, 0.16), mid + 0.86), (t * 0.48, inside(t * 0.5, mid + 0.5, 0.02), mid + 0.24), 0.17, 0.02, 1.0, 24) for t in (-1, 1)], paint('white'), root)
    body = cat.body()
    body.parent, body.location = root, (0, 1.05, -0.62)
    for thing in body.children:
        thing.hide_render = not thing.name.startswith('body')
    for s in (-1, 1):
        eye = cat.eye(s)
        eye.parent, eye.location, eye.scale = root, (s * 1.02, -1.4, 0.46), (1.1,) * 3
        eye.rotation_euler = (0, 0, s * 0.16)
        dot = cat.pupil()
        look_into(eye, look[0] + s * 0.04, look[1], dot)
        dot.scale = (0.46,) * 3
    return root


def arm(points, fat=0.31):
    """The whole length of it, with the tabby stripes of the forehead."""
    path = evenly(smooth_line(points, steps=24), 0.05)
    drawn = lambda t: 1 - 0.3 * math.sin(math.pi * t) ** 1.5  # like a rubber band it is thinnest half-way
    tube('long arm', [path], fat, paint('arm fur'), fine=24, thin=drawn)
    front = Vector((0, -1, 0))
    for i in range(14, len(path) - 12, 11):
        p, along = path[i], (path[i + 1] - path[i - 1]).normalized()
        side = along.cross(front).normalized()
        out_ = front.cross(along)
        bend = [p + (front * math.cos(a) + side * math.sin(a)) * (fat * drawn(i / (len(path) - 1)) - 0.018) + along * 0.1 * math.cos(a) for a in [-1.3 + 1.9 * k / 16 for k in range(17)]]
        tube('stripe', [bend], 0.062, paint('stripe'), thin=lambda t: math.sin(math.pi * (0.2 + 0.72 * t)))
    return path


def grab(place, roll=0.0, size=1.0):
    """The paw at the end of that arm has got hold of something: three toes over it."""
    root = empty('grab')
    toes = ((0.34, 0.36), (0.44, 0.0), (0.34, -0.36))
    def build(w):
        ball(w, (-0.2, 0.1, 0.0), (0.66, 0.5, 0.58))
        for x, z in toes:
            ball(w, (x - 0.3, -0.3, z * 0.95), (0.34, 0.3, 0.25))
            ball(w, (x, -0.42, z), (0.3, 0.27, 0.22))
    skin = blob('grab', build, paint('arm fur'), root, 0.026, 5)
    front = skin_of(skin)
    for z in (0.17, -0.17):
        tube('toe line', [[(x, front(x, z) - 0.004, z) for x in [0.0 + 0.6 * k / 12 for k in range(13)]]], 0.032, paint('cat light'), root, thin=lambda t: math.sin(math.pi * (0.15 + 0.8 * t)))
    root.location, root.scale, root.rotation_euler = place, (size,) * 3, (0, roll, 0)
    return root


def drops(places):
    wet = stuff('sweat', '#7fe8ff', rough=0.05, coat=1.0, edge='#ffffff', edge_power=1.2, edge_from=0.5, glow=0.35, glow_color='#38c8ff')
    for x, y, z, size, turn in places:
        root = empty('drop')
        blob('drop', lambda w: (ball(w, (0, 0, 0), (0.3, 0.3, 0.32)), horn(w, (0, 0, 0.1), (0, 0, 0.72), 0.25, 0.03, 1.0, 14)), wet, root, 0.03, 4)
        root.location, root.scale, root.rotation_euler = (x, y, z), (size,) * 3, (0, turn, 0)


def cast(gape=0.88, look=(0.5, 0.3)):
    """Everybody in their places: {who: everything that belongs to them}."""
    before, groups = set(), {}

    def group(name):
        now = set(bpy.data.objects)
        groups[name] = [thing for thing in now - before if thing.type not in ('EMPTY', 'LIGHT', 'CAMERA')]
        before.update(now)
    before.update(bpy.data.objects)
    turned(snapper(gape), (4.3, 1.5, 1.2), yaw=-0.42, roll=0.2, nod=0.1, size=1.02)
    group('mama')
    if gape:
        shoulder, wrist = (-2.62, -1.2, -3.86), (1.6, -1.65, -0.66)  # it is pulled as tight as it goes
        reach = arm([tuple(p + (q - p) * t + bow * math.sin(math.pi * t) for p, q, bow in zip(shoulder, wrist, (0, -0.5, 0))) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)], 0.42)
        grab((2.01, -1.71, -0.57), -0.42, 1.25)
        fish = sushi.salmon()
        fish.location, fish.scale, fish.rotation_euler = (3.42, -1.47, -0.44), (2.0,) * 3, (0.42, -0.2, 0.06)
        group('arm')
        eye = bpy.context.scene.camera
        flat = [world_to_camera_view(bpy.context.scene, eye, p) for p in reach[::12] + reach[-1:]]
        print('REACH', json.dumps([[round(p.x * WIDE * 100 - OVER), round((1 - p.y) * HIGH * 100 - OVER * HIGH / WIDE)] for p in flat]))
        turned(screamer(look), (-3.56, -1.5, -1.48), yaw=0.28, roll=-0.06, nod=-0.04, size=0.735)
        drops([(-1.4, -2.6, -0.1, 0.52, 0.7), (-1.05, -2.6, -0.8, 0.4, 0.95)])
        group('cat')
    return groups


def ending(part):
    """After the bite: her cheeks full, her eyes shut with joy. The game draws the arm that hangs out between her teeth, so the upper ones come once more, by themselves."""
    before = set(bpy.data.objects)
    root = turned(floors.mama_full(), (3.06, 1.2, 0.86), yaw=-0.3, roll=0.13, nod=0.08, size=0.82)
    bpy.context.view_layer.update()
    bite = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, root.matrix_world @ Vector((0.62, -2.5, -1.6)))
    print('REACH bite', round(bite.x * WIDE * 100 - OVER), round((1 - bite.y) * HIGH * 100 - OVER * HIGH / WIDE))
    mine = [thing for thing in set(bpy.data.objects) - before if thing.type not in ('EMPTY', 'LIGHT', 'CAMERA')]
    if part == 'mama':
        return {'mama': mine}
    upper = [thing for thing in mine if thing.name.startswith('teeth')]
    return {'rest': [thing for thing in mine if thing not in upper], 'teeth': upper}


def alone(look):
    """The same face for the game itself, turned the other way: there Mama is on its left."""
    before = set(bpy.data.objects)
    turned(screamer(look), (0, -1.5, 0), yaw=-0.24, roll=0.03, nod=-0.04, size=0.735)
    return {'scream': [thing for thing in set(bpy.data.objects) - before if thing.type not in ('EMPTY', 'LIGHT', 'CAMERA')]}


def lights(salmon, hero):
    area('key', (-6, -14, 11), (2, 0, 0), '#fff4e8', 2100, 8)
    area('fill', (9, -13, -5), (2, 0, 0), '#8fa0ff', 620, 10)
    area('left', (-11, 6, 6), (1, 0, 0), '#36d8ff', 3600, 7)
    area('right', (13, 7, 5), (3, 0, 0), '#ff4ad0', 3600, 7)
    if hero:  # it stands in the best light there is
        area('hero', (-7.5, -11, 4.5), (-3.4, -1.5, -1.6), '#8fb4ff', 700, 3.2)
    if not salmon:
        return
    glow = bpy.data.lights.new('glow', 'POINT')  # what lies between her teeth is worth it
    glow.energy, glow.color, glow.shadow_soft_size = 12, rgb('#ffe9d8'), 0.6
    thing = bpy.data.objects.new('glow', glow)
    thing.location = (3.0, -2.8, -0.6)
    bpy.context.scene.collection.objects.link(thing)


def bar():
    """Behind them the whole length of the bar, out of focus: lanterns, plates on their way round, and the street at the far end."""
    dice = random.Random(12)
    solid('floor', lambda w: sushi.slab_mesh(w, 60, -10, 90, -7.2, -6.9, 0.02), stuff('floor', '#0c0634', rough=0.22, coat=0.6))
    solid('ceiling', lambda w: sushi.slab_mesh(w, 60, -10, 90, 9.0, 9.3, 0.02), stuff('ceiling', '#0a0530', rough=0.6))
    solid('end', lambda w: sushi.slab_mesh(w, 60, 80, 80.4, -8, 10, 0.02), stuff('end', '#1b0c66', rough=0.8, glow=0.5, glow_color='#3a16a8'))
    wood = stuff('boards', '#1c1270', rough=0.35, coat=0.4)
    for side in (-1, 1):
        solid('wall', lambda w: sushi.slab_mesh(w, 0.2, -10, 80, -7, 9, 0.02), wood).location = (side * 15, 0, 0)
    solid('counter', lambda w: sushi.slab_mesh(w, 1.7, -2, 78, -7, -4.3, 0.1), stuff('counter', '#24148c', rough=0.18, coat=0.9)).location = (-9.2, 0, 0)
    tube('edge', [[(-7.45, -2, -4.35), (-7.45, 78, -4.35)]], 0.07, lamp_stuff('edge', '#e03fc0', 0.55))
    tube('edge', [[(-14.7, 2, 3.2), (-14.7, 78, 3.2)]], 0.08, lamp_stuff('edge', '#22a8ff', 0.7))
    tube('edge', [[(14.7, 2, 3.2), (14.7, 78, 3.2)]], 0.08, lamp_stuff('edge', '#8a5bff', 0.8))
    lantern, cap = lamp_stuff('lantern', '#ff4a4a', 1.5), stuff('cap', '#1a0a30', rough=0.4)
    for i in range(9):
        y = 9 + i * 7.5
        for x in (-9.2, -2.4, 6.0) if i > 3 else ():
            z = 5.4 + dice.uniform(-0.3, 0.3)
            solid('lantern', lambda w: ball(w, (x, y, z), (1.0, 1.0, 1.25)), lantern)
            solid('cap', lambda w: (ball(w, (x, y, z + 1.2), (0.5, 0.5, 0.16)), ball(w, (x, y, z - 1.2), (0.5, 0.5, 0.16))), cap)
        tint = dice.choice(('#ffb42a', '#ff7a3a', '#5fe04a', '#ff5a9a', '#ffe27a'))
        for k in range(3):
            solid('plate', lambda w: ball(w, (-9.2 + 0.1 * k, y + k * 2.4 - 6, -4.15), (0.95, 0.95, 0.13)), stuff('dish', '#5a62ff', rough=0.2, coat=0.8, glow=0.3))
            solid('food', lambda w: ball(w, (-9.2 + 0.1 * k, y + k * 2.4 - 6, -3.72), (0.62, 0.5, 0.42)), stuff('food', dice.choice(('#ff8a2a', '#ffd040', '#fff4e0', '#ff5a7a', '#6be04a')), rough=0.3, coat=0.8, glow=0.4))
    for i in range(70):  # the street outside
        a = lamp_stuff('far', dice.choice(('#ff4fd0', '#35e0ff', '#ffc040', '#9a6bff', '#ff6a3a')), dice.uniform(1.2, 4))
        solid('far', lambda w: ball(w, (dice.uniform(-26, 26), 79, dice.uniform(-5, 8)), (dice.uniform(0.2, 0.55),) * 3, rings=10), a)


def look(clear):
    fresh()
    paints.forget()
    studio(WIDE * 100, HIGH * 100, scale if clear else 1, samples, clear)
    camera = bpy.context.scene.camera
    camera.data.type = 'PERSP'
    camera.data.angle = 2 * math.atan(WIDE / 2 / AWAY)
    camera.location, camera.rotation_euler = (0, -AWAY, 0.9), (math.pi / 2 - 0.9 / AWAY, 0, 0)
    return camera


LAYERS = {  # name: who is in it, who stands in front, how open her mouth is, where the cat looks, and its box on the screen
    'title-bar': (None, (), 1, None, (-40, -25, 1320, 825)),
    'title-mama': ('mama', (), 0.88, None, (660, -15, 1340, 690)),
    'title-mama-shut': ('mama', (), 0.0, None, (660, -15, 1340, 690)),
    'title-arm': ('arm', ('mama',), 0.88, None, (350, 320, 1240, 830)),
    'title-cat': ('cat', (), 0.88, (0.5, 0.3), (-20, 340, 580, 850)),
    'title-cat-eyes': ('cat', (), 0.88, (0.02, -0.06), (-20, 340, 580, 850)),
    'cat-scream': ('scream', (), None, (-0.26, 0.06), (370, 170, 910, 700)),
    'end-mama': ('mama', (), None, None, (590, 20, 1340, 700)),
    'end-teeth': ('teeth', ('rest',), None, None, (590, 20, 1340, 700)),
}
frames = {}
os.makedirs(folder, exist_ok=True)
for name in names or LAYERS:
    who, front, gape, gaze, (left, top, right, low) = LAYERS[name]
    camera = look(who is not None)
    scene = bpy.context.scene
    scene.render.use_border = scene.render.use_crop_to_border = True
    over = OVER * HIGH / WIDE
    scene.render.border_min_x, scene.render.border_max_x = (left + OVER) / WIDE / 100, (right + OVER) / WIDE / 100
    scene.render.border_min_y, scene.render.border_max_y = 1 - (low + over) / HIGH / 100, 1 - (top + over) / HIGH / 100
    if who is None:
        camera.data.dof.use_dof, camera.data.dof.focus_distance, camera.data.dof.aperture_fstop = True, AWAY, 0.085
        bar()
        area('moon', (0, -6, 8), (0, 20, -2), '#5a5cff', 3400, 12)
    else:
        lights(bool(gape), who in ('cat', 'arm'))
        for group, things in (alone(gaze) if who == 'scream' else ending(who) if gape is None else cast(gape, gaze or (0.5, 0.3))).items():
            for thing in things:
                if group in front:
                    thing.is_holdout = True
                elif group != who:
                    thing.visible_camera = False
    path = os.path.join(folder, name + '.webp')
    shoot(path, 90)
    from_x, from_y = (640, 400) if who == 'scream' else (0, 0)  # this one is put where its head is
    frames[name] = [left - from_x, top - from_y, right - left, low - top]
    if names:
        with open(os.path.join(folder, name + '.frame'), 'w') as note:
            note.write(json.dumps(frames[name]))
    print(f'MADE {name} {os.path.getsize(path) // 1024} KB', flush=True)
if not names:
    list_pictures(folder, frames)
