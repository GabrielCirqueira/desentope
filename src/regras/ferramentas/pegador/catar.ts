// Catar o solto do chão: as mãos vazias e o pegador.

import { MAOS } from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DO_PEGADOR } from '#configuracao/ferramentas/pegador/niveis-do-pegador';
import { alcanceDe, emUmaVezDe } from '#regras/ferramentas/comum/gestos';
import { nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { usarPorFerramenta } from '#regras/lixo/usar/uma-puxada';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const candidatos: number[] = [];

interface Busca {
  alcanceEmMetros: number;
  /** Entre estes cossenos do ângulo com o olhar, no chão: 1 é na frente, -1 é atrás. */
  deProduto: number;
  paraProduto: number;
}

const ATRAS: Busca = {
  alcanceEmMetros: NIVEIS_DO_PEGADOR.atrasEmMetros,
  deProduto: -1,
  paraProduto: 0,
};
const ADIANTE: Busca = {
  alcanceEmMetros: MAOS.alcanceEmMetros,
  deProduto: MAOS.minimoParaFrenteProduto,
  paraProduto: 1,
};

/** O solto mais perto que a ferramenta da mão tira, dentro da busca; -1 se não há. */
function maisPertoSolto(estado: EstadoDoJogo, busca: Busca): number {
  const { x, z, giro } = estado.jogador;
  recolherProximoDaqui(estado.alvos, x, z, candidatos, busca.alcanceEmMetros);
  let melhor = -1;
  let melhorDistancia = busca.alcanceEmMetros;
  for (const indice of candidatos) {
    const alvo = estado.alvos[indice];
    if (alvo?.tipo !== 'loose' || alvo.pecasRestantes === 0) continue;
    const dx = alvo.x - x;
    const dz = alvo.z - z;
    const distancia = Math.hypot(dx, dz);
    const produto =
      distancia < 1e-6
        ? busca.paraProduto
        : (dx * -Math.sin(giro) + dz * -Math.cos(giro)) / distancia;
    if (distancia > melhorDistancia || produto < busca.deProduto || produto > busca.paraProduto)
      continue;
    if (!tiraDaFerramenta(estado, estado.ferramentas.segurado, alvo)) continue;
    melhor = indice;
    melhorDistancia = distancia;
  }
  return melhor;
}

function tirarMaisPerto(
  estado: EstadoDoJogo,
  busca: Busca,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): boolean {
  const alvo = estado.alvos[maisPertoSolto(estado, busca)];
  if (!alvo) return false;
  const restante = alvo.pecasRestantes;
  usarPorFerramenta(estado, alvo, dtEmSegundos, eventos);
  return alvo.pecasRestantes < restante;
}

/** Mãos vazias: pega um solto à frente. Devolve se pegou algo. */
export const usarMaos = (
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): boolean => tirarMaisPerto(estado, ADIANTE, dtEmSegundos, eventos);

const sobMira: Busca = {
  alcanceEmMetros: 0,
  deProduto: Math.cos((NIVEIS_DO_PEGADOR.miraEmGraus * Math.PI) / 180),
  paraProduto: 1,
};

/** O pegador: os soltos sob a mira (`ahead`) e, do nível 15 em diante, os de trás. */
export function agarrarSolto(
  estado: EstadoDoJogo,
  adiante: boolean,
  eventos: EventoDoJogo[],
): boolean {
  sobMira.alcanceEmMetros = alcanceDe(estado);
  const atras = nivelDe(estado, 'grabber') >= NIVEIS_DO_PEGADOR.atrasEm;
  let tirou = false;
  for (let i = 0; i < emUmaVezDe(estado); i++) {
    if (adiante && tirarMaisPerto(estado, sobMira, 0, eventos)) tirou = true;
    if (atras && tirarMaisPerto(estado, ATRAS, 0, eventos)) tirou = true;
  }
  return tirou;
}
