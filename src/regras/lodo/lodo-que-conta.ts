// O que na grade do lodo conta para o placar: só o chão em que a pessoa consegue ficar.

import { LODO } from '#configuracao/lodo/lodo';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { podeFicarEm } from '#regras/jogador/jogador';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export const CELULA_EM_METROS = LODO.meters / LODO.tamanhoDaGrade;
/** Casa fora do alcance: não conta. */
export const SEM_ZONA = -1;

export const xDaCelula = (i: number): number => LODO.xDaOrigem + (i + 0.5) * CELULA_EM_METROS;
export const zDaCelula = (j: number): number => LODO.zDaOrigem + (j + 0.5) * CELULA_EM_METROS;

function zonaEm(dados: DadosDaRegiao, x: number, z: number): number {
  if (!podeFicarEm(dados, x, z)) return SEM_ZONA;
  const meio = dados.meiaAreaEmMetros;
  const area = dados.centrosDaArea.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= meio && Math.abs(z - cz) <= meio,
  );
  return area < 0 ? dados.zonasDoLodo - 1 : area;
}

/** O mapa de cada região não muda: a zona de cada casa se calcula uma vez por região. */
const zonasPorRegiao = new Map<IdDaRegiao, Int8Array>();

/** A zona de cada casa. */
export function pegarZonas(dados: DadosDaRegiao): Int8Array {
  const conhecido = zonasPorRegiao.get(dados.id);
  if (conhecido) return conhecido;
  const tamanho = LODO.tamanhoDaGrade;
  const zonas = new Int8Array(tamanho * tamanho);
  for (let j = 0; j < tamanho; j++) {
    for (let i = 0; i < tamanho; i++)
      zonas[j * tamanho + i] = zonaEm(dados, xDaCelula(i), zDaCelula(j));
  }
  zonasPorRegiao.set(dados.id, zonas);
  return zonas;
}
