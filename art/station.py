"""For the last picture: the police photograph."""
from paints import *
from sushi import slab_mesh


def slate():
    """The board a suspect holds up."""
    root = empty('slate')
    solid('frame', lambda w: slab_mesh(w, 1.95, -0.02, 0.2, -0.82, 0.82, 0.09), stuff('frame', '#e8ecff', rough=0.3, coat=0.6, glow=0.3), root)
    solid('board', lambda w: slab_mesh(w, 1.8, -0.08, 0.1, -0.67, 0.67, 0.04), stuff('board black', '#0d0a2c', rough=0.5, coat=0.3), root)
    return root


def cap():
    """Whoever makes the arrest gets to wear it."""
    root = empty('cap')
    blue = stuff('cap blue', '#2438d8', rough=0.42, coat=0.35, edge='#8fa8ff', edge_power=1.4, edge_from=0.55)

    def crown(w):
        ball(w, (0, 0, 0.62), (1.12, 0.8, 0.36))
        ball(w, (0, -0.1, 0.72), (1.18, 0.82, 0.3))
        ball(w, (0, 0, 0.36), (0.86, 0.68, 0.36))
    blob('crown', crown, blue, root, 0.04, 6)
    solid('band', lambda w: ball(w, (0, 0, 0.22), (0.9, 0.72, 0.17)), paint('ink'), root)
    solid('peak', lambda w: ball(w, (0, -0.5, 0.04), (0.82, 0.5, 0.1)), paint('ink'), root)
    pts = []
    for k in range(10):
        a, r = math.pi / 2 + k * math.pi / 5, 0.27 if k % 2 == 0 else 0.13
        pts.append((math.cos(a) * r, math.sin(a) * r + 0.6))
    patch('badge', pts, lambda x, z, miss=0: -0.86, paint('gold'), 0.03, 0.08, parent=root, dome=0.05)
    return root


def shades():
    """Got away with it."""
    root = empty('shades')
    glass = stuff('dark glass', '#0a0626', rough=0.05, coat=1.0, edge='#6fe9ff', edge_power=1.6, edge_from=0.5)
    for s in (-1, 1):
        shape = [(s * 0.14, 0.42), (s * 1.0, 0.56), (s * 1.92, 0.42), (s * 1.84, -0.2), (s * 1.3, -0.62), (s * 0.66, -0.54), (s * 0.24, -0.1)]
        patch('lens', [(p.x, p.z) for p in smooth_line([(a, 0, b) for a, b in shape], True, 7)], lambda x, z, miss=0: 0.12 * x * x * 0.5, glass, 0.0, 0.1, parent=root, dome=0.16)
    tube('bridge', [smooth_line([(-0.3, 0, 0.34), (0, -0.1, 0.44), (0.3, 0, 0.34)])], 0.08, paint('ink'), root)
    return root
