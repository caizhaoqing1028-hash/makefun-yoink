"""What it is all about. Gold is money: the more gold in a picture, the more it pays."""
import random

from paints import *


def slab_mesh(clay, half, y0, y1, z0, z1, round_=0.18):
    w = clay.piece()
    made = bmesh.ops.create_cube(w, size=1.0)
    bmesh.ops.transform(w, matrix=Matrix.Translation((0, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((half * 2, y1 - y0, z1 - z0, 1)), verts=made['verts'])
    bmesh.ops.bevel(w, geom=w.verts[:] + w.edges[:], offset=round_, segments=8, profile=0.5, affect='EDGES')


def drum(clay, r, front, back, soft=0.12):
    w = clay.piece()
    bmesh.ops.create_cone(w, cap_ends=True, segments=96, radius1=r, radius2=r, depth=back - front)
    bmesh.ops.transform(w, matrix=Matrix.Translation((0, (front + back) / 2, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), verts=w.verts[:])
    bmesh.ops.bevel(w, geom=[e for e in w.edges if abs(e.calc_face_angle(0)) > 1], offset=soft, segments=5, profile=0.5, affect='EDGES')


def grains_over(root, places, dice, mat='rice', size=1.0):
    def build(w):
        for p in places:
            ball(w, p, (0.115 * size, 0.075 * size, 0.064 * size), dice.random() * TAU, rings=5)
    return solid('grains', build, paint(mat), root)


def egg(gold=False):
    """Sweet egg on rice with a belt of seaweed, seen a little from above."""
    root = empty('egg')
    top, belt_ = ('treasure', 'treasure') if gold else ('gold', 'nori')
    dice = random.Random(2)
    blob('bed', lambda w: slab_mesh(w, 0.5, -0.3, 0.34, -0.36, 0.06, 0.16), paint('rice'), root, 0.03, 3)
    grains_over(root, [(dice.uniform(-0.48, 0.48), -0.3 - 0.03 * dice.random(), dice.uniform(-0.32, -0.02)) for _ in range(70)], dice, size=0.62)
    solid('slab', lambda w: slab_mesh(w, 0.6, -0.42, 0.42, -0.03, 0.36, 0.13), paint(top), root)
    solid('belt', lambda w: slab_mesh(w, 0.12, -0.46, 0.46, -0.4, 0.4, 0.035), paint(belt_), root)
    root.rotation_euler = (0.3, 0, 0)
    return root


def roll():
    """A fat roll, end on, with a golden middle."""
    root = empty('roll')
    dice = random.Random(4)
    solid('nori', lambda w: drum(w, 0.56, -0.28, 0.34, 0.06), paint('nori'), root)
    solid('bed', lambda w: drum(w, 0.485, -0.31, 0.2, 0.05), paint('rice'), root)
    places = []
    for i in range(110):
        a, r = i * 2.39996, math.sqrt((i + 0.5) / 110) * 0.46
        if r > 0.22:
            places.append((math.cos(a) * r, -0.31 - dice.random() * 0.025, math.sin(a) * r))
    grains_over(root, places, dice, size=0.55)
    solid('yolk', lambda w: ball(w, (0, -0.28, 0), (0.24, 0.16, 0.24)), paint('gold'), root)
    root.rotation_euler = (0.1, 0, -0.16)
    return root


def corn():
    """A seaweed boat heaped with corn."""
    root = empty('corn')
    dice = random.Random(9)

    def hull(clay):
        w = clay.piece()
        made = bmesh.ops.create_uvsphere(w, u_segments=64, v_segments=24, radius=1)
        bmesh.ops.transform(w, matrix=Matrix.Translation((0, 0, -0.08)) @ Matrix.Diagonal((0.6, 0.42, 0.34, 1)), verts=made['verts'])
        for v in w.verts:
            v.co.z = max(-0.36, min(0.14, v.co.z * 1.4))
    solid('boat', hull, paint('nori'), root)
    def heap(w):
        for i in range(46):
            a, r = i * 2.39996, math.sqrt((i + 0.5) / 46)
            ball(w, (math.cos(a) * r * 0.47, math.sin(a) * r * 0.3 - 0.06, 0.13 + 0.2 * (1 - r * r) + dice.uniform(-0.02, 0.03)), (0.098, 0.09, 0.082), dice.uniform(-0.6, 0.6), rings=8)
    solid('corn', heap, paint('gold'), root)
    root.rotation_euler = (0.42, 0, 0)
    return root


def plate():
    root = empty('plate')
    solid('plate', lambda w: ball(w, (0, 0.2, 0), (0.7, 0.2, 0.7), rings=40), paint('plate'), root)
    tube('ring', [[(math.cos(a) * 0.52, 0.06, math.sin(a) * 0.52) for a in [TAU * k / 64 for k in range(65)]]], 0.028, paint('stripe'), root)
    return root


def big_roll():
    """The O of the title: the same roll, big enough to steal."""
    root = empty('big roll')
    dice = random.Random(4)
    solid('nori', lambda w: drum(w, 1.2, -0.5, 0.6), paint('nori'), root)
    solid('bed', lambda w: drum(w, 1.04, -0.56, 0.4, 0.1), paint('rice'), root)
    places = []
    for i in range(330):
        a, r = i * 2.39996, math.sqrt((i + 0.5) / 330) * 1.0
        if r > 0.5:
            places.append((math.cos(a) * r, -0.57 - dice.random() * 0.05, math.sin(a) * r))
    grains_over(root, places, dice, size=0.95)
    solid('yolk', lambda w: ball(w, (0, -0.5, 0), (0.52, 0.34, 0.52), rings=36), paint('gold'), root)
    root.rotation_euler = (0.1, 0, -0.2)
    return root
