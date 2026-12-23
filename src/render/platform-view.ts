import type { Scene } from 'three';
import { WORLD } from '../config/world';
import { getPlatformHeight, getRampAngle } from '../sim/platform-height';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';
import { castShadows } from './static-object';

export function createPlatformView(scene: Scene, models: ModelStore) {
  const platform = models.getModel('platform').clone();
  const ramp = platform.getObjectByName('ramp');
  castShadows(platform);
  scene.add(platform);
  let time = 0;

  return {
    update(state: GameState, frameSeconds: number): void {
      time += frameSeconds;
      const height = getPlatformHeight(state);
      // O balanço é só desenho; a colisão usa a altura parada.
      const sway = Math.sin(time * WORLD.platformSwayRadiansPerSecond) * WORLD.platformSwayMeters;
      platform.position.y = height + sway;
      if (ramp) ramp.rotation.x = -getRampAngle(height);
    },
  };
}
