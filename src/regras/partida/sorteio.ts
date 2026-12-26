/**
 * Número de 0 a 1 que só depende da semente e da posição na sequência (mulberry32).
 * Sem estado: abrir uma partida salva dá os mesmos sorteios.
 */
export function sorteioEm(semente: number, indice: number): number {
  let t = (semente + Math.imul(indice + 1, 0x6d2b79f5)) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
}
