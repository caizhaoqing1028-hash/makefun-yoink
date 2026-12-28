// What the police call you, by the score of a single night.
export const RANKS = [
  [0, 'HUNGRY KITTEN'], [50000, 'CRUMB THIEF'], [150000, 'SNACK SNATCHER'], [400000, 'SUSHI BURGLAR'],
  [800000, 'CAT BURGLAR'], [1500000, 'MASTER THIEF'], [2500000, 'MOST WANTED'], [4000000, 'SUSHI LEGEND'],
];
export const rankOf = (score) => RANKS.reduce((found, rank, index) => (score >= rank[0] ? index : found), 0);
