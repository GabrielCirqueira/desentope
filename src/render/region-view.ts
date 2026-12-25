// O desenho de uma região fora da praça (lote 10, tópico 184): monta o mapa dela por inteiro e se
// solta por inteiro. Modelos e materiais comuns ficam no carregador, então soltar só libera o que
// este desenho criou: as malhas juntadas do mapa.
import { Group, Mesh, type Scene } from 'three';
import { getLayoutModels } from '../config/layout';
import type { ModelName } from '../config/models';
import type { RegionId } from '../config/regions';
import { regionData } from '../sim/region-data';
import { addLayout } from './layout-view';
import type { ModelStore } from './model-loader';

export interface RegionView {
  dispose(): void;
}

/** Os modelos que o mapa da região pede. */
export function getRegionModels(region: RegionId): ModelName[] {
  return getLayoutModels(regionData(region).layout);
}

export function createRegionView(scene: Scene, models: ModelStore, region: RegionId): RegionView {
  const group = new Group();
  group.name = `regiao-${region}`;
  addLayout(group, models, regionData(region).layout, new Set(), region);
  scene.add(group);
  return {
    dispose() {
      scene.remove(group);
      group.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
    },
  };
}
