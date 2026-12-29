"""What a thief of each rank wears. A hat is modelled on the head it belongs to, and the skull hides what is behind it, so
the game only has to lay the picture over the cat."""
from paints import *

TOP = 1.8  # where a hat that sits between the ears touches the skull


def on_the_head(name, lean=0.1, nod=0.2):
    """The skull itself is not in the picture, but nothing behind it is either. Hats sit a little askew and nod to the guests."""
    skull = solid('skull', lambda w: ball(w, (0, 0, 0), (2.36, 1.73, 1.93), rings=40), paint('ink'))
    skull.is_holdout = True
    hat = empty(name)
    hat.location, hat.rotation_euler = (0, -0.12, TOP), (nod, lean, 0)
    return hat


def cloth(name, color, dark, edge):
    return stuff(name, color, rough=0.45, coat=0.3, edge=edge, edge_power=1.5, edge_from=0.5, second=(dark, 0.55, -0.1), glow=0.22, glow_color=color)


def around(w, r, z, high, deep=0.84, count=1):
    ball(w, (0, 0, z), (r, r * deep, high), rings=28)


def striped(name, color, other, wide, start=0.0):
    """Knitted in rings of two colours, each `wide` high."""
    mat = cloth(name, color, color, '#a8a4ff')
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    place, split = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeSeparateXYZ')
    links.new(place.outputs['Object'], split.inputs[0])
    last = split.outputs[2]
    for what, number in (('ADD', -start), ('DIVIDE', wide * 2), ('FRACT', 0), ('GREATER_THAN', 0.5)):
        step = nodes.new('ShaderNodeMath')
        step.operation = what
        links.new(last, step.inputs[0])
        step.inputs[1].default_value = number
        last = step.outputs[0]
    mix = nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value, mix.inputs[7].default_value = (*rgb(color), 1), (*rgb(other), 1)
    links.new(last, mix.inputs[0])
    for socket in ('Base Color', 'Emission Color'):
        links.new(mix.outputs[2], nodes['Principled BSDF'].inputs[socket])
    return mat


def toque():
    """1, CRUMB THIEF: borrowed from the chef."""
    hat = on_the_head('toque', 0.16)
    white = cloth('linen', '#ffffff', '#b9c4ff', '#ffffff')

    def puff(w):
        for k in range(7):
            a = k * TAU / 7 + 0.3
            ball(w, (math.cos(a) * 0.44, math.sin(a) * 0.36, 0.62), (0.4, 0.36, 0.27))
        ball(w, (0, 0, 0.7), (0.5, 0.44, 0.27))
    blob('puff', puff, white, hat, 0.035, 5)
    solid('band', lambda w: [around(w, 0.62, 0.04 + 0.05 * k, 0.12) for k in range(8)], white, hat)
    solid('ribbon', lambda w: around(w, 0.655, 0.08, 0.07), stuff('ribbon', '#ff4fd0', rough=0.3, coat=0.6, glow=0.6), hat)
    return hat


def propeller():
    """2, SNACK SNATCHER: off the ground at last."""
    hat = on_the_head('propeller', 0.06)
    two = cloth('green felt', '#8dff5a', '#17a34a', '#eaffd8'), cloth('white felt', '#ffffff', '#b9c4ff', '#ffffff')
    for k in range(10):
        a = k * TAU / 10 + 0.31
        foot, tip = (math.cos(a) * 0.62, math.sin(a) * 0.52, 0.06), (math.cos(a) * 0.05, math.sin(a) * 0.05, 0.52)
        solid('wedge', lambda w: horn(w, foot, tip, 0.225, 0.08, 0.9, count=16, bend=(math.cos(a) * 0.1, math.sin(a) * 0.09, 0.1)), two[k % 2], hat)
    solid('brim', lambda w: ball(w, (0, -0.5, 0.0), (0.72, 0.36, 0.07)), two[0], hat)
    solid('stem', lambda w: horn(w, (0, 0, 0.5), (0, 0, 0.84), 0.06, 0.06), paint('ink'), hat)
    wing = stuff('wing', '#ff4fd0', rough=0.2, coat=0.9, edge='#ffe0f8', edge_power=1.4, edge_from=0.5, glow=0.4, glow_color='#ff2fc0')
    for s in (-1, 1):
        solid('wing', lambda w: ball(w, (s * 0.4, 0, 0.84 + s * 0.02), (0.38, 0.12, 0.105), s * 0.1), wing, hat)
    solid('hub', lambda w: ball(w, (0, -0.04, 0.85), (0.11, 0.11, 0.11)), paint('white'), hat)
    return hat


def bandana():
    """3, SUSHI BANDIT."""
    hat = on_the_head('bandana', 0.05, 0.2)
    silk = cloth('silk', '#ff62cc', '#c41a94', '#ffe4f6')
    eggs = ((0, 0, 0.06), (0.98, 0.84, 0.62)), ((0, -0.3, -0.12), (1.06, 0.8, 0.36))

    def front(x, z):
        """Where the cloth is, as seen from the bar."""
        near = [c[1] - r[1] * math.sqrt(max(0.0, 1 - ((x - c[0]) / r[0]) ** 2 - ((z - c[2]) / r[2]) ** 2)) for c, r in eggs]
        return min(near)
    blob('wrap', lambda w: [ball(w, *egg) for egg in eggs], silk, hat, 0.035, 5)
    solid('hem', lambda w: [ball(w, (math.sin(a) * 1.07, -0.3 - 0.82 * math.cos(a), -0.2 + 0.06 * math.cos(a)), (0.1, 0.1, 0.085), rings=10) for a in [k * 0.08 - 1.44 for k in range(37)]], cloth('hem', '#e02aa8', '#a01074', '#ffc4ec'), hat)

    def knot(w):
        ball(w, (1.06, -0.5, 0.06), (0.2, 0.2, 0.21))
        horn(w, (1.1, -0.5, 0.1), (1.6, -0.5, 0.7), 0.1, 0.21, 0.4, count=18, bend=(0.05, 0, -0.05))
        horn(w, (1.1, -0.5, 0.04), (1.8, -0.5, 0.12), 0.1, 0.21, 0.4, count=18, bend=(0, 0, 0.08))
    blob('knot', knot, silk, hat, 0.03, 4)
    for x, z in ((-0.7, 0.12), (-0.42, 0.42), (-0.32, 0.06), (0.0, 0.3), (0.12, 0.0), (0.36, 0.46), (0.48, 0.16), (0.8, 0.12), (-0.04, 0.58)):
        solid('dot', lambda w: ball(w, (x, front(x, z), z), (0.105, 0.05, 0.1), rings=14), paint('white'), hat)
    return hat


def burglar():
    """4, CAT BURGLAR: stripes, pulled well down."""
    hat = on_the_head('burglar', 0.1, 0.14)

    def dome(w):
        ball(w, (0, 0, 0.06), (0.8, 0.68, 0.74))
        ball(w, (0, 0, 0.0), (0.86, 0.72, 0.42))
    blob('dome', dome, striped('stripes', '#1c1856', '#ffffff', 0.15, 0.02), hat, 0.03, 4)
    blob('roll', lambda w: [ball(w, (math.cos(a * TAU / 40) * 0.8, math.sin(a * TAU / 40) * 0.68, -0.04), (0.16, 0.16, 0.14), rings=12) for a in range(40)], cloth('black wool', '#3a34a0', '#14103e', '#a8a4ff'), hat, 0.03, 6)
    blob('pompom', lambda w: [ball(w, (math.cos(a * 2.4) * 0.09, math.sin(a * 1.7) * 0.09, 0.88 + 0.07 * math.sin(a * 2.3)), (0.14, 0.14, 0.14), rings=10) for a in range(9)], cloth('white wool', '#ffffff', '#b9c4ff', '#ffffff'), hat, 0.03, 3)
    return hat


def topper():
    """5, MASTER THIEF: a gentleman."""
    hat = on_the_head('topper', 0.14, 0.34)
    satin = stuff('satin', '#4a3fd6', rough=0.16, coat=1.0, edge='#d6d2ff', edge_power=1.3, edge_from=0.5, second=('#1c1668', 0.8, 0.0), glow=0.16, glow_color='#4a3cff')
    blob('barrel', lambda w: [around(w, 0.56 + 0.1 * abs((k - 14) / 20) ** 2, 0.1 + k * 0.03, 0.07) for k in range(29)], satin, hat, 0.03, 5)
    blob('brim', lambda w: ([around(w, 0.98, 0.1, 0.06, 0.8)], [ball(w, (math.cos(a * TAU / 60) * 0.98, math.sin(a * TAU / 60) * 0.78, 0.13 + 0.06 * math.cos(a * TAU / 30)), (0.085, 0.085, 0.07), rings=10) for a in range(60)]), satin, hat, 0.03, 4)
    solid('band', lambda w: [around(w, 0.6, 0.22 + 0.03 * k, 0.05) for k in range(5)], stuff('band pink', '#ff4fd0', rough=0.25, coat=0.8, glow=0.7), hat)
    return hat


def cowboy():
    """6, MOST WANTED."""
    hat = on_the_head('cowboy', 0.08, 0.42)
    felt = cloth('felt', '#e8a35c', '#8a4a1c', '#ffe6c4')

    def shape(w):
        for s in (-1, 1):
            ball(w, (s * 0.17, 0, 0.46), (0.36, 0.46, 0.38))
        ball(w, (0, 0.05, 0.5), (0.3, 0.44, 0.33))
        ball(w, (0, 0, 0.22), (0.62, 0.52, 0.32))
        for k in range(41):
            x = (k - 20) / 20
            ball(w, (x * 1.3, 0, 0.12 + 0.42 * abs(x) ** 2.4), (0.12, 0.7 * math.sqrt(max(0.06, 1 - x * x * 0.9)), 0.07), rings=14)
    blob('felt', shape, felt, hat, 0.03, 4)
    solid('band', lambda w: [around(w, 0.63, 0.2 + 0.025 * k, 0.045, 0.84) for k in range(4)], paint('ink'), hat)
    pts = []
    for k in range(10):
        a, r = math.pi / 2 + k * math.pi / 5, 0.2 if k % 2 == 0 else 0.095
        pts.append((math.cos(a) * r, math.sin(a) * r + 0.3))
    patch('star', pts, lambda x, z, miss=0: -0.6, paint('gold'), 0.02, 0.06, parent=hat, dome=0.04)
    return hat


def crown():
    """7, SUSHI LEGEND: gold and salmon roe."""
    hat = on_the_head('crown', 0.1, 0.24)
    gold = stuff('crown gold', '#ffd83c', rough=0.18, coat=0.9, edge='#fffbd0', edge_power=1.6, edge_from=0.45, second=('#ff9a10', 0.5, -0.1), glow=0.45, glow_color='#ffb41a')
    roe = stuff('roe', '#ff8a1e', rough=0.05, coat=1.0, edge='#ffe2a0', edge_power=1.2, edge_from=0.4, glow=0.8, glow_color='#ff7a10')
    solid('ring', lambda w: [around(w, 0.76, 0.0 + 0.045 * k, 0.05) for k in range(5)], gold, hat)
    for k in range(9):
        a = k * TAU / 9 - math.pi / 2
        x, y = math.cos(a) * 0.72, math.sin(a) * 0.6
        solid('point', lambda w: horn(w, (x, y, 0.16), (x * 1.16, y * 1.16, 0.68), 0.19, 0.03, 0.7, count=18), gold, hat)
        solid('egg', lambda w: ball(w, (x * 1.18, y * 1.18, 0.74), (0.115, 0.115, 0.115), rings=16), roe, hat)
        solid('stone', lambda w: ball(w, (math.cos(a + 0.35) * 0.77, math.sin(a + 0.35) * 0.66, 0.1), (0.07, 0.07, 0.07), rings=12), roe, hat)
    return hat
