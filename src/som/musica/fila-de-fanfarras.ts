// A fila das fanfarras: a próxima começa quando a anterior acaba.
export function createFanfareQueue() {
  let freeAt = 0;
  /** Devolve quantos segundos a fanfarra de `seconds` espera, contando de `now`. */
  return (now: number, delaySeconds: number, seconds: number): number => {
    const start = Math.max(now + delaySeconds, freeAt);
    freeAt = start + seconds;
    return start - now;
  };
}
