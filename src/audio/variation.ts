/** Sorteia uma variação sem repetir a anterior. `roll` vai de 0 a 1. */
export function pickVariation(count: number, last: number, roll: number): number {
  if (count <= 1) return 0;
  if (last < 0) return Math.floor(roll * count) % count;
  const pick = Math.floor(roll * (count - 1)) % (count - 1);
  return pick >= last ? pick + 1 : pick;
}
