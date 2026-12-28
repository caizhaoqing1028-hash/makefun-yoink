"""The four toys the cat can steal, one for each floor above the bar, and what they do to a snapper."""
import random

from paints import *
from sushi import slab_mesh
import levels


def glassy(name, color, edge, middle=0.16, rim=1.0, power=1.4, start=0.35):
    """Seen through in the middle, bright and solid towards the rim."""
    mat = stuff(name, color, rough=0.05, coat=1.0, edge=edge, edge_power=power, edge_from=start)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    out = nodes['Material Output']
    solid_ = out.inputs['Surface'].links[0].from_socket
    facing = nodes.new('ShaderNodeLayerWeight')
    facing.inputs['Blend'].default_value = 0.5
    ramp = nodes.new('ShaderNodeMapRange')
    ramp.interpolation_type = 'SMOOTHERSTEP'
    ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = start * 0.6, 0.95
    ramp.inputs['To Min'].default_value, ramp.inputs['To Max'].default_value = middle, rim
    links.new(facing.outputs['Facing'], ramp.inputs['Value'])
    clear = nodes.new('ShaderNodeBsdfTransparent')
    mix = nodes.new('ShaderNodeMixShader')
    links.new(ramp.outputs[0], mix.inputs[0])
    links.new(clear.outputs[0], mix.inputs[1])
    links.new(solid_, mix.inputs[2])
    links.new(mix.outputs[0], out.inputs['Surface'])
    return mat


def turned(thing, x=0.0, y=0.0, z=0.0):
    thing.rotation_euler = (x, y, z)
    return thing


def flake(r, y, mat, root):
    """A snowflake of six twigs, facing the camera."""
    lines = []
    for k in range(6):
        a = TAU * k / 6 + TAU / 12
        c, s = math.cos(a), math.sin(a)
        lines.append([(0, y, 0), (c * r, y, s * r)])
        for t in (0.45, 0.72):
            for side in (-1, 1):
                b = a + side * 0.9
                lines.append([(c * r * t, y, s * r * t), (c * r * t + math.cos(b) * r * 0.28, y, s * r * t + math.sin(b) * r * 0.28)])
    return tube('flake', lines, 0.045, mat, root)


def ice():
    root = empty('ice')
    cube = stuff('ice', '#7fdcff', rough=0.07, coat=1.0, edge='#ffffff', edge_power=1.6, edge_from=0.45, second=('#1a9cf0', 0.6, -0.8), glow=0.45, glow_color='#22b4ff')
    turned(solid('cube', lambda w: slab_mesh(w, 0.6, -0.6, 0.6, -0.6, 0.6, 0.16), cube, root), 0.42, 0.0, 0.5)
    flake(0.36, -1.1, lamp_stuff('flake', '#ffffff', 1.6), root)
    solid('glint', lambda w: ball(w, (-0.42, -1.0, 0.62), (0.13, 0.05, 0.08), 0.5), paint('spark'), root)
    return root


def bubble():
    root = empty('bubbles')
    film = glassy('film', '#58d8ff', '#ff9cf4', 0.34, 1.0, 1.5, 0.4)
    for x, z, r, y in ((-0.14, -0.12, 0.6, 0), (0.5, 0.42, 0.3, -0.3), (0.44, -0.5, 0.22, -0.5), (-0.62, 0.52, 0.19, -0.3)):
        solid('bubble', lambda w: ball(w, (x, y, z), (r, r, r), rings=36), film, root)
        solid('glint', lambda w: ball(w, (x - r * 0.42, y - r, z + r * 0.46), (r * 0.2, 0.04, r * 0.12), -0.7), paint('spark'), root)
        tube('shine', [[(x + math.cos(a) * r * 0.74, y - r, z + math.sin(a) * r * 0.74) for a in [-0.2 - k * 0.09 for k in range(12)]]], r * 0.05, paint('spark'), root, thin=lambda t: 0.3 + math.sin(math.pi * t))
    return root


def magnet():
    """A horseshoe with its poles up."""
    root = empty('magnet')
    body = stuff('magnet', '#12b8f4', rough=0.18, coat=0.9, edge='#c8fbff', edge_power=1.6, edge_from=0.45, second=('#1460e0', 0.3, -0.8), glow=0.3, glow_color='#10a0ff')
    tips = stuff('poles', '#f4f8ff', rough=0.15, coat=0.8, metal=0.3, edge='#ffffff', edge_power=1.0, edge_from=0.5, glow=0.3, glow_color='#cfe4ff')
    bow = [(-0.46, 0, 0.3)] + [(math.cos(a) * 0.46, 0, math.sin(a) * 0.52 - 0.14) for a in [math.pi + math.pi * k / 24 for k in range(25)]] + [(0.46, 0, 0.3)]
    tube('bow', [bow], 0.25, body, root, fine=12)
    for s in (-1, 1):
        solid('pole', lambda w: slab_mesh(w, 0.255, -0.255, 0.255, 0.26, 0.7, 0.07), tips, root).location = (s * 0.46, 0, 0)
    tube('shine', [[(math.cos(a) * 0.56, -0.24, math.sin(a) * 0.6 - 0.14) for a in [math.pi + 0.35 + 0.05 * k for k in range(16)]]], 0.035, paint('spark'), root, thin=lambda t: 0.3 + math.sin(math.pi * t))
    return root


def wasabi():
    """Green fire with a temper of its own, on a leaf."""
    root = empty('wasabi')
    paste = stuff('wasabi', '#c8ff3a', rough=0.25, coat=0.7, edge='#f6ffc0', edge_power=1.6, edge_from=0.5, second=('#1fb832', 0.55, -0.75), glow=0.5, glow_color='#6af01a')

    def flame(w):
        ball(w, (0, 0, -0.2), (0.6, 0.5, 0.5), rings=24)
        for foot, tip, fat, bend in (((0.0, 0, 0.0), (0.12, 0, 0.98), 0.42, (-0.16, 0, 0)), ((-0.3, 0, -0.1), (-0.62, 0, 0.56), 0.27, (-0.1, 0, 0)), ((0.32, 0, -0.1), (0.66, 0, 0.44), 0.26, (0.1, 0, 0))):
            horn(w, foot, tip, fat, 0.03, 0.8, count=26, bend=bend)
    blob('flame', flame, paste, root, 0.032, 4)
    front = skin_of(root.children[0])
    for s in (-1, 1):
        solid('eye', lambda w: ball(w, (s * 0.21, front(s * 0.21, -0.12) - 0.02, -0.12), (0.17, 0.1, 0.18), rings=18), paint('white'), root)
        solid('pupil', lambda w: ball(w, (s * 0.17, front(s * 0.2, -0.14) - 0.13, -0.14), (0.08, 0.04, 0.09), rings=12), paint('ink'), root)
        solid('spark', lambda w: ball(w, (s * 0.17 + 0.03, front(s * 0.2, -0.14) - 0.17, -0.1), (0.026, 0.02, 0.026), rings=8), paint('spark'), root)
        tube('brow', [[(s * 0.42, front(s * 0.4, 0.14) - 0.12, 0.15), (s * 0.06, front(s * 0.06, 0.03) - 0.12, 0.0)]], 0.055, stuff('brow green', '#0b5a1c', rough=0.4), root)
    tube('grin', [[(x, front(x, -0.42) - 0.06, -0.43 + 0.05 * math.cos(x * 9)) for x in [k * 0.05 - 0.2 for k in range(9)]]], 0.04, paint('ink'), root)
    leaf = stuff('leaf', '#0e7a4a', rough=0.45, coat=0.4, edge='#5dffb0', edge_power=1.2, edge_from=0.55)
    solid('leaf', lambda w: ball(w, (0, 0.2, -0.7), (0.84, 0.6, 0.12)), leaf, root)
    return root


def rocket():
    """A small rocket for a paw, on its way up and to the left."""
    root = empty('rocket')
    body = stuff('hull', '#e8fbff', rough=0.18, coat=0.9, edge='#ffffff', edge_power=1.6, edge_from=0.5, second=('#6fc6ff', 0.5, -0.8), glow=0.25, glow_color='#a8e4ff')
    trim = stuff('trim', '#12b0f4', rough=0.2, coat=0.9, edge='#c8fbff', edge_power=1.6, edge_from=0.45, second=('#1460e0', 0.2, -0.8), glow=0.35, glow_color='#10a0ff')
    fire = lamp_stuff('fire', '#ffb428', 2.2)
    core = lamp_stuff('core', '#fff2b0', 2.6)
    tilt = empty('tilt'); tilt.parent = root; tilt.rotation_euler = (0, -0.62, 0)

    def hull(w):
        for k in range(26):
            t = k / 25
            r = 0.36 * math.sin(math.pi * (0.16 + 0.74 * t)) ** 0.7
            ball(w, (0, 0, -0.42 + t * 1.16), (r, r, 0.09), rings=16)
    blob('hull', hull, body, tilt, 0.03, 3)
    solid('nose', lambda w: horn(w, (0, 0, 0.52), (0, 0, 0.98), 0.25, 0.03, 0.7, count=16), trim, tilt)
    for s in (-1, 1):
        solid('fin', lambda w: horn(w, (s * 0.24, 0, -0.2), (s * 0.66, 0, -0.66), 0.2, 0.06, 0.6, count=14, bend=(s * 0.08, 0, 0.1)), trim, tilt)
    solid('fin', lambda w: horn(w, (0, -0.3, -0.24), (0, -0.52, -0.62), 0.14, 0.05, 0.6, count=12), trim, tilt)
    solid('window', lambda w: ball(w, (0, -0.3, 0.2), (0.2, 0.12, 0.2), rings=24), trim, tilt)
    solid('glass', lambda w: ball(w, (0, -0.37, 0.2), (0.135, 0.09, 0.135), rings=24), stuff('glass', '#0a2a7a', rough=0.04, coat=1.0, edge='#6ae4ff', edge_power=1.4, edge_from=0.4), tilt)
    solid('glint', lambda w: ball(w, (-0.05, -0.46, 0.26), (0.045, 0.02, 0.03)), paint('spark'), tilt)
    solid('flame', lambda w: horn(w, (0, 0, -0.46), (0, 0, -1.12), 0.24, 0.02, 0.9, count=18), fire, tilt)
    solid('heart of the flame', lambda w: horn(w, (0, -0.16, -0.46), (0, -0.16, -0.84), 0.13, 0.02, 0.9, count=14), core, tilt)
    return root


def lucky():
    """The lucky cat of the vault, small enough to steal, its paw in the air."""
    root = empty('lucky')
    gold = stuff('new gold', '#ffd83c', rough=0.2, coat=0.9, edge='#fffbd0', edge_power=1.8, edge_from=0.45, second=('#ff9a10', 0.2, -1.4), glow=0.5, glow_color='#ffb41a')
    for part, place, lean in ((levels.lucky_cat(gold), (-0.06, 0, 0.1), 0.0), (levels.lucky_paw(gold), (0.4, 0.05, 0.02), 0.16)):
        part.parent = root
        part.scale = (0.74,) * 3
        part.location = place
        part.rotation_euler = (0, lean, 0)
    return root


def ice_block():
    """What a frozen snapper sits in: the fish shows through."""
    root = empty('ice block')
    turned(solid('block', lambda w: slab_mesh(w, 1.72, -1.6, 1.6, -1.62, 1.62, 0.34), glassy('block', '#7fdcff', '#ffffff', 0.4, 1.0, 1.0, 0.3), root), 0.16, 0.0, 0.2)
    shine_ = paint('spark')
    tube('shine', [[(-1.36, -3, 0.5), (-1.32, -3, 1.05), (-1.1, -3, 1.3), (-0.6, -3, 1.36)]], 0.075, shine_, root, thin=lambda t: 0.4 + math.sin(math.pi * t))
    tube('scratch', [[(0.9, -3, -1.0), (1.24, -3, -0.62)], [(0.72, -3, -1.2), (1.3, -3, -0.98)]], 0.035, shine_, root)
    return root


def fried():
    """A snapper after the wasabi: golden batter, eyes gone out, a slice of lemon."""
    root = empty('fried')
    batter = stuff('batter', '#ffb021', rough=0.42, coat=0.35, edge='#fff0a8', edge_power=1.6, edge_from=0.5, second=('#d8660c', 0.4, -1.7), glow=0.28, glow_color='#ff9a10')
    dice = random.Random(4)

    def fish(w):
        ball(w, (0, 0, 0), (1.74, 1.4, 1.5), rings=32)
        for k in range(230):  # crumbs
            a, b = dice.uniform(0, TAU), math.acos(dice.uniform(-1, 1))
            r = dice.uniform(0.09, 0.2)
            ball(w, (math.cos(a) * math.sin(b) * 1.76, math.sin(a) * math.sin(b) * 1.42, math.cos(b) * 1.52), (r, r, r), rings=7)
        for foot, tip in (((-0.5, 0, 1.2), (-0.74, 0, 1.95)), ((0, 0, 1.3), (0, 0, 2.2)), ((0.5, 0, 1.2), (0.74, 0, 1.95))):
            horn(w, foot, tip, 0.4, 0.14, 0.5)
        for s in (-1, 1):
            horn(w, (s * 1.4, 0, 0.0), (s * 2.3, 0, 0.5), 0.42, 0.14, 0.4)
            horn(w, (s * 1.4, 0, -0.3), (s * 2.34, 0, -0.3), 0.4, 0.14, 0.4)
            horn(w, (s * 0.5, 0, -1.3), (s * 0.9, -0.1, -1.8), 0.34, 0.14, 0.5)
    blob('fish', fish, batter, root, 0.045, 3)
    front = skin_of(root.children[0])
    ink = paint('ink')
    lines = []
    for s in (-1, 1):
        for way in (-1, 1):
            lines.append([(s * 0.62 + t * 0.26, front(s * 0.62 + t * 0.26, 0.52 + t * way * 0.26) - 0.08, 0.52 + t * way * 0.26) for t in (-1, -0.5, 0, 0.5, 1)])
    tube('eyes', lines, 0.1, ink, root)
    tube('mouth', [[(x, front(x, -0.38 + 0.1 * math.sin(x * 7)) - 0.08, -0.38 + 0.1 * math.sin(x * 7)) for x in [k * 0.1 - 0.7 for k in range(15)]]], 0.085, ink, root)
    solid('tongue', lambda w: ball(w, (0.42, front(0.42, -0.62) - 0.05, -0.62), (0.22, 0.12, 0.27)), paint('pink'), root)
    lemon = stuff('lemon', '#fff04a', rough=0.3, coat=0.7, glow=0.3, glow_color='#ffe000')
    tube('peel', [[(-0.95 + math.cos(a) * 0.5, -1.5, 1.12 + math.sin(a) * 0.5) for a in [TAU * k / 32 for k in range(33)]]], 0.09, lemon, root)
    solid('slice', lambda w: ball(w, (-0.95, -1.45, 1.12), (0.48, 0.08, 0.48)), stuff('slice', '#fffbc0', rough=0.4, coat=0.5, glow=0.3), root)
    tube('parts', [[(-0.95, -1.56, 1.12), (-0.95 + math.cos(a) * 0.4, -1.56, 1.12 + math.sin(a) * 0.4)] for a in [TAU * k / 6 for k in range(6)]], 0.03, lemon, root)
    return root
