// O desenho de uma região fora da praça (lote 10, tópico 184): monta o mapa dela por inteiro e se
// solta por inteiro. Modelos e materiais comuns ficam no carregador, então soltar só libera o que
// este desenho criou: as malhas juntadas do mapa.

import { Group, Mesh, type Scene } from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { STALL_PROPS } from '#configuracao/feira/vida-da-feira';
import { getLayoutModels } from '#configuracao/regioes/mapa';
import type { RegionId } from '#configuracao/regioes/regioes';
import { batchRepeated, keepOutOfReflection } from '#desenho/cena/instancias/pecas-em-lote';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createStallsView } from '#desenho/feira/barracas';
import { createMarketLife } from '#desenho/feira/vida-da-feira';
import { createResidents } from '#desenho/moradores/moradores';
import { createParkLife } from '#desenho/parque/vida-do-parque';
import { addLayout } from '#desenho/regioes/mapa';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

export interface RegionView {
  update(state: GameState, dtSeconds: number): void;
  dispose(): void;
}

/** Os modelos que o mapa da região pede. */
export function getRegionModels(region: RegionId): ModelName[] {
  const data = regionData(region);
  return [
    ...new Set([
      ...getLayoutModels(data.layout),
      ...data.repairs.map((repair) => repair.whole),
      ...(region === 'market' ? ([STALL_PROPS.crate, STALL_PROPS.scale] as ModelName[]) : []),
    ]),
  ];
}

export function createRegionView(scene: Scene, models: ModelStore, region: RegionId): RegionView {
  const group = new Group();
  group.name = `regiao-${region}`;
  addLayout(group, models, regionData(region).layout, new Set(), region);
  const stalls = createStallsView(group, models, region);
  const residents = createResidents(group, models);
  const life =
    region === 'park'
      ? createParkLife(group, models)
      : region === 'market'
        ? createMarketLife(group, models)
        : null;
  scene.add(group);
  // Barracas, balanças, caixotes e vendedores iguais saem numa chamada só (F43).
  const batches = batchRepeated(group, [group]);
  if (!models.detailShadows) keepOutOfReflection(group);
  return {
    update(state, dt) {
      stalls.update(state, dt);
      residents.update(state, dt);
      life?.update(state, dt);
      for (const batch of batches) batch.update();
    },
    dispose() {
      life?.dispose();
      stalls.dispose();
      scene.remove(group);
      group.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
    },
  };
}
