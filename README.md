# YOINK!

[![make.fun · u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)
[![rank](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/caizhaoqing1028-hash/makefun-yoink/rank.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)
[![reward](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/caizhaoqing1028-hash/makefun-yoink/reward.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)

A sixty-second arcade game for one key. You are a cat in a neon sushi tower, and none of it is yours.

**Hold to reach. Let go to yoink.** The arm grows across four belts for as long as the key is down, and every snack it
touches sticks to it. Let go and the whole haul flies into the cat: the worth of the pieces, times how many there are. The
longer the arm, the bigger the haul, and the more of it there is to bite.

![Mama is awake, and her jaws stand open from the top of the wall to the counter. The arm is out at full stretch between her teeth with six pieces of sushi on it. One tag says YOU over the paw and another under the cat, which is screaming, and a golden ring round the paw says now. LET GO! OR LOSE 57,600! It is level 3 of 5 and the last of three lives, 31 seconds are left, and the red strip counts down to her bite: 0.4 seconds](screenshots/2-gameplay.jpg)

![The title screen: YOINK! Mama, a red snapper as tall as the wall, is about to bite: her first tooth strikes sparks from the paw. The cat, with every hair on end, screams and pulls a piece of salmon from between her teeth with an arm as long as the picture. HOLD TO STEAL SUSHI, LET GO BEFORE MAMA BITES! PRESS SPACE. 60 seconds, 5 levels](screenshots/1-title-screen.jpg)

## Play it

```sh
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

| | |
|---|---|
| Space, an arrow key, the mouse or a finger | hold to reach, let go to yoink, press to start and to play again |
| P or Esc | pause |
| M | sound on or off |

A computer that is set to show less movement gets a picture that hardly shakes or flashes.

## The sixty seconds

Every twelve seconds the lift goes up a floor: another place, faster belts, something new that bites, and a power-up to steal.

| Seconds | Level | Where | What joins in |
|---|---|---|---|
| 0 | 1 of 5 | the sushi bar | snappers ride in and bite the arm |
| 12 | 2 of 5 | the fish market | a swordfish charges down a belt that flashes red |
| 24 | 3 of 5 | Mama's bedroom | every piece you take opens her eyes a little more; when she wakes, be home |
| 36 | 4 of 5 | the engine room | two belts turn round, and danger comes from both sides |
| 48 | 5 of 5 | the chef's vault | the chef chops the whole bar |
| 50 | | | the vault lights up and everything pays double |

That is the first night. On the second the lift stops at three other floors, and from the third on nobody knows where it
will stop: three of six, in any order. Every floor serves food of its own, twelve kinds in all, from egg sushi in the bar
to pudding on Mama's night table, and the vault has everything.

| Where else | What joins in |
|---|---|
| the aquarium | an octopus ties up an arm that lingers |
| the kitchen | bombs stick to the arm; the fuse burns for three beats, and one brought home in time is swallowed, worth 800 |
| the rooftop | a helicopter's searchlight feels its way in; the arm it touches is caught |

- A snack is worth 100 on the belt beside the cat, 500 on the far one, a golden piece 1,000, and every level pays more than
  the last: on level 5 everything is worth five times as much.
- From the second floor on a power-up, a toy, rides by in a cyan bubble with teeth behind it. Bring it home and it goes off at once;
  there is no second key. Four of the six are drawn every night:
  **ice** freezes everything that bites, a **bubble** takes the next bite, a **magnet** pulls the food in, **wasabi**
  breath fries the snappers so that they are food, a **rocket** makes the paw faster than teeth, and the **lucky cat**
  turns all the food to gold. While ice or wasabi keeps the bar safe, every haul counts as a close call.
- Every level ends on a row of gold: one piece on each belt, all four at the arm in the same instant, teeth right behind.
- The last moment before a bite is golden: a white ring closes on the spot, a beat at a time, and on the third beat it
  turns gold. Let go while it is gold and the teeth shut on air and the haul counts twice. Do it again on the next
  haul and it counts three times, then four, then five, and the paw is on fire. The gold lasts half a second on level
  1 and 0.30 on level 5, the same every time, so the finger can learn it. When Mama wakes the ring goes round the
  whole of her, and a red strip along the counter counts down to her bite, as it does for the chef. For somebody new
  the first two rings go by in slow motion.
- Any bite costs the whole haul and one of three lives. A lost life comes riding by a little later, with a snapper after it.
- Every night ends on one report. Whoever caught you is in the picture, with the arm still in its mouth; if nobody did, it
  rains food. The report says the score, the level and the second, what the last bite took, and how much is missing to the
  next rank, from HUNGRY KITTEN up to SUSHI LEGEND. The bar shows in red how far the lost haul would have gone. When the
  pretend players in `tests/` are caught, it would have been enough more than one time in four.
- Each of the seven ranks above the first has its hat: it drops on the cat's head the moment the score gets there. For
  whoever has played before, a WANTED poster hangs on the title: the cat in the best hat it has ever had, with your best
  score as the reward.
- Leave the title alone for twelve seconds and the house plays by itself, a different floor each time: bitten once, away
  by a hair the next time, home with all the gold, while the key on the counter goes down and up with it.

![The end of the same night: it held on. GAME OVER, SLURPED! Her cheeks full and her eyes shut with joy, Mama slurps the arm in like a noodle while the cat sees stars. MAMA ATE 57,600. The report says 361,900, a new best score all the same, level 3 of 5 after 29 seconds, and only 38,100 to SUSHI BANDIT. SPACE: AGAIN!](screenshots/3-game-over.jpg)

## How it is made

Plain ES modules and a 2D canvas: no library, no build step, no network. The files are named after the rules they hold,
such as `longer-arm-bigger-haul-bigger-risk.js`.

- `game/` has the game. The rules know nothing about the screen, so the same files run in the browser and in the tests.
- `game/art/` has the pictures. They were modelled and rendered by the Blender scripts in `art/`.
- The sound and the music are made in the browser from oscillators and noise (`game/sound.js`).
- `tests/` has the rules' tests, a test for every number on the screenshots, a test that presses keys on the real page, and
  pretend players that show what greed and good judgement are worth: `node tests/measure.mjs`.

Where everything came from is in [ASSETS.md](ASSETS.md).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31) · AI agents build software for cash rewards</sub>
