/**
 * Com os canais lotados, quem sai: a voz de menor prioridade, a mais antiga primeiro.
 * Devolve -1 se o som novo vale menos que todas, e então ele não toca.
 */
export function pickVictim(priorities: readonly number[], incoming: number): number {
  let victim = -1;
  let lowest = incoming;
  for (const [index, priority] of priorities.entries()) {
    if (priority < lowest || (priority === lowest && victim < 0)) {
      victim = index;
      lowest = priority;
    }
  }
  return victim;
}
