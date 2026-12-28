// Where everything stands. The cat is on the right behind the counter; five belts run past in front of its paw.
export const WIDE = 1280;
export const HIGH = 800;

export const BELTS = 5;
export const BELT_WIDE = 148;
/** The middle of a belt. Belt 0 is the one beside the cat, belt 4 is the far one. */
export const beltX = (belt) => 676 - belt * BELT_WIDE;

/** The arm crosses the belts along this line. */
export const ARM_Y = 446;
/** Where the paw rests, and how far it can go. */
export const PAW_HOME = 806;
export const PAW_FULL = 80;

/** Things ride in at one end of a belt and out at the other. */
export const TOP_EDGE = 20;
export const LOW_EDGE = 830;
