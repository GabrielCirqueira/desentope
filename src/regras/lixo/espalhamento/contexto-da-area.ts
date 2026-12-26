// O que o sorteio de uma área precisa saber: materiais, centro, caminho e o que já foi posto.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { COLOCACAO } from '#configuracao/lixo/espalhamento';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { type Ponto, pontoDaEntrada, pontosDoAcesso } from '#regras/lixo/espalhamento/lugares';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface Contexto {
  dados: DadosDaRegiao;
  /** Qual lista de modelos a área usa: a do material dela (índice da praça). */
  material: number;
  /** O segundo material da área (30% dos modelos), ou nulo. */
  second: number | null;
  sorteio: () => number;
  /** Quantas vezes cada objeto grande já apareceu na região. */
  grandeUsado: Map<NomeDoModelo, number>;
  center: Ponto;
  drain: Ponto;
  /** Montes e objetos grandes já postos, que pedem distância uns dos outros. */
  pesado: Ponto[];
  colocado: Ponto[];
  caminho: readonly [Ponto, Ponto];
  espacamento: number;
  espacamentoDoRalo: number;
}

export function criarContexto(
  dados: DadosDaRegiao,
  area: number,
  sorteio: () => number,
  grandeUsado: Map<NomeDoModelo, number>,
): Contexto {
  const [cx, cz] = dados.centrosDaArea[area] ?? [0, 0];
  const centro = { x: cx, z: cz };
  const from = pontosDoAcesso(dados).reduce(
    (melhor, a) =>
      Math.hypot(a.x - cx, a.z - cz) < Math.hypot(melhor.x - cx, melhor.z - cz) ? a : melhor,
    pontoDaEntrada(dados),
  );
  const regras = dados.areas[area];
  const materialDe = (id: string | undefined): number => AREAS.findIndex((a) => a.id === id);
  return {
    dados,
    material: Math.max(0, materialDe(regras?.id)),
    second: regras?.second ? materialDe(regras.second) : null,
    sorteio,
    grandeUsado,
    center: centro,
    drain: centro,
    pesado: [],
    colocado: [],
    caminho: [from, centro],
    espacamento: COLOCACAO.espacamentoDoMonteEmMetros,
    espacamentoDoRalo: COLOCACAO.raloDoMonteEmMetros,
  };
}

export type AlvosDaArea = Record<TipoDoAlvo, Alvo[]>;

export function agruparPorTipo(alvos: readonly Alvo[], area: number): AlvosDaArea {
  const grupo: AlvosDaArea = { loose: [], pile: [], big: [], dirt: [], drain: [] };
  for (const alvo of alvos) if (alvo.area === area) grupo[alvo.tipo].push(alvo);
  return grupo;
}
