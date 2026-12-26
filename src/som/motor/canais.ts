/**
 * Com os canais lotados, quem sai: a voz de menor prioridade, a mais antiga primeiro.
 * Devolve -1 se o som novo vale menos que todas, e então ele não toca.
 */
export function escolherVitima(prioridades: readonly number[], chegando: number): number {
  let vitima = -1;
  let maisBaixo = chegando;
  for (const [indice, prioridade] of prioridades.entries()) {
    if (prioridade < maisBaixo || (prioridade === maisBaixo && vitima < 0)) {
      vitima = indice;
      maisBaixo = prioridade;
    }
  }
  return vitima;
}
