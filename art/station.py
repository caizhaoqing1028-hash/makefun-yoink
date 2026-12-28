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
    glass = stuff('dark glass', '#0a0626', rough=0.04, coat=1.0, edge='#6fe9ff', edge_power=1.4, edge_from=0.6)
    frame = stuff('frame black', '#05021a', rough=0.12, coat=1.0, edge='#41f3ff', edge_power=2.2, edge_from=0.6)
    for s in (-1, 1):
        # a row of eggs from corner to corner gives a lens with a clean edge
        def lens(w):
            for i in range(25):
                t = i / 24
                ball(w, (s * (0.32 + t * 1.36), -0.1, 0.0 - 0.08 * math.sin(t * math.pi)), (0.42, 0.2, 0.56 + 0.1 * math.sin(t * math.pi)), rings=14)
        blob('lens', lens, glass, root, 0.03, 6)
        tube('top', [smooth_line([(s * 0.02, -0.12, 0.5), (s * 0.5, -0.16, 0.62), (s * 1.3, -0.14, 0.66), (s * 2.12, 0.1, 0.72)])], 0.13, frame, root)
        solid('shine', lambda w: (ball(w, (s * 1.0 - 0.36, -0.33, 0.24), (0.3, 0.03, 0.09), -0.5), ball(w, (s * 1.0 - 0.02, -0.33, 0.12), (0.12, 0.03, 0.07), -0.5)), paint('spark'), root)
    return root
