// O desenho de uma região fora da praça (lote 10, tópico 184): monta o mapa dela por inteiro e se
// solta por inteiro. Modelos e materiais comuns ficam no carregador, então soltar só libera o que
// este desenho criou: as malhas juntadas do mapa.

import { Group, Mesh, type Scene } from 'three';
import { getLayoutModels } from '../config/layout';
import { STALL_PROPS } from '../config/market-life';
import type { ModelName } from '../config/models';
import type { RegionId } from '../config/regions';
import { regionData } from '../sim/region-data';
import type { GameState } from '../sim/state';
import { batchRepeated, keepOutOfReflection } from './batch-parts';
import { addLayout } from './layout-view';
import { createMarketLife } from './market-life';
import { createStallsView } from './market-stalls';
import type { ModelStore } from './model-loader';
import { createParkLife } from './park-life';
import { createResidents } from './residents-view';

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
