// Quando uma área está pronta: sem alvo, sem raro esperando e com o lodo dela limpo. Ela apaga o
// resto do lodo de uma vez, e a partida pronta solta o final.

import { assentarCidade, comecarFinal } from '#regras/final/final';
import { limpoAutomaticoEm } from '#regras/lodo/apagar-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarItensDoRaroVisivel, rarosPendentesEm } from '#regras/raros/raros';

export function ehAreaPronta(estado: EstadoDoJogo, area: number): boolean {
  if (estado.areas[area]?.alvosRestantes !== 0 || rarosPendentesEm(estado, area) > 0) return false;
  const esquerda = estado.lodo.esquerda[area] ?? 0;
  return esquerda <= limpoAutomaticoEm(estado.lodo, area);
}

export const todasAreasProntas = (estado: EstadoDoJogo): boolean =>
  estado.areas.every((area) => area.done) && pegarItensDoRaroVisivel(estado).length === 0;

/** Dá por prontas as áreas que acabaram de ficar, uma vez cada. */
export function assentarAreas(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  for (const [indice, area] of estado.areas.entries()) {
    if (area.done || !ehAreaPronta(estado, indice)) continue;
    area.done = true;
    eventos.push({ type: 'areaLimpa', area: indice });
    eventos.push({ type: 'areaEsvaziada', indiceDaArea: indice });
  }
  if (estado.regiao === 'plaza' && estado.finale.etapa === 'none' && todasAreasProntas(estado))
    comecarFinal(estado);
  assentarCidade(estado, eventos);
}
