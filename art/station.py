"""For the last picture."""
from paints import *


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
