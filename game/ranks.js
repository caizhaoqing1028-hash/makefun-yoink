// What the police call you, by the score of a single night.
export const RANKS = [
  [0, 'HUNGRY KITTEN'], [50000, 'CRUMB THIEF'], [200000, 'SNACK SNATCHER'], [500000, 'SUSHI BURGLAR'],
  [1000000, 'CAT BURGLAR'], [2000000, 'MASTER THIEF'], [3500000, 'MOST WANTED'], [5000000, 'SUSHI LEGEND'],
];
export const rankOf = (score) => RANKS.reduce((found, rank, index) => (score >= rank[0] ? index : found), 0);
