// Every speed pays more than the one before it: speed 3 pays three times what speed 1 does. And for the last ten seconds
// the whole bar turns gold, the drums come in and everything pays double on top.
export const RUN_SECONDS = 60;
export const LAST_SECONDS = 10;

export const secondsLeft = (run) => Math.max(0, RUN_SECONDS - run.clock);
export const isLastRush = (run) => secondsLeft(run) <= LAST_SECONDS;
export const payRate = (run) => (run.speed + 1) * (isLastRush(run) ? 2 : 1);
