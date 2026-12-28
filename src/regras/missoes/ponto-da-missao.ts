// Para onde ir atrás da missão marcada: o lugar dela ou, se ela é de outra região, o portão até lá.
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { Missao, PontoDaMissao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { regiaoDaVez } from '#regras/regioes/portoes';

/** O passo da vez, no capítulo; nas outras, a própria missão. */
function lugarDela(missao: Missao): PontoDaMissao {
  const { x, z } = missao.passos[missao.passoAtual] ?? missao;
  return { x, z };
}

function pontoDoPortao(regiao: IdDaRegiao): PontoDaMissao | null {
  const portal = PORTAIS_DA_PRACA.find((lugar) => lugar.to === regiao);
  return portal ? { x: portal.x, z: portal.z } : null;
}

/** Na praça, o portão de lá; fora dela, o que leva de volta à praça. */
function caminhoAte(estado: EstadoDoJogo, regiao: IdDaRegiao): PontoDaMissao | null {
  if (estado.regiao === 'plaza') return pontoDoPortao(regiao);
  const { gate: portao } = dadosDe(estado);
  return portao ? { x: portao.position[0], z: portao.position[2] } : null;
}

/** O lugar da missão marcada. Sem nenhuma, a região pronta aponta para a seguinte. */
export function pontoDaMarcada(estado: EstadoDoJogo): PontoDaMissao | null {
  const { lista, marcada } = estado.missoes;
  const missao = lista.find(({ id }) => id === marcada);
  if (!missao) {
    const daVez = regiaoDaVez(estado);
    return daVez && caminhoAte(estado, daVez);
  }
  return missao.regiao === estado.regiao ? lugarDela(missao) : caminhoAte(estado, missao.regiao);
}
