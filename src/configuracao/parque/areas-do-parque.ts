// As 6 áreas do parque (lote 10, tópico 191): materiais do mapa `region-park.json`. O parque paga
// mais que a feira; o tópico 197 acerta os preços.
import { AREAS, type RegrasDaArea } from '#configuracao/lixo/areas-da-praca';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';

export const FATOR_DO_DINHEIRO_DO_PARQUE = 2;

/** Peças a mais em cada monte do parque (tópico 197). */
export const FATOR_DO_MONTE_DO_PARQUE = 8;

interface AreaDoParque {
  material: IdDoMaterial;
  second: IdDoMaterial;
  montes: number;
  quantidadeDeGrandes: number;
  quantidadeDeSujeiras: number;
  /** Montes ainda maiores, para a área não acabar num instante com as ferramentas no 20. */
  fatorDoMonte?: number;
}

/** Na ordem de `region-park.json`: noroeste, norte, nordeste, sudoeste, sul (deck) e sudeste. */
const PLANO: readonly AreaDoParque[] = [
  {
    material: 'leaves',
    second: 'mud',
    montes: 6,
    quantidadeDeGrandes: 3,
    quantidadeDeSujeiras: 6,
    fatorDoMonte: 4,
  },
  { material: 'mud', second: 'leaves', montes: 7, quantidadeDeGrandes: 4, quantidadeDeSujeiras: 7 },
  {
    material: 'wood',
    second: 'leaves',
    montes: 7,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 6,
  },
  {
    material: 'bottles',
    second: 'bags',
    montes: 7,
    quantidadeDeGrandes: 4,
    quantidadeDeSujeiras: 6,
  },
  { material: 'tires', second: 'wood', montes: 8, quantidadeDeGrandes: 4, quantidadeDeSujeiras: 7 },
  {
    material: 'leaves',
    second: 'metal',
    montes: 8,
    quantidadeDeGrandes: 5,
    quantidadeDeSujeiras: 8,
  },
];

function montar(plano: AreaDoParque): RegrasDaArea {
  const base = AREAS.find((area) => area.id === plano.material) ?? (AREAS[0] as RegrasDaArea);
  return {
    ...base,
    second: plano.second,
    dinheiroPorPeca: base.dinheiroPorPeca * FATOR_DO_DINHEIRO_DO_PARQUE,
    montes: plano.montes,
    pecasDoMonte: Math.round(
      ((base.pecasDoMonte * plano.montes) / base.montes) *
        FATOR_DO_MONTE_DO_PARQUE *
        (plano.fatorDoMonte ?? 1),
    ),
    quantidadeDeGrandes: plano.quantidadeDeGrandes,
    quantidadeDeSujeiras: plano.quantidadeDeSujeiras,
  };
}

export const AREAS_DO_PARQUE: readonly RegrasDaArea[] = PLANO.map(montar);

export const TOTAIS_DA_AREA_DO_PARQUE: readonly number[] = AREAS_DO_PARQUE.map(
  (area) =>
    area.pecasDoMonte +
    area.quantidadeDeSoltos +
    area.quantidadeDeGrandes * area.pecasPorGrande +
    area.quantidadeDeSujeiras * area.pecasPorSujeira +
    area.pecasPorRalo,
);
