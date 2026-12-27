// Para onde ir atrás da missão marcada: o lugar dela ou, se ela é de outra região, o portão até lá.
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { Missao, PontoDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { ehHoraDaFeira } from '#regras/regioes/portoes';

/** O passo da vez, no capítulo; nas outras, a própria missão. */
function lugarDela(missao: Missao): PontoDaMissao {
  const { x, z } = missao.passos[missao.passoAtual] ?? missao;
  return { x, z };
}

function pontoDoPortao(regiao: IdDaRegiao): PontoDaMissao | null {
  const portal = PORTAIS_DA_PRACA.find((lugar) => lugar.to === regiao);
  return portal ? { x: portal.x, z: portal.z } : null;
}

/** O lugar da missão marcada. Sem nenhuma, a praça pronta aponta para a Feira. */
export function pontoDaMarcada(estado: EstadoDoJogo): PontoDaMissao | null {
  const { lista, marcada } = estado.missoes;
  const missao = lista.find(({ id }) => id === marcada);
  if (!missao) return ehHoraDaFeira(estado) ? pontoDoPortao('market') : null;
  if (missao.regiao === estado.regiao) return lugarDela(missao);
  if (estado.regiao === 'plaza') {
    return pontoDoPortao(missao.regiao);
  }
  const { gate: portao } = dadosDe(estado);
  return portao ? { x: portao.position[0], z: portao.position[2] } : null;
}
