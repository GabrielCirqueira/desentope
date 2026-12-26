// Sorteia qual modelo cada alvo mostra.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import {
  COLOCACAO,
  MODELOS_DO_GRANDE,
  MODELOS_DO_GRANDE_DA_FEIRA,
  MODELOS_DO_GRANDE_DO_PARQUE,
} from '#configuracao/lixo/espalhamento';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { Contexto } from '#regras/lixo/espalhamento/contexto-da-area';

/** O modelo de uma tabela por material: o principal, ou o segundo em parte dos casos. */
/**
 * O objeto grande da vez. Nas regiões de fora nenhum aparece mais vezes que o limite da configuração:
 * passou do limite, sorteia entre os que ainda cabem. A praça sorteia como sempre.
 */
export function escolherGrande(contexto: Contexto, alvo: Alvo): NomeDoModelo {
  const tabela = tabelaDoGrande(contexto.dados.id);
  const sorteado = escolherModelo(tabela, contexto, alvo);
  if (!contexto.dados.gate) return sorteado;
  const usado = contexto.grandeUsado;
  const aberto = [...new Set(tabela.flat())].filter(
    (modelo) => (usado.get(modelo) ?? 0) < COLOCACAO.grandeMaximoPorRegiao,
  );
  const escolhido =
    (usado.get(sorteado) ?? 0) < COLOCACAO.grandeMaximoPorRegiao
      ? sorteado
      : escolha(aberto, contexto.sorteio);
  usado.set(escolhido, (usado.get(escolhido) ?? 0) + 1);
  return escolhido;
}

/** A tabela de objetos grandes da região: a praça tem a dela. */
function tabelaDoGrande(regiao: IdDaRegiao): readonly (readonly NomeDoModelo[])[] {
  if (regiao === 'market') return MODELOS_DO_GRANDE_DA_FEIRA;
  if (regiao === 'park') return MODELOS_DO_GRANDE_DO_PARQUE;
  return MODELOS_DO_GRANDE;
}

/** Sorteia o modelo e anota no alvo o material dele: o da área ou o segundo dela. */
export function escolherModelo<T>(
  tabela: readonly (readonly T[])[],
  contexto: Contexto,
  alvo: Alvo,
): T {
  const segundo =
    contexto.second !== null && contexto.sorteio() < COLOCACAO.parteDoMaterialDoSegundo;
  const material = segundo ? (contexto.second ?? 0) : contexto.material;
  alvo.material = AREAS[material]?.id ?? alvo.material;
  return escolha(tabela[material] ?? [], contexto.sorteio);
}

export const escolha = <T>(lista: readonly T[], sorteio: () => number): T =>
  lista[Math.min(lista.length - 1, Math.floor(sorteio() * lista.length))] as T;
