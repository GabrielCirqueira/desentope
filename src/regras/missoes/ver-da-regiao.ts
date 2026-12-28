// O jogo visto de outra região: o que ficou guardado de cada uma, só para ler.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { criarReabertura } from '#regras/reabertura/reabertura';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/**
 * O jogo visto de outra região: as regras de lá valem com o que ficou guardado. Só para ler.
 * A região que ninguém visitou ainda não existe de verdade: aparece toda suja.
 */
export function verDaRegiao(estado: EstadoDoJogo, id: IdDaRegiao): EstadoDoJogo {
  if (id === estado.regiao) return estado;
  const guardado = estado.lugaresDaRegiao[id];
  if (guardado) return { ...estado, ...guardado, regiao: id };
  const dados = dadosDaRegiao(id, estado.versaoDoMapa);
  const areas = dados.areas.map((_, area) => ({
    pecasRestantes: dados.totaisDaArea[area] ?? 0,
    alvosRestantes: 1,
    done: false,
  }));
  return { ...estado, regiao: id, alvos: [], areas, reabertura: criarReabertura(dados) };
}

export const foiVisitada = (estado: EstadoDoJogo, id: IdDaRegiao): boolean =>
  id === estado.regiao || estado.lugaresDaRegiao[id] !== undefined;

/** Quanto da região está limpo, de 0 a 100, de onde a pessoa estiver. */
export const limpoDaRegiao = (estado: EstadoDoJogo, id: IdDaRegiao): number =>
  foiVisitada(estado, id) ? Math.floor(pegarLimpoEmPorcentagem(verDaRegiao(estado, id))) : 0;
