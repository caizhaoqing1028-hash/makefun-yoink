// What the police call you, by the score of a single night.
export const RANKS = [
  [0, 'HUNGRY KITTEN'], [30000, 'CRUMB THIEF'], [100000, 'SNACK SNATCHER'], [250000, 'SUSHI BURGLAR'],
  [500000, 'CAT BURGLAR'], [900000, 'MASTER THIEF'], [1500000, 'MOST WANTED'], [3000000, 'SUSHI LEGEND'],
];
export const rankOf = (score) => RANKS.reduce((found, rank, index) => (score >= rank[0] ? index : found), 0);
