import type { PerspectiveCamera, Scene } from 'three';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { createHookView } from '#desenho/ferramentas/gancho/gancho-lancado';
import { createSwingView } from '#desenho/ferramentas/golpe/golpe';
import { createCrackView } from '#desenho/ferramentas/golpe/rachadura-no-chao';
import { createShovelView } from '#desenho/ferramentas/pa/pa';
import { createRakeHeap } from '#desenho/ferramentas/rastelo/folhas-presas';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

/** O que cada gesto de ferramenta mostra fora da mão: as folhas do rastelo, a corda do gancho,
 * o torrão da pá a peça que o machado e a marreta quebram e a rachadura. */
export function createGestureViews(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
  onStrike: Parameters<typeof createSwingView>[4],
) {
  const rakeHeap = createRakeHeap(scene, camera, models);
  const hook = createHookView(scene, camera, models, tool);
  const shovel = createShovelView(scene, camera, models, tool);
  const swing = createSwingView(scene, camera, models, tool, onStrike);
  const crack = createCrackView(scene);
  return {
    react(event: GameEvent, state: GameState): void {
      swing.react(event, state);
      crack.react(event, state);
      rakeHeap.react(event);
      shovel.react(event);
      if (event.type === 'hookThrown') tool.kick(1);
    },
    update(state: GameState, dtSeconds: number): void {
      rakeHeap.update(state, dtSeconds);
      hook.update(state, dtSeconds);
      shovel.update(state, dtSeconds);
      swing.update(state, dtSeconds);
      crack.update(dtSeconds);
    },
  };
}
