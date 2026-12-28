// Every level pays more than the one below it: level 3 pays three times what level 1 does. And for the last ten seconds
// the whole bar turns gold, the drums come in and everything pays double on top.
export const RUN_SECONDS = 60;
export const LAST_SECONDS = 10;

export const secondsLeft = (run) => Math.max(0, RUN_SECONDS - run.clock);
export const isLastRush = (run) => secondsLeft(run) <= LAST_SECONDS;
export const payRate = (run) => (run.level + 1) * (isLastRush(run) ? 2 : 1);
