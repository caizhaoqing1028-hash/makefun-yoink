# Where everything came from

Nothing in this game was downloaded. Everything was made for it, by the code in this repository.

| What | Made by |
|---|---|
| Every picture in `game/art/` (cat, sushi, dangers, letters, bar, hats) | modelled, lit and rendered in Blender by the scripts in `art/` |
| The letters and digits | strokes drawn in `game/lettering.js`; the 3D ones are built from the same strokes by `art/letters.py` |
| Glows, belts, bubbles, sparks and the report of the night | drawn on the canvas while the game runs |
| Sound effects and music | made in the browser by `game/sound.js` |

`vendor/makefun-game.ts` is make.fun's own library, unchanged. `serve.ts` and the checks in `main.ts` come from make.fun's
starter kit (MIT).

To render the pictures again: `blender -b --factory-startup -P art/render.py -- all`, and for the big scenes of the title and
of Mama's supper, which have a camera of their own: `blender -b --factory-startup -P art/title.py`
