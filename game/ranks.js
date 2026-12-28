// What the police call you, by the score of a single night.
export const RANKS = [
  [0, 'HUNGRY KITTEN'], [50000, 'CRUMB THIEF'], [150000, 'SNACK SNATCHER'], [350000, 'SUSHI BURGLAR'],
  [750000, 'CAT BURGLAR'], [1500000, 'MASTER THIEF'], [3000000, 'MOST WANTED'], [5000000, 'SUSHI LEGEND'],
];
export const rankOf = (score) => RANKS.reduce((found, rank, index) => (score >= rank[0] ? index : found), 0);
