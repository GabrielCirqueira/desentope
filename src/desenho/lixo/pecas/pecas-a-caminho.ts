import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { createRollingPieces, ROLLING } from '#desenho/ferramentas/gancho/pecas-rolando';
import { createFlyingPieces } from '#desenho/lixo/pecas/pecas-voando';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import type { GameState } from '#regras/partida/estado';

const backpack = new Vector3();
const rollFrom = new Vector3();
const rollTo = new Vector3();

/** As peças que saíram do alvo a caminho da mochila: voando ou, no gancho, rolando pelo chão. */
export function createTakenPieces(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
  layerCount: number,
) {
  const flying = createFlyingPieces(scene, models, layerCount);
  const rolling = createRollingPieces(scene, models);

  /** Até a mochila, ou ao bocal da sucção. */
  function fly(layerIndex: number, count: number, from: Vector3): void {
    camera.updateMatrixWorld();
    const suction = tool.getContinuous();
    const offset = suction?.kind === 'air' ? suction.mouth : FEEL.flying.backpackOffset;
    const [x = 0, y = 0, z = 0] = offset;
    camera.localToWorld(backpack.set(x, y, z));
    flying.launch(layerIndex, count, from, backpack);
  }

  return {
    launch(state: GameState, layerIndex: number, count: number, from: Vector3): void {
      // Na pá, o que voa é o torrão (render/shovel-view).
      if (state.tools.held === 'shovel') return;
      const layer = LAYERS[layerIndex]?.id;
      if (state.tools.held !== 'hook' || !layer || !ROLLING.includes(layer)) {
        fly(layerIndex, count, from);
        return;
      }
      const ground = Math.max(state.player.y, getPlazaWaterMeters(state));
      rollFrom.set(from.x, ground, from.z);
      rollTo.set(state.player.x, ground, state.player.z);
      rolling.launch(layer, count, rollFrom, rollTo);
    },
    update(dtSeconds: number): void {
      flying.update(dtSeconds);
      rolling.update(dtSeconds);
    },
  };
}
