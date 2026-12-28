// Sixty pictures a second come first. On a slow computer the picture gets fewer dots, then goes without its haze of
// light. If that does not help, it was not the picture's fault, and everything goes back to what it was.
const LATE = 0.022; // seconds: later than this and a picture is late
const ENOUGH = 40; // late ones, not made up for, before anything is done about it
const TRIAL = 90; // pictures to find out whether it helped
export const LEVELS = [{ dots: 1.6, haze: true }, { dots: 1, haze: true }, { dots: 1, haze: false }, { dots: 0.75, haze: false }];

export function newPace(changed) {
  const pace = { level: 0, late: 0, usual: 1 / 60, trial: 0, before: 0, settled: false };
  const set = (level) => { pace.level = level; pace.late = 0; changed(LEVELS[level]); };
  /** Hears how long each picture took. */
  pace.took = (seconds) => {
    if (seconds > 0.25 || pace.settled) return; // the page was away, or there is nothing more to try
    pace.usual += (seconds - pace.usual) * 0.05;
    if (pace.trial) {
      pace.trial -= 1; if (pace.trial) return;
      if (pace.usual > pace.before * 0.88) { pace.settled = true; set(pace.level - 1); }
      return;
    }
    pace.late = seconds > LATE ? pace.late + 1 : Math.max(0, pace.late - 0.3);
    if (pace.late < ENOUGH || pace.level === LEVELS.length - 1) return;
    pace.before = pace.usual; pace.trial = TRIAL; set(pace.level + 1);
  };
  return pace;
}
