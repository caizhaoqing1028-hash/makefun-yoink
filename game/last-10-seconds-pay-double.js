// For the last ten seconds the whole bar turns gold, the drums come in and every haul pays double.
export const RUN_SECONDS = 60;
export const LAST_SECONDS = 10;

export const secondsLeft = (run) => Math.max(0, RUN_SECONDS - run.clock);
export const isLastRush = (run) => secondsLeft(run) <= LAST_SECONDS;
export const payRate = (run) => (isLastRush(run) ? 2 : 1);
