import type { PerspectiveCamera, Scene } from 'three';
import type { GameEvent } from '../sim/events';
import type { GameState } from '../sim/state';
import { createHookView } from './hook-view';
import type { ModelStore } from './model-loader';
import { createRakeHeap } from './rake-heap';
import { createShovelView } from './shovel-view';
import type { ToolView } from './tool-view';

/** O que cada gesto de ferramenta mostra fora da mão: as folhas do rastelo, a corda do gancho
 * e o torrão da pá. */
export function createGestureViews(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
) {
  const rakeHeap = createRakeHeap(scene, camera, models);
  const hook = createHookView(scene, camera, models, tool);
  const shovel = createShovelView(scene, camera, models, tool);
  return {
    react(event: GameEvent): void {
      rakeHeap.react(event);
      shovel.react(event);
      if (event.type === 'hookThrown') tool.kick(1);
    },
    update(state: GameState, dtSeconds: number): void {
      rakeHeap.update(state, dtSeconds);
      hook.update(state, dtSeconds);
      shovel.update(state, dtSeconds);
    },
  };
}
