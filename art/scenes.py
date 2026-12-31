"""Every picture in the game: what to build, the frame round it (left, top, right, bottom) and how."""
import cat

HEAD = (-3.4, 3.4, 3.4, -2.3)
MOUTH = (-2.7, -0.1, 2.7, -2.4)
SCENES = {}


def add(name, build, box, **more):
    SCENES[name] = (build, box, more)


for ears in ('up', 'back', 'limp'):
    add(f'cat-head-{ears}', lambda ears=ears: cat.head(ears), HEAD)
for kind in ('smirk', 'teeth', 'greedy', 'happy', 'scream', 'full', 'oh', 'sad'):
    add(f'cat-mouth-{kind}', lambda kind=kind: cat.mouth(kind), MOUTH)
EYE = (-1.3, 1.35, 1.3, -1.35)
add('cat-eye', cat.eye, EYE)
add('cat-pupil', cat.pupil, (-0.7, 0.8, 0.7, -0.8))
add('cat-eye-joy', cat.closed_eye, EYE)
add('cat-eye-dizzy', cat.dizzy_eye, EYE)
add('cat-eye-star', cat.star_eye, EYE)
add('cat-body', cat.body, (-2.8, -0.4, 2.8, -4.6))
add('cat-paw-up', lambda: cat.paw(-0.72), (-1.4, 1.4, 1.4, -1.4))
add('cat-paw-left', lambda: cat.paw(-1.5), (-1.4, 1.4, 1.4, -1.4))
add('cat-arm', cat.arm_piece, (-0.5, 0.5, 0.5, -0.5))
add('cat-grip', cat.hand_on_counter, (-1.1, 0.9, 1.1, -0.9))

import dangers
import letters
import sushi

FISH = (-2.6, 2.7, 2.6, -2.2)
for name, gape in (('0', 0.0), ('1', 0.35), ('2', 0.7), ('3', 1.0)):
    add(f'snapper-{name}', lambda gape=gape: dangers.snapper(gape, part='all' if gape == 0 else 'back'), FISH)
    if gape:
        add(f'snapper-teeth-{name}', lambda gape=gape: dangers.snapper(gape, part='teeth'), FISH)
add('snapper-sulks', lambda: dangers.snapper(0.0, 'sulk'), FISH)
add('bomb', dangers.bomb, (-0.85, 0.95, 0.85, -0.85), scale=1.6)
add('swordfish', dangers.swordfish, (-1.8, 6.4, 1.9, -0.2))
add('swordfish-up', lambda: dangers.swordfish(True), (-1.8, 0.2, 1.9, -6.4))
add('octopus', dangers.octopus, (-1.6, 1.75, 1.6, -1.5))
add('octopus-holds', lambda: dangers.octopus('holds'), (-1.6, 1.75, 1.6, -1.5))
add('octopus-coil', dangers.coil, (-0.5, 0.65, 0.5, -0.65), scale=1.6)
add('chef-knife', dangers.knife, (-3.0, 1.2, 6.4, -1.2))
add('chef', dangers.chef, (-2.1, 2.95, 2.1, -1.5))
add('chef-bare', lambda: dangers.chef(False), (-2.1, 2.0, 2.1, -1.5))

BITE = (-0.85, 0.75, 0.85, -0.75)
add('sushi-egg', sushi.egg, BITE, scale=1.6)
add('sushi-roll', sushi.roll, BITE, scale=1.6)
add('sushi-salmon', sushi.salmon, BITE, scale=1.6)
add('sushi-corn', sushi.corn, BITE, scale=1.6)
add('sushi-gold', lambda: sushi.egg(True), BITE, scale=1.6)
add('sushi-life', sushi.life, BITE, scale=1.6)

import snacks

for name in ('tempura', 'clam', 'pudding', 'riceball', 'dango', 'dumpling', 'drumstick', 'pancakes', 'croissant'):
    add(f'sushi-{name}', getattr(snacks, name), BITE, scale=1.6)
add('plate', sushi.plate, (-0.85, 0.85, 0.85, -0.85))
for letter, name in (('Y', 'y'), ('I', 'i'), ('N', 'n'), ('K', 'k'), ('!', 'bang')):
    add(f'letter-{name}', lambda letter=letter: letters.sushi_letter(letter), (-1.5, 1.6, 1.5, -1.6))
add('letter-o', letters.roll_letter, (-1.5, 1.6, 1.5, -1.6))
for glyph, name in [(d, d) for d in '0123456789'] + [(',', 'comma'), ('+', 'plus'), ('x', 'times')]:
    add(f'gold-{name}', lambda glyph=glyph: letters.gold_glyph(glyph), (-0.75, 0.9, 0.75, -0.95), scale=1.3)
add('key', letters.key, (-1.4, 0.7, 1.4, -0.8))
add('key-wide', lambda: letters.key(4.9), (-2.7, 0.7, 2.7, -0.8))

import bar

add('bar-belt', bar.belt_tile, (-0.74, 0.48, 0.74, -0.48))
add('bar-arrow', bar.arrow, (-0.5, 0.35, 0.5, -0.35))
add('bar-wall', bar.wall, (-2.75, 4.0, 2.75, -4.0), light=9, power=1.6)
add('bar-counter', bar.counter, (-6.4, 0.1, 6.4, -0.6), light=9, power=2.0)

import station

add('shades', station.shades, (-2.35, 1.0, 2.35, -0.9))

import floors
import levels

BELT = (-0.74, 0.48, 0.74, -0.48)
WALL = (-2.75, 4.0, 2.75, -4.0)
add('market-belt', levels.net_belt, BELT)
add('market-wall', levels.market, WALL, light=9, power=1.6)
add('market-float', levels.float_ball, (-0.75, 2.6, 0.75, -0.75))
add('market-tuna', levels.tuna, (-1.75, 0.95, 2.1, -0.85))
add('tank-belt', levels.porthole_belt, BELT)
add('tank-wall', levels.tank, WALL, light=9, power=1.6)
add('tank-jelly', levels.jelly, (-1.25, 0.95, 1.25, -2.4))
add('tank-whale', levels.whale, (-2.75, 1.2, 3.15, -1.35), light=9, power=1.6)
add('engine-belt', levels.rack_belt, BELT)
add('engine-wall', levels.engine, WALL, light=9, power=1.6)
add('engine-cog', levels.cog, (-1.75, 1.75, 1.75, -1.75))
add('vault-belt', levels.scale_belt, BELT)
add('vault-wall', levels.vault, WALL, light=9, power=1.6)
add('vault-cat', levels.lucky_cat, (-0.85, 1.15, 0.85, -1.35))
add('vault-paw', levels.lucky_paw, (-0.35, 1.0, 0.35, -0.25))
add('vault-gold', levels.heap, (-4.1, 1.6, 4.1, -1.6), light=9, power=1.2)
add('kitchen-belt', floors.grill_belt, BELT)
add('kitchen-wall', floors.kitchen, WALL, light=9, power=1.6)
add('kitchen-burner', floors.burner, (-1.5, 1.5, 1.5, -1.5))
add('roof-belt', floors.truss_belt, BELT)
add('roof-wall', floors.skyline, WALL, light=9, power=1.3)
add('roof-street', floors.street, (-4.1, 4.1, 4.1, -4.1), light=9, power=1.3)
add('copter', floors.copter, (-1.1, 1.0, 2.4, -0.95))
MAMA = (-4.25, 3.4, 4.25, -3.4)
add('bedroom-belt', floors.bed_belt, BELT)
add('bedroom-wall', floors.bedroom, WALL, light=9, power=1.4)
add('mama-asleep', floors.mama, MAMA, light=8, power=1.3)
add('mama-awake', lambda: floors.mama(True), (-4.25, 3.4, 4.25, -3.8), light=8, power=1.6)
add('mama-dark', lambda: floors.mama(True, eyes=False), (-4.25, 3.4, 4.25, -3.8), light=8, power=1.6)  # while she waits: the game puts two lamps into the sockets
add('mama-wide', lambda: floors.mama(True, wide_open=True), (-4.25, 3.4, 4.25, -4.8), light=8, power=1.6)  # at her widest: the last seconds before she bites
add('mama-wide-teeth', lambda: floors.mama(True, 'fangs', wide_open=True), (-4.25, 3.4, 4.25, -4.8), light=8, power=1.6)
add('mama-iris', lambda: floors.iris(floors.empty('iris'), 0, 0, 0), (-0.5, 0.5, 0.5, -0.5), light=8, power=1.6)
add('mama-teeth-up', lambda: floors.mama(True, 'up'), (-3.1, 0.8, 3.1, -1.3), light=8, power=1.6)
add('mama-teeth-low', lambda: floors.mama(True, 'low'), (-3.1, -1.6, 3.1, -3.7), light=8, power=1.6)
add('mama-full', floors.mama_full, (-4.4, 3.4, 4.4, -3.6), light=8, power=1.6)
add('mama-full-teeth', lambda: floors.mama_full('teeth'), (-2.3, -0.2, 2.3, -2.5), light=8, power=1.6)
add('level-beam', levels.beam, (-6.4, 0.68, 6.4, -0.68), light=9, power=1.6)

import toys

TOY = (-1.0, 1.0, 1.0, -1.0)
for kind in ('ice', 'bubble', 'magnet', 'wasabi', 'rocket', 'lucky'):
    add(f'toy-{kind}', getattr(toys, kind), TOY, scale=1.2)
add('ice-block', toys.ice_block, FISH)

import hats

for kind in ('toque', 'propeller', 'bandana', 'burglar', 'topper', 'cowboy', 'crown'):
    add(f'hat-{kind}', getattr(hats, kind), (-2.0, 3.2, 2.0, 1.3), scale=1.2)

add('snapper-fried', toys.fried, FISH)
