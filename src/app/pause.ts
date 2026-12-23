/** O jogo anda só quando não há nenhum motivo para parar. */
export type PauseReason = 'hidden' | 'blur' | 'shop' | 'menu';

export function createPause(onChange: (paused: boolean) => void) {
  const reasons = new Set<PauseReason>();
  return {
    set(reason: PauseReason, active: boolean): void {
      const before = reasons.size > 0;
      if (active) reasons.add(reason);
      else reasons.delete(reason);
      if (before !== reasons.size > 0) onChange(reasons.size > 0);
    },
    has: (reason: PauseReason) => reasons.has(reason),
    isPaused: () => reasons.size > 0,
  };
}

export type Pause = ReturnType<typeof createPause>;
