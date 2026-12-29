// What the police call you, by the score of a single night, and the hat that goes with it: it drops on the cat's head the
// moment the score gets there, and on the title the cat wears the best one it has ever had.
export const RANKS = [
  [0, 'HUNGRY KITTEN', ''], [50000, 'CRUMB THIEF', 'toque'], [150000, 'SNACK SNATCHER', 'propeller'], [400000, 'SUSHI BANDIT', 'bandana'],
  [800000, 'CAT BURGLAR', 'burglar'], [1750000, 'MASTER THIEF', 'topper'], [3000000, 'MOST WANTED', 'cowboy'], [5000000, 'SUSHI LEGEND', 'crown'],
];
export const rankOf = (score) => RANKS.reduce((found, rank, index) => (score >= rank[0] ? index : found), 0);
export const hatFor = (score) => RANKS[rankOf(score)][2];
