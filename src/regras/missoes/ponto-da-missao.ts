// Para onde ir atrás da missão marcada: o lugar dela ou, se ela é de outra região, o portão até lá.
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import type { Missao, PontoDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O passo da vez, no capítulo; nas outras, a própria missão. */
function lugarDela(missao: Missao): PontoDaMissao {
  const { x, z } = missao.passos[missao.passoAtual] ?? missao;
  return { x, z };
}

export function pontoDaMarcada(estado: EstadoDoJogo): PontoDaMissao | null {
  const { lista, marcada } = estado.missoes;
  const missao = lista.find(({ id }) => id === marcada);
  if (!missao) return null;
  if (missao.regiao === estado.regiao) return lugarDela(missao);
  if (estado.regiao === 'plaza') {
    const portal = PORTAIS_DA_PRACA.find((lugar) => lugar.to === missao.regiao);
    return portal ? { x: portal.x, z: portal.z } : null;
  }
  const { gate: portao } = dadosDe(estado);
  return portao ? { x: portao.position[0], z: portao.position[2] } : null;
}
