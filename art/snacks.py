"""What the other floors put on their belts. All of it is gold, cream or seaweed: food never wears the red of what bites."""
import random

from paints import *
from sushi import grains_over, slab_mesh


def disc(clay, r0, r1, low, high, soft=0.06, x=0.0):
    """A round slice lying flat, r0 wide below and r1 above."""
    w = clay.piece()
    bmesh.ops.create_cone(w, cap_ends=True, segments=96, radius1=r0, radius2=r1, depth=high - low)
    bmesh.ops.transform(w, matrix=Matrix.Translation((x, 0, (low + high) / 2)), verts=w.verts[:])
    bmesh.ops.bevel(w, geom=[e for e in w.edges if abs(e.calc_face_angle(0)) > 1], offset=soft, segments=6, profile=0.5, affect='EDGES')


def crumbs(w, dice, p, r, count, size):
    """What makes a fried coat crackle: little lumps all over it."""
    for _ in range(count):
        a, b = dice.random() * TAU, dice.uniform(-0.2, 1)
        s = size * dice.uniform(0.6, 1.3)
        ball(w, (p[0] + math.cos(a) * r * 0.92, p[1] - b * r * 0.8, p[2] + math.sin(a) * r * 0.92), (s, s, s), rings=6)


def tempura():
    """A prawn in a crackling coat, asleep on its rice with its tail in the air."""
    root, dice = empty('tempura'), random.Random(5)
    blob('bed', lambda w: slab_mesh(w, 0.5, -0.26, 0.34, -0.52, -0.12, 0.16), paint('rice'), root, 0.03, 3)
    grains_over(root, [(dice.uniform(-0.46, 0.46), -0.27 - 0.03 * dice.random(), dice.uniform(-0.48, -0.2)) for _ in range(60)], dice, size=0.62)
    spine = smooth_line([(-0.6, -0.1, -0.1), (-0.32, -0.18, 0.08), (0.08, -0.2, 0.14), (0.44, -0.14, 0.3)], steps=7)

    def coat(w):
        for i, p in enumerate(spine):
            r = 0.27 - 0.1 * (i / (len(spine) - 1)) ** 1.5
            ball(w, p, (r, r, r), rings=12)
            crumbs(w, dice, p, r, 6, 0.06)
    blob('coat', coat, paint('crust'), root, 0.024, 2)
    solid('tail', lambda w: (horn(w, (0.44, -0.14, 0.3), (0.6, -0.12, 0.64), 0.06, 0.13, 0.4, 16), horn(w, (0.44, -0.14, 0.3), (0.78, -0.12, 0.46), 0.06, 0.13, 0.4, 16)), paint('ember'), root)
    root.rotation_euler = (0.18, 0, 0)
    return root


def clam():
    """A shell that forgot to shut, and what it was hiding."""
    root = empty('clam')
    ribs = [math.radians(d) for d in range(-66, 67, 22)]
    blob('lid', lambda w: [horn(w, (0, 0.2, -0.22), (math.sin(a) * 0.62, 0.12, -0.2 + math.cos(a) * 0.76), 0.07, 0.135, 0.6, 16) for a in ribs], paint('shell'), root, 0.022, 2)
    blob('bowl', lambda w: (ball(w, (0, -0.02, -0.38), (0.62, 0.4, 0.2)), [horn(w, (0, 0.1, -0.44), (math.sin(a) * 0.58, -0.3 - 0.08 * math.cos(a), -0.36), 0.08, 0.1, 0.8, 12) for a in ribs]), paint('shell'), root, 0.024, 2)
    solid('bed', lambda w: ball(w, (0, -0.12, -0.24), (0.5, 0.3, 0.12)), paint('custard'), root)
    solid('pearl', lambda w: ball(w, (0, -0.26, -0.02), (0.25, 0.25, 0.25), rings=40), paint('gold'), root)
    solid('spark', lambda w: ball(w, (-0.09, -0.48, 0.09), (0.06, 0.03, 0.045), 0.6), paint('spark'), root)
    root.rotation_euler = (0.1, 0, 0.05)
    return root


def pudding():
    """The one she keeps beside her bed."""
    root = empty('pudding')
    solid('body', lambda w: disc(w, 0.6, 0.43, -0.5, 0.3, 0.09), paint('custard'), root)

    def sauce(w):
        disc(w, 0.44, 0.42, 0.24, 0.38, 0.06)
        for d, far in ((-150, 0.34), (-118, 0.16), (-88, 0.42), (-60, 0.2), (-30, 0.36), (30, 0.2), (150, 0.2)):
            a = math.radians(d)
            horn(w, (math.cos(a) * 0.41, math.sin(a) * 0.41, 0.3), (math.cos(a) * (0.44 + far * 0.2), math.sin(a) * (0.44 + far * 0.2), 0.3 - far), 0.07, 0.075, 0.8, 12)
    blob('sauce', sauce, paint('caramel'), root, 0.02, 3)
    solid('cream', lambda w: (ball(w, (0, -0.02, 0.44), (0.2, 0.2, 0.1)), ball(w, (0.01, -0.02, 0.54), (0.12, 0.12, 0.09)), ball(w, (0.02, -0.02, 0.62), (0.05, 0.05, 0.07))), paint('rice'), root)
    root.rotation_euler = (0.36, 0, 0)
    return root


def riceball():
    """A triangle for the small hours, toasted: a white one would be lost among the teeth of Mama."""
    root, dice = empty('riceball'), random.Random(8)
    corners = [(0, 0.4), (-0.4, -0.3), (0.4, -0.3)]

    def body(w):
        for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
            for k in range(9):
                ball(w, (ax + (bx - ax) * k / 9, 0, az + (bz - az) * k / 9), (0.23, 0.24, 0.23), rings=12)
        ball(w, (0, 0, -0.06), (0.36, 0.25, 0.36))
    blob('body', body, paint('toasted'), root, 0.03, 5)
    places = []
    while len(places) < 90:
        x, z = dice.uniform(-0.55, 0.55), dice.uniform(-0.45, 0.55)
        if abs(x) < 0.5 - (z + 0.36) * 0.5:
            places.append((x, -0.235 + 0.12 * (abs(x) + abs(z - 0.05)) ** 2.4, z))
    grains_over(root, places, dice, 'toasted grain', size=0.6)
    solid('sheet', lambda w: slab_mesh(w, 0.23, -0.29, 0.29, -0.56, -0.08, 0.05), paint('nori'), root)
    solid('heart', lambda w: [ball(w, (x, -0.24, z), (0.085, 0.07, 0.075), rings=10) for x, z in ((-0.08, 0.2), (0.08, 0.21), (0, 0.32), (0, 0.13))], paint('rice'), root)
    root.rotation_euler = (0.14, 0, -0.08)
    return root


def dango():
    """Three on a stick."""
    root = empty('dango')
    tube('stick', [[(-0.7, 0.02, -0.56), (0.68, 0.02, 0.56)]], 0.042, paint('wood'), root)
    for name, t, mat in (('low', -0.34, 'crust'), ('middle', 0.05, 'rice'), ('high', 0.44, 'gold')):
        solid(name, lambda w, t=t: ball(w, (t, 0, t * 0.81), (0.285, 0.285, 0.27), -0.7, rings=36), paint(mat), root)
    solid('sparks', lambda w: [ball(w, (t - 0.1, -0.255, t * 0.81 + 0.11), (0.055, 0.02, 0.035), 0.7) for t in (-0.34, 0.05, 0.44)], paint('spark'), root)
    return root


def dumpling():
    """Pleated by somebody with time on their hands."""
    root = empty('dumpling')
    steps = [-0.62 + 0.062 * k for k in range(21)]
    tall = lambda x: 0.74 * max(0.03, 1 - (x / 0.68) ** 2) ** 0.55
    foot = -0.4

    def body(w):
        for x in steps:
            h = tall(x)
            ball(w, (x, 0.02, foot + h * 0.42), (0.1, 0.1 + 0.3 * h, h * 0.5), rings=14)
        rim = [(x, 0.0, foot + tall(x) * 0.93) for x in steps]
        for k, p in enumerate(rim):
            r = 0.062 + 0.018 * (k % 3 == 0)
            ball(w, p, (r, r, r), rings=10)
        for x in (-0.45, -0.3, -0.15, 0.0, 0.15, 0.3, 0.45):
            h = tall(x)
            horn(w, (x, -0.06, foot + h * 0.93), (x * 0.8, -0.16 - 0.17 * h, foot + h * 0.52), 0.06, 0.028, 1, 12)
    blob('body', body, paint('wrap'), root, 0.018, 3)
    blob('crisp', lambda w: [ball(w, (x, 0.0, foot), (0.12, 0.1 + 0.3 * tall(x), 0.1), rings=12) for x in steps], paint('crust'), root, 0.026, 3)
    root.rotation_euler = (0.16, 0, -0.12)
    return root


def drumstick():
    """Lunch for whoever keeps the belts running."""
    root, dice = empty('drumstick'), random.Random(3)
    solid('bone', lambda w: (horn(w, (-0.1, 0, -0.14), (-0.52, 0, -0.46), 0.1, 0.075, 1, 14), ball(w, (-0.64, 0, -0.44), (0.125, 0.12, 0.115)), ball(w, (-0.5, 0, -0.59), (0.125, 0.12, 0.115))), paint('rice'), root)

    def meat(w):
        horn(w, (0.2, 0, 0.14), (-0.24, 0, -0.24), 0.44, 0.15, 0.86, 14)
        for t in range(7):
            f = t / 6
            crumbs(w, dice, (0.2 - 0.4 * f, 0, 0.14 - 0.36 * f), 0.43 - 0.27 * f, 9, 0.05)
    blob('meat', meat, paint('crust'), root, 0.024, 3)
    solid('shine', lambda w: ball(w, (0.04, -0.4, 0.34), (0.12, 0.03, 0.05), -0.5), paint('spark'), root)
    return root


def pancakes():
    """Three high, with butter."""
    root = empty('pancakes')
    for k, (low, r, x) in enumerate(((-0.5, 0.6, 0.0), (-0.24, 0.58, 0.03), (0.02, 0.55, -0.02))):
        solid(f'cake{k}', lambda w, low=low, r=r, x=x: disc(w, r, r, low, low + 0.23, 0.1, x), paint('dough'), root)
        solid(f'top{k}', lambda w, low=low, r=r, x=x: disc(w, r * 0.965, r * 0.9, low + 0.16, low + 0.25, 0.04, x), paint('crust'), root)

    def sauce(w):
        ball(w, (-0.02, -0.04, 0.27), (0.36, 0.36, 0.05))
        for d, far in ((-128, 0.44), (-96, 0.26), (-64, 0.52), (-34, 0.24)):
            a = math.radians(d)
            horn(w, (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.27), (math.cos(a) * 0.55, math.sin(a) * 0.55, 0.22), 0.06, 0.07, 0.8, 10)
            horn(w, (math.cos(a) * 0.55, math.sin(a) * 0.55, 0.22), (math.cos(a) * 0.62, math.sin(a) * 0.62, 0.22 - far), 0.07, 0.075, 0.8, 12)
    blob('sauce', sauce, paint('caramel'), root, 0.02, 3)
    solid('butter', lambda w: slab_mesh(w, 0.15, -0.2, 0.08, 0.29, 0.42, 0.04), paint('custard'), root)
    root.rotation_euler = (0.42, 0, 0)
    return root


def croissant():
    """The moon, as far as the cat is concerned."""
    root = empty('croissant')

    def rolls(w):
        count = 150
        for k in range(count + 1):
            t = k / count
            a = math.radians(206 - 232 * t)
            step = t * 9 % 1
            fat = (0.055 + 0.265 * math.sin(math.pi * t) ** 1.15) * (0.8 + 0.2 * (step if t < 0.5 else 1 - step) ** 0.7)
            ball(w, (math.cos(a) * 0.42, 0, -0.2 + math.sin(a) * 0.42), (fat, fat * 0.95, fat), rings=16)
    blob('rolls', rolls, paint('crust'), root, 0.016, 2)
    solid('shine', lambda w: [ball(w, (math.cos(a) * 0.5, -0.27, -0.2 + math.sin(a) * 0.5), (0.075, 0.02, 0.03), 1.3 - a) for a in (1.35, 1.95)], paint('spark'), root)
    root.rotation_euler = (0.05, -0.3, 0)
    return root
