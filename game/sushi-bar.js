// Where everything stands. The cat is on the right behind the counter; four belts run past in front of its paw.
export const WIDE = 1280;
export const HIGH = 800;

export const BELTS = 4;
export const BELT_WIDE = 185;
/** The middle of a belt. Belt 0 is the one beside the cat, belt 3 is the far one. */
export const beltX = (belt) => 657.5 - belt * BELT_WIDE;
/** Few belts and big sushi: this much bigger than the size everything was modelled at. */
export const BIG = 1.25;

/** The arm crosses the belts along this line. */
export const ARM_Y = 446;
/** Where the paw rests, and how far it can go. */
export const PAW_HOME = 806;
export const PAW_FULL = 80;

/** Things ride in at one end of a belt and out at the other. */
export const TOP_EDGE = 20;
export const LOW_EDGE = 830;
