// As áreas e as ferramentas de cada versão do mapa: o único lugar onde partida antiga e nova diferem.

import { TAMANHO_ATRASADO } from '#configuracao/comercio/melhorias';
import { AREAS_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { TIRADO_POR } from '#configuracao/ferramentas/comum/ferramentas';
import {
  LIBERACAO_POR_FASE,
  type Liberacoes,
  TIRADO_POR_NA_FASE,
} from '#configuracao/ferramentas/comum/liberacao';
import {
  PRECO_ALTO_NA_FASE,
  type PrecosAltos,
  TAMANHO_ATRASADO_NA_FASE,
  TETOS_POR_FASE,
  type Tetos,
} from '#configuracao/ferramentas/comum/tetos';
import { AREAS, type RegrasDaArea } from '#configuracao/lixo/areas-da-praca';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { AREAS_DO_PARQUE } from '#configuracao/parque/areas-do-parque';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

type AreasDasRegioes = Readonly<Record<IdDaRegiao, readonly RegrasDaArea[]>>;

interface TrocaNaArea {
  material?: IdDoMaterial;
  second?: IdDoMaterial;
  semGrandes?: boolean;
  semSujeiras?: boolean;
}

/** Muda o que há na área sem mudar a conta: as peças tiradas viram montes. */
function trocar(area: RegrasDaArea, troca: TrocaNaArea): RegrasDaArea {
  const grandes = troca.semGrandes ? area.quantidadeDeGrandes : 0;
  const sujeiras = troca.semSujeiras ? area.quantidadeDeSujeiras : 0;
  const misturado = troca.second ?? area.second;
  return {
    ...area,
    id: troca.material ?? area.id,
    ...(misturado ? { second: misturado } : {}),
    pecasDoMonte:
      area.pecasDoMonte + grandes * area.pecasPorGrande + sujeiras * area.pecasPorSujeira,
    quantidadeDeGrandes: area.quantidadeDeGrandes - grandes,
    quantidadeDeSujeiras: area.quantidadeDeSujeiras - sujeiras,
  };
}

const trocarAsAreas = (
  areas: readonly RegrasDaArea[],
  trocas: Readonly<Record<number, TrocaNaArea>>,
  emTodas: TrocaNaArea = {},
): readonly RegrasDaArea[] =>
  areas.map((area, indice) => trocar(area, { ...emTodas, ...trocas[indice] }));

const DO_COMECO: AreasDasRegioes = { plaza: AREAS, market: AREAS_DA_FEIRA, park: AREAS_DO_PARQUE };

/** Cada lixo na fase da ferramenta dele. As posições são as das áreas, a contar de zero. */
const POR_FASE: AreasDasRegioes = {
  // Na praça não há madeira, concreto nem mancha; objeto grande só nas três últimas áreas.
  plaza: trocarAsAreas(
    AREAS,
    {
      0: { semGrandes: true },
      1: { semGrandes: true },
      2: { semGrandes: true },
      3: { semGrandes: true },
      4: { material: 'mud', second: 'bottles', semGrandes: true },
      7: { material: 'tires', second: 'metal' },
    },
    { semSujeiras: true },
  ),
  market: trocarAsAreas(AREAS_DA_FEIRA, { 5: { second: 'tires' } }),
  park: trocarAsAreas(AREAS_DO_PARQUE, {
    0: { second: 'concrete' },
    3: { second: 'concrete' },
    4: { material: 'concrete', second: 'wood' },
  }),
};

export const AREAS_POR_MAPA: Readonly<Record<number, AreasDasRegioes>> = {
  1: DO_COMECO,
  2: POR_FASE,
};

/** Materiais cujo objeto grande não entra na praça, nem para variar um repetido. */
export const MATERIAIS_FORA_DOS_GRANDES: Readonly<Record<number, readonly IdDoMaterial[]>> = {
  2: ['wood'],
};

export interface RegrasDasFerramentas {
  tiradoPor: typeof TIRADO_POR;
  /** Vazia na partida antiga: tudo à venda desde o começo. */
  liberacao: Liberacoes;
  /** Nulo na partida antiga: o limite vem só da região aberta. */
  tetos: Tetos | null;
  precoAlto: PrecosAltos;
  /** Do Tamanho seguinte a este o preço sobe devagar. */
  tamanhoAtrasadoDepois: number;
}

const FERRAMENTAS_DO_COMECO: RegrasDasFerramentas = {
  tiradoPor: TIRADO_POR,
  liberacao: {},
  tetos: null,
  precoAlto: {},
  tamanhoAtrasadoDepois: TAMANHO_ATRASADO.depoisNivel,
};

export const FERRAMENTAS_POR_MAPA: Readonly<Record<number, RegrasDasFerramentas>> = {
  1: FERRAMENTAS_DO_COMECO,
  2: {
    tiradoPor: TIRADO_POR_NA_FASE,
    liberacao: LIBERACAO_POR_FASE,
    tetos: TETOS_POR_FASE,
    precoAlto: PRECO_ALTO_NA_FASE,
    tamanhoAtrasadoDepois: TAMANHO_ATRASADO_NA_FASE,
  },
};
