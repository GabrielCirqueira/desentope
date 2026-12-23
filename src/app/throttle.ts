/** Roda na hora e, se pedirem de novo cedo demais, uma vez depois do intervalo. */
export function createThrottle(run: () => void, intervalMs: number) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let last = Number.NEGATIVE_INFINITY;
  const now = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    last = Date.now();
    run();
  };
  return {
    request(): void {
      if (timer !== null) return;
      const wait = last + intervalMs - Date.now();
      if (wait <= 0) now();
      else timer = setTimeout(now, wait);
    },
    /** Sem esperar: a página está fechando. */
    now,
  };
}
