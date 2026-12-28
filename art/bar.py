"""The sushi bar at night: only cold, deep colours, so that red and gold are always the brightest things on the screen."""
import random

from paints import *
from sushi import slab_mesh


def belt_tile():
    """Two links of a belt, 148 wide and 96 high, that repeat for ever. An arrow in the middle shows which way it runs."""
    root = empty('belt')
    slate = stuff('slate', '#1a1668', rough=0.4, coat=0.4, edge='#5f6bff', edge_power=0.35, edge_from=0.6)
    deep = stuff('deep', '#0b0638', rough=0.8, coat=0.0)
    solid('under', lambda w: slab_mesh(w, 0.9, 0.3, 0.5, -1.4, 1.4, 0.02), deep, root)
    for k in range(-3, 4):
        solid('link', lambda w: slab_mesh(w, 0.655, -0.1, 0.25, k * 0.48 - 0.205, k * 0.48 + 0.205, 0.075), slate, root)
    return root


def arrow():
    root = empty('arrow')
    tube('arrow', [smooth_line([(-0.3, 0, 0.15), (0, 0, -0.15), (0.3, 0, 0.15)], steps=1)], 0.055, lamp_stuff('arrow', '#8a9aff', 1.6), root)
    return root


def wall():
    """Behind the cat: dark boards, a glow, bottles on a shelf far out of focus."""
    root = empty('wall')
    board = stuff('board', '#1c1270', rough=0.5, coat=0.25)
    for k in range(-4, 5):
        solid('board', lambda w: slab_mesh(w, 0.355, 0, 0.3, -5, 5, 0.05), board, root).location = (k * 0.76, 1.4, 0)
    shelf = stuff('shelf', '#2c1d9c', rough=0.3, coat=0.6)
    solid('shelf', lambda w: slab_mesh(w, 3.2, -0.6, 0.2, 0.78, 0.94, 0.05), shelf, root).location = (0, 1.4, 0)
    dice = random.Random(3)
    tints = ('#3a6bff', '#7a4bff', '#27b6e8', '#4f3fe0', '#9a5bff')
    x = -2.7
    while x < 2.7:
        high, fat = dice.uniform(0.55, 1.15), dice.uniform(0.13, 0.2)
        glass = stuff('glass', dice.choice(tints), rough=0.1, coat=1.0, glow=0.28)
        solid('bottle', lambda w: (ball(w, (x, 0.9, 0.94 + high * 0.3), (fat, fat, high * 0.36)), horn(w, (x, 0.9, 0.94 + high * 0.5), (x, 0.9, 0.94 + high), fat * 0.62, fat * 0.34)), glass, root)
        x += fat * 2 + dice.uniform(0.12, 0.3)
    return root


def counter():
    """Black lacquer that has the whole street in it."""
    root = empty('counter')
    top = stuff('top', '#140c58', rough=0.16, coat=1.0, edge='#8fa0ff', edge_power=0.8, edge_from=0.6)
    solid('board', lambda w: slab_mesh(w, 6.9, -1.0, 0.4, -0.75, -0.02, 0.12), top, root)
    tube('light', [[(-7, -1.02, -0.05), (7, -1.02, -0.05)]], 0.028, lamp_stuff('counter light', '#a9b8ff', 3), root)
    return root


def no_cats():
    """A neon sign: no cats. Our hero has not read it."""
    root = empty('no cats')
    ring = [(math.cos(a) * 0.86, 0, math.sin(a) * 0.86) for a in [TAU * k / 72 for k in range(73)]]
    pinkish = lamp_stuff('sign ring', '#ff4fd8', 1.6)
    tube('ring', [ring], 0.06, pinkish, root)
    tube('slash', [[(-0.61, -0.08, 0.61), (0.61, -0.08, -0.61)]], 0.06, pinkish, root)
    cat = smooth_line([(-0.42, 0, -0.18), (-0.46, 0, 0.14), (-0.44, 0, 0.5), (-0.2, 0, 0.28), (0, 0, 0.25), (0.2, 0, 0.28), (0.44, 0, 0.5), (0.46, 0, 0.14), (0.42, 0, -0.18), (0.2, 0, -0.44), (-0.2, 0, -0.44)], True, 8)
    tube('cat', [cat + [cat[0]]], 0.042, lamp_stuff('sign cat', '#8fe9ff', 1.7), root)
    for s in (-1, 1):
        solid('eye', lambda w: ball(w, (s * 0.17, 0, 0.02), (0.055, 0.05, 0.085)), lamp_stuff('sign eye', '#8fe9ff', 1.7), root)
    return root
