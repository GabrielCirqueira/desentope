// Catar os soltos do mesmo punhado de uma vez.
import { CATAR } from '#configuracao/lixo/soltos';
import { espacoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import type { Potencia } from '#regras/lixo/alvos/alvo';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { aplicarDano } from '#regras/lixo/alvos/tirar-pecas';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const proximoDaqui: number[] = [];
const lote: number[] = [];

/** Os soltos que saem juntos: o mirado e, se ele está num punhado, todo o punhado. */
function juntar(estado: EstadoDoJogo, indice: number, raioEmMetros: number): number[] {
  lote.length = 0;
  const alvo = estado.alvos[indice];
  if (!alvo) return lote;
  recolherProximoDaqui(estado.alvos, alvo.x, alvo.z, proximoDaqui);
  for (const outro of proximoDaqui) {
    const candidato = estado.alvos[outro];
    if (candidato?.tipo !== 'loose' || candidato.pecasRestantes === 0) continue;
    const perto = Math.hypot(candidato.x - alvo.x, candidato.z - alvo.z) <= raioEmMetros;
    if (perto) lote.push(outro);
  }
  // Só vale como punhado a partir de certo número; menos que isso, só o mirado.
  if (lote.length >= CATAR.pecasMinimasDoTufo) return lote;
  lote.length = 0;
  lote.push(indice);
  return lote;
}

/**
 * Cata o solto mirado, ou todo o punhado em que ele está, até a mochila encher. Devolve quantas
 * peças saíram. Com a mochila cheia, avisa uma vez e não tira nada.
 */
export function catar(
  estado: EstadoDoJogo,
  indice: number,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): number {
  let espaco = pegarEspacoLivre(estado, potencia.capacidade) + espacoDoCarrinho(estado);
  if (espaco === 0) {
    eventos.push({ type: 'mochilaCheia' });
    return 0;
  }
  let tirado = 0;
  const raio = Math.max(potencia.alcanceEmMetros, CATAR.raioMinimoDoTufoEmMetros);
  for (const outro of juntar(estado, indice, raio)) {
    if (espaco === 0) break;
    const quantidade = aplicarDano(estado, outro, potencia, eventos);
    espaco -= quantidade;
    tirado += quantidade;
  }
  return tirado;
}
