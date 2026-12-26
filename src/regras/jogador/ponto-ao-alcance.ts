// A estação ao alcance: caçamba, barraca ou prateleira.
import type { EstadoDoJogo } from '#regras/partida/estado';
import { consertoProximoDaqui, etapaDoConserto, podePagar } from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export type Interacao = 'dumpster' | 'shop' | 'shelf';

/** Um conserto pronto, ao alcance e mais perto que a estação, fica com o E. */
function consertarMaisPerto(estado: EstadoDoJogo, postoEmMetros: number): boolean {
  const indice = consertoProximoDaqui(estado);
  const regras = dadosDe(estado).consertos[indice];
  if (!regras || etapaDoConserto(estado, indice) !== 'ready' || !podePagar(estado, indice))
    return false;
  return Math.hypot(estado.jogador.x - regras.x, estado.jogador.z - regras.z) < postoEmMetros;
}

/** O ponto de uso ao alcance, ou null. Cada região tem os seus (caçamba, barraca, prateleira). */
export function pegarInteracaoProximoDaqui(estado: EstadoDoJogo): Interacao | null {
  const { jogador } = estado;
  for (const ponto of dadosDe(estado).postos) {
    const metros = Math.hypot(jogador.x - ponto.x, jogador.z - ponto.z);
    if (metros <= ponto.raioEmMetros && !consertarMaisPerto(estado, metros)) return ponto.tipo;
  }
  return null;
}
