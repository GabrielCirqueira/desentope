// Quem mostra a região em que a pessoa está (lote 10, tópico 184): a praça fica escondida enquanto
// se está fora, e a região de fora se monta ao entrar e se solta ao sair.
import { Group, type Object3D, type Scene } from 'three';
import type { RegionId } from '#configuracao/regioes/regioes';
import { keepOutOfReflection } from '#desenho/cena/instancias/pecas-em-lote';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createRegionView, getRegionModels, type RegionView } from '#desenho/regioes/regiao';
import type { GameState } from '#regras/partida/estado';

export interface RegionHost {
  /** Acerta o que se vê para a região do estado; não faz nada se for a mesma. */
  show(region: RegionId): void;
  /** A região de fora anima o que tem (barracas, árvores). */
  update(state: GameState, dtSeconds: number): void;
  /** Carrega o que a região pede, antes de se entrar nela. */
  prepare(region: RegionId): Promise<void>;
}

export function createRegionHost(
  scene: Scene,
  models: ModelStore,
  plaza: readonly Object3D[],
): RegionHost {
  // Os objetos da praça ligam e desligam o próprio `visible` a cada quadro (água, distância): quem
  // some com ela de vez é o grupo que os guarda.
  const root = new Group();
  root.name = 'praca';
  root.add(...plaza);
  scene.add(root);
  if (!models.detailShadows) keepOutOfReflection(root);
  let shown: RegionId = 'plaza';
  let view: RegionView | null = null;
  return {
    show(region) {
      if (region === shown) return;
      view?.dispose();
      view = region === 'plaza' ? null : createRegionView(scene, models, region);
      root.visible = region === 'plaza';
      models.useRegionFloor(region);
      shown = region;
    },
    update: (state, dt) => view?.update(state, dt),
    prepare: (region) => models.loadRegion(region, getRegionModels(region)),
  };
}
